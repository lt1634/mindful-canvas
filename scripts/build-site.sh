#!/usr/bin/env bash
# scripts/build-site.sh — 產生部署用靜態站 _site（SSOT：目錄結構，唔係手寫檔名清單）
# 起因：ci.yml deploy job 曾要人手维护 `cp js/app.js js/gallery.js …` 清單，
#       新增／刪除檔案冇同步就部署漏檔（見 commit f1981b2「remove deleted dashboard from deploy copy list」）。
# 用法：bash scripts/build-site.sh   （輸出到 ./_site）
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
SITE="_site"

rm -rf "$SITE"
mkdir -p "$SITE"

# 根目錄需要部署嘅單檔（要加新嘅單檔，就喺呢度加一個名 —— 唔使再記住整個清單）
ROOT_FILES=(index.html manifest.json sw.js icon-192.png icon-512.png)
for f in "${ROOT_FILES[@]}"; do
  if [ -f "$f" ]; then cp "$f" "$SITE/"; fi
done
touch "$SITE/.nojekyll"

# 目錄整棵搬 —— 新增 js/src/css/assets/songs 內嘅檔案會自動入站，唔使改呢個腳本
copy_dir() {
  local src="$1" dst="$2" f rel
  [ -d "$src" ] || return 0
  mkdir -p "$dst"
  # 逐檔複製：保留子目錄，跳過 dotfile（等同舊 `cp -r dir/*` 嘅行為，唔會漏嘢亦唔會搬 .DS_Store）
  while IFS= read -r -d '' f; do
    rel="${f#./}"
    mkdir -p "$dst/$(dirname "$rel")"
    cp "$src/$rel" "$dst/$rel"
  done < <(cd "$src" && find . -type f ! -name '.*' -print0)
}

copy_dir assets "$SITE/assets"
copy_dir css     "$SITE/css"
copy_dir js      "$SITE/js"
copy_dir src     "$SITE/src"

mkdir -p "$SITE/Songs"
shopt -s nullglob
for m in Songs/*.mp3; do cp "$m" "$SITE/Songs/"; done
shopt -u nullglob

# 報告：出幾多檔案，方便 CI log 對數
count=$(find "$SITE" -type f | wc -l | tr -d ' ')
echo "build-site: _site 已建立，$count 個檔案"

# ---- T7：PRECACHE 由 _site 實際內容生成（唔再人手維護清單）----
# 排除：音樂（走 stale-while-revalidate）、大圖／規格書（用時先下載）、dotfile
precache_list=$(cd "$SITE" && find . -type f \
  ! -name '.*' \
  ! -path './Songs/*' \
  ! -name 'sw.js' \
  ! -name 'og-share.png' \
  ! -name 'logo-mark-grid.svg' \
  ! -name 'LOGO_SPEC.md' \
  | sort | sed 's|^|  "|; s|$|",|')
precache_list="  \"./\","$'\n'"$precache_list"
# TMPDIR 係 macOS 先有（GitHub Actions Linux runner 冇），冇就用 /tmp
PRECACHE_TMP="${TMPDIR:-/tmp}/mc_precache_list"
printf '%s\n' "$precache_list" > "$PRECACHE_TMP"

python3 - "$SITE/sw.js" "$PRECACHE_TMP" <<'PY' 
import sys, re, pathlib
path = pathlib.Path(sys.argv[1])
s = path.read_text(encoding="utf-8")
new = pathlib.Path(sys.argv[2]).read_text(encoding="utf-8")
s2, n = re.subn(r"const PRECACHE = \[.*?\];", "const PRECACHE = [\n" + new.rstrip("\n") + "\n];", s, count=1, flags=re.S)
if n != 1:
    sys.exit("build-site: 喺 sw.js 搵唔到 PRECACHE 陣列")
path.write_text(s2, encoding="utf-8")
ents = re.findall(r'"([^"]+)"', re.search(r"const PRECACHE = \[(.*?)\];", s2, re.S).group(1))
missing = [e for e in ents if e != "./" and not (path.parent / e[2:]).exists()]
if missing:
    sys.exit(f"build-site: PRECACHE 有不存在嘅項 {missing}")
print(f"build-site: sw.js PRECACHE 已生成（{len(ents)} 項，全部存在）")
PY
