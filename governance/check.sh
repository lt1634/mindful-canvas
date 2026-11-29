#!/usr/bin/env bash
# governance/check.sh — 架構規範防回歸檢查（機械執行，無需人手判斷）
# 用法：bash governance/check.sh   （CI 內跑；exit 0 = 通過，exit 1 = 規範偏離）
# 由 ADR-001 產生：每條對應 governance/PROGRESS.md 嘅「規範偏離清單」。
set -uo pipefail

cd "$(dirname "$0")/.." || exit 1
fail=0
ok()   { printf '  \033[32m✓\033[0m %s\n' "$1"; }
bad()  { printf '  \033[31m✗\033[0m %s\n' "$1"; fail=1; }

echo "== governance/check.sh =="

# N1: 單一 package manager —— 只准 npm（CI 用 npm ci，倉庫只有 package-lock.json）
if grep -q '"packageManager"' package.json; then
  bad "N1 package.json 出現 packageManager 欄位（npm 係唯一 package manager，見 ADR-003）"
else
  ok "N1 單一 package manager（npm）"
fi
[ -f yarn.lock ] && bad "N1 存在 yarn.lock（平行 package manager）" || ok "N1 冇 yarn.lock"

# D2: 全檔只准有一個 bootstrap INIT 區塊
init_n=$(grep -c '===== INIT =====' js/app.js || true)
if [ "$init_n" -gt 1 ]; then bad "D2 js/app.js 有 $init_n 個『===== INIT =====』標頭（只准 1）"; else ok "D2 INIT 標頭數 = $init_n"; fi

# D1: 橡皮筋只准一個 section（實裝見 function rubberband()）
rb_n=$(grep -cE '^// === APPLE DESIGN: Rubber-banding' js/app.js || true)
if [ "$rb_n" -gt 1 ]; then bad "D1 js/app.js 有 $rb_n 個 Rubber-banding section（只准 1）"; else ok "D1 Rubber-banding section = $rb_n"; fi

# N6: 唔准追蹤 build 產物／臨時備份
tracked=$(git ls-files | grep -E '(^|/)(coverage|playwright-report|test-results)/|\.DS_Store|\.bak' || true)
if [ -n "$tracked" ]; then bad "N6 git 追蹤咗產物／備份檔：$(echo "$tracked" | tr '\n' ' ')"; else ok "N6 冇追蹤產物／備份檔"; fi

# N2: app.js 巨石不能繼續膨脹（baseline 6,193 行；上限留 10% 頭寸，超過即要求先做 T5 模組化）
app_lines=$(wc -l < js/app.js | tr -d ' ')
if [ "$app_lines" -gt 6900 ]; then
  bad "N2 js/app.js = $app_lines 行（>6900 上限）—— 已超出 baseline，先做 T5 模組化再加功能"
else
  ok "N2 js/app.js = $app_lines 行（上限 6900；baseline 6193）"
fi

# T12: 部署清單嘅 SSOT 喺 scripts/build-site.sh，唔准喺 ci.yml 返用手工 cp 列表
if grep -q 'cp js/app.js' .github/workflows/ci.yml; then
  bad "N7 ci.yml deploy job 出現手工 cp 檔案列表（SSOT 應為 scripts/build-site.sh）"
elif grep -q 'build-site.sh' .github/workflows/ci.yml; then
  ok "N7 deploy 清單走 scripts/build-site.sh"
else
  bad "N7 ci.yml 冇引用 scripts/build-site.sh"
fi
[ -x scripts/build-site.sh ] || [ -f scripts/build-site.sh ] || bad "N7 scripts/build-site.sh 不存在"

# T4/ADR-007: mode 中文名只准喺 src/feedback-contract.js 一份（D8）
if [ ! -f src/feedback-contract.js ]; then
  bad "D8 src/feedback-contract.js 不存在（feedback 合約 SSOT 俾人刪咗）"
elif grep -qE '自由畫布|禪繞唐卡|墨流畫布|意見回饋' js/app.js api/feedback.js; then
  bad "D8 js/app.js 或 api/feedback.js 自己寫咗 mode 中文名（應該 import src/feedback-contract.js）"
else
  ok "D8 mode 標籤單一來源（src/feedback-contract.js）"
fi

# T7/N9: sw PRECACHE 入面嘅檔案唔可以過時（每個項都要真係存在）
sw_block=$(awk '/^const PRECACHE = \[/{f=1} f{print} f && /^\];/{exit}' sw.js)
sw_stale=""
for p in $(printf '%s\n' "$sw_block" | grep -oE '"[^"]+"' | tr -d '"'); do
  [ "$p" = "./" ] && continue
  [ -e "${p#./}" ] || sw_stale="$sw_stale $p"
done
if [ -n "$sw_stale" ]; then bad "N9 sw PRECACHE 有過時項（檔案唔存在）：$sw_stale"; else ok "N9 sw PRECACHE 項全部存在"; fi

# T7/N10: js/src/css 每個檔都要喺 PRECACHE —— 新增模組漏補＝offline import 失敗（T4 就靠人手補過）
sw_missing=""
for f in $(git ls-files js src css | grep -E '\.(js|css)$'); do
  printf '%s\n' "$sw_block" | grep -q "\"./$f\"" || sw_missing="$sw_missing $f"
done
if [ -n "$sw_missing" ]; then bad "N10 呢啲檔冇入 sw PRECACHE：$sw_missing"; else ok "N10 js/src/css 全部喺 sw PRECACHE"; fi

# T15/N11: lint 唔准再 ignore 主要原始碼 —— js/app.js 曾被 ignore（「0 問題」只覆蓋 43% LOC）
if grep -nE '^\s*"(js|src|css)/|^\s*"sw\.js"' eslint.config.js; then
  bad "N11 eslint.config.js ignore 咗主要原始碼（上列）"
else
  ok "N11 eslint 覆蓋 js/src/css/sw 全部原始碼"
fi

# 心理衛生文案：危機熱線聲明唔可以被移除（governance/GOAL-RUBRIC.md §4）
if grep -q '2382 0000' README.md; then ok "SAFETY README 保留 24 小時生命熱線聲明"; else bad "SAFETY README 冇咗危機熱線聲明（2382 0000）"; fi

echo "== 結果：$([ "$fail" -eq 0 ] && echo 'PASS' || echo 'FAIL') =="
exit "$fail"
