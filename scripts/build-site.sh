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
