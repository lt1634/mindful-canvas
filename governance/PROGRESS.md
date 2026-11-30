# 架構治理 · 進度文件

Repo：`/Users/newmac/Desktop/mindful-canvas`（覺知畫布 Mindful Canvas，零依賴 PWA）
工作目錄：隔離 worktree `/Users/newmac/Desktop/mc-governance-r1`，branch `chore/entropy-r1`
規則：每輪閉環（遷移 → 刪除 → 驗證 → 防回歸 → 記錄）；不准只建新抽象唔搬調用方。
決策：`DECISIONS.md` · 任務池：`TASK-POOL.md` · rubric：`GOAL-RUBRIC.md` · 檢查：`check.sh`

---

## BASELINE（2026-11-29 掃描，`/goal` 開工前）

| 指標                                        | 數值                                                         | 點驗                                                        |
| ------------------------------------------- | ------------------------------------------------------------ | ----------------------------------------------------------- |
| 總 LOC（js/ + src/ + css/ + api/ + tests/） | **10,853**                                                   | `wc -l`                                                     |
| `js/app.js`                                 | **6,193 行 = 57.1%**（T0 commit 經 prettier 正規化後 6,197） | `wc -l js/app.js`                                           |
| `css/style.css`                             | 2,070                                                        | `wc -l`                                                     |
| `src/`（logic + i18n）                      | 1,405                                                        | `wc -l src/**`                                              |
| 測試行數 / 覆蓋                             | 532 行；**36/36 pass**                                       | `npx vitest run`                                            |
| Lint                                        | **0 問題**                                                   | `npx eslint .`                                              |
| `packageManager` 欄位                       | `yarn@1.22.22`，但無 yarn.lock、CI 全 `npm ci`               | `grep -c packageManager package.json`                       |
| `===== INIT =====` 標頭                     | **2**                                                        | `grep -c '===== INIT =====' js/app.js`                      |
| Rubber-banding **section** 標頭             | **2**                                                        | `grep -cE '^// === APPLE DESIGN: Rubber-banding' js/app.js` |
| 未提交改動                                  | 8 檔 +1,600/−96 → **已於 T0 checkpoint**                     | `git diff --stat`                                           |
| Markdown 檔                                 | **31 個**（根目錄 12 + Plan/ 4 + REFERENCES/ 10 + 其他 5）   | `git ls-files '*.md'`                                       |
| 測試/總 LOC 比                              | 4.9%                                                         | 計算                                                        |

---

## 架構地圖（現狀）

```
index.html 32KB ──4 個 <script>──▶ js/app.js (6,197)  ← 唯一入口，無模組邊界
                   (ld+json, gtag inline, module)
src/logic.js (218) ── 被 tests/unit 單獨測
src/i18n/{en,zh}.js (491/490) + index.js (206) ──▶ app.js 動態讀
js/feedback.js (146) ─┐
js/gallery.js  (135) ─┤── app.js 以全域方式呼叫
api/feedback.js(178) ─┘── serverless，僅 CI 部署
sw.js (194) ── cache list 手動同步 index.html/js/css 嘅 ?v= 命名參數
ci.yml ── lint/test/e2e；deploy job 有手動 cp 檔案複製清單
```

**責任分佈問題**：`js/app.js` 一檔 13 種職責（23 個 `// =====` 區塊）、272 個頂層宣告。

---

## 重複實現清單（平行方案）

| #   | 對象                                                                                          | 狀態                                                                                                                                  | 證據                                                 |
| --- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| D1  | 「`js/app.js` Rubber-banding 函數 ×2」                                                        | ❌ **初判有誤**：`function rubberband()` 只有一份（定義 L4191 + 4 個呼叫）；兩處係**同一特性的兩個 section 標頭** → 第 1 輪已修正標頭 | `grep -n 'rubberband' js/app.js`                     |
| D2  | 「`===== INIT =====` ×2」                                                                     | ❌ **初判有誤**：兩處係標頭錯誤，非平行實現（一個係工具列定義、一個係真 bootstrap）→ 已改名                                           | `grep -n '===== INIT =====' js/app.js`               |
| D3  | Feedback 語義散落 **5 處**                                                                    | 🟠 未處理，第 2 輪主菜（T4）                                                                                                          | `app.js` 4 區 + `js/feedback.js` + `api/feedback.js` |
| D4  | `data/backlog/retention-ideas.md`（69 行正本）+ `REFERENCES/hermes/backlog/…`（5 行 pointer） | 🟢 已用 redirect 處理（良好示範）                                                                                                     | `diff`                                               |
| D5  | `rubrics/mindful-retention.md`（3 行）vs `mindful-retention-rubric.md`（60 行）               | 🟢 pointer                                                                                                                            | `wc -l`                                              |
| D6  | `Plan/` v4/v5/v6 三份規劃 + 根目錄 `PLAN.md` 22KB                                             | 🟡 未處理（T10）                                                                                                                      | `git ls-files Plan/`                                 |
| D7  | `ci.yml` deploy 手動 `cp` 檔案清單 vs repo 實際結構                                           | 🔴 **第 1 輪新發現**（T12）                                                                                                           | `.github/workflows/ci.yml` L69–78                    |

## 規範偏離清單

| #   | 偏離                                                      | 嚴重度 | 驗法                                          | 狀態                     |
| --- | --------------------------------------------------------- | ------ | --------------------------------------------- | ------------------------ |
| N1  | `packageManager: yarn@1.22.22` vs 無 yarn.lock、CI 用 npm | 🔴     | `grep -c packageManager package.json`         | ✅ **已修**（`e976ef4`） |
| N2  | `js/app.js` 佔 57% LOC、無模組邊界                        | 🔴     | `wc -l js/app.js`（上限 6,900 已入 check.sh） | 🟡 有閘無拆（T5）        |
| N3  | 內聯 `gtag` script 於 `index.html` L60                    | 🟡     | `grep -c googletagmanager index.html`         | todo（T8）               |
| N4  | `sw.js` 快取清單手動 `?v=zen-vNN`                         | 🟡     | `grep -n 'zen-v' index.html sw.js`            | todo（T7）               |
| N5  | 根目錄 12 個 .md 無標明權威來源                           | 🟡     | `ls *.md \| wc -l`                            | todo（T6）               |
| N6  | 產物／`.bak` 有冇被追蹤                                   | 🟢     | `git ls-files \| grep -E 'coverage\|\.bak'`   | ✅ 空，已入 check.sh     |

---

## 第 4 輪 · 閉環記錄（2026-11-30，`main` 直接做）

**T6 文檔權威化 = ✅ 閉環**（commit `8b286b6`）

| 做咗乜                                                                                                                                                                    | 點驗                                                       |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| 根目錄 10 個 `.md` 各加一行 banner（SSOT／非 SSOT／歷史規格）                                                                                                             | `head -5 *.md`                                             |
| README「開發備註」→ **文件地圖**（11 個主題對應邊個係 SSOT）                                                                                                              | `check.sh` SAFETY 條仍 PASS（24 小時生命熱線聲明冇動）     |
| `Plan/` 兩個**完全相同**嘅副本轉 pointer（`diff` 0 行差異：Brand Guidelines／創業習慣系統）                                                                               | 轉完各得 3 行 pointer                                      |
| 修過時事實：README＋CODE_REVIEW 嘅 `github.io` 死 link（實測 **404**）→ Vercel；CODEX_CONTEXT `12 款`→`14 款`×2；DEPLOY 4 處「repo 係 `private`」→ 2026-11-30 已轉 public | `grep github.io *.md` = 0；線上 8 首歌 + og-share 實測 200 |
| CHANGELOG 結構修復：H1 原本浮喺檔案中間 → 搬返頂部；v53.2 散文塊轉表格列；補 `v54.7` 今日條目                                                                             | `head CHANGELOG.md`                                        |

**判斷記錄**：`PLAN.md` 先係新版（已標明語音移除、功能 ✅ 已實作），`Plan/Mindful Canvas 實戰計劃 v6.0.md` 係舊快照（仲寫住「語音待實現」）→ 根目錄為 SSOT，`Plan/` 嗰份留俾 T10 歸檔。

**同輪運維（非 T 任務，詳見 CHANGELOG `v54.7`）**：倉庫轉 public（先做全歷史清洗，ADR-010）· 靜音被呼吸調制推翻 bug 修復 · 水波呼吸軌面板移除 · 3 首環境音＋og-share 入倉 · `feat/modularize` CI 修復（e2e 釘 ubuntu-24.04）。

**未完（記低，唔阻塞）**：T8 gtag 移出 · T10 `Plan/` v4-v6 歸檔 · T5 slice 2（先出依賴閉包圖）· Vercel CLI token 過期（要 Tim 親手 `vercel login`）。

---

## 第 3 輪 · 閉環記錄（2026-11-29，`main` 直接做）

| 項目              | 內容                                                                                                                                                                                                                                                                                                          |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **T14**           | 診斷：2 條 e2e 失敗都係**測試過時、唔係功能壞** —— ① `welcome.sub` 文案喺 in-flight 改咗（舊字串只存在於測試）；② `ZEN_PICKER_ITEMS` 由 12 加到 14 個（app 實際渲染 14 張卡，測試仲 assert 12）。改 3 行斷言＋加註解指明同步位 → `0d4254c`；**e2e 18/4 → 22/0（連跑 2 次）**                                  |
| **T7**            | `scripts/build-site.sh` 構建時由 `_site` 內容生成 `sw.js` PRECACHE（排除 Songs/、og-share.png、規格圖、sw.js 自身、dotfile）＋自檢每項存在；**生成清單同人手清單逐項一致（15 項，集合 diff 空）**。`check.sh` 加 N9（唔准過時項）／N10（js/src/css 每個檔都要入 PRECACHE —— 正正捉到 T4 嗰種漏補）→ `c0d6949` |
| **T15（新發現）** | `eslint.config.js` 嘅 `ignores` 有 `js/app.js`（57% LOC）同 `sw.js` —— **「eslint 0 問題」一直只覆蓋 43% LOC**。放番出嚟實測：app.js 0 error/28 warnings、sw.js 0 error/1 warning → exit 0，零 code 改動。加 N11 防回歸（反向 exit 1）→ `b77fd0a`                                                             |
| **T5 slice 1**    | 搬出 `ZEN_PICKER_ITEMS`＋`ZEN_TEMPLATE_META`（純資料、零外部依賴）→ `src/zen-picker.js`；`js/app.js` **6,203 → 6,124 行**；新 `tests/unit/zen-picker.test.js` 4 條不變量；sw PRECACHE 補項（N10 稽核）→ `bb72691`                                                                                             |
| **驗證輸出**      | `vitest 48/48`（44 → 48）、`npm run validate exit=0`、`check.sh 12 條全 ✓ exit=0`（N11 反向 exit 1）、**e2e 22/22**、app.js 已入 lint 範圍                                                                                                                                                                    |
| **狀態**          | ✅ **第 3 輪閉環**（T14 / T7 / T15 / T5-slice1 = done）；T5 slice 2 未做                                                                                                                                                                                                                                      |

**T5 slice 2 點解未做**：`ZEN_TEMPLATES`（968 行）唔係純資料 —— 入面嘅 `steps` 引用咗 **11 個 `drawZen*` helper**（L2568–2784）同 **3 個常數**（`ENSO_GUIDE_ALPHA` / `LOTUS_GUIDE_ALPHA` / `LOTUS_LAYER_COUNT`），搬之前要先出依賴閉包，否則一搬就散（半成品比唔做更糟 —— spec 明禁）。

---

## 第 2 輪 · 閉環記錄（2026-11-29，`main` 直接做 —— 分支已合併 ff 入 `main`）

| 項目             | 內容                                                                                                                                                                                                                                                                       |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **合併**         | `git merge --ff-only chore/entropy-r1` → `main` = `14aba31`；主樹 `npm run validate` / `check.sh` 同樣 exit 0                                                                                                                                                              |
| **T13**          | `npx playwright install chromium`（92.4 MiB，已批）→ **e2e baseline 取得：22 條 = 18 passed / 4 failed**                                                                                                                                                                   |
| **e2e 失敗歸因** | 4 個失敗 = 2 條測試 × 2 viewport（`shows welcome screen with showcase cards`、`opens zen template picker and starts guided zen mode`）。喺 **`139fea7`（我動手之前）連跑 3 次都係 4 failed** → **pre-existing，同治理無關**（屬 in-flight 功能未完成）→ 記為 T14           |
| **T12**          | `scripts/build-site.sh` 取代 ci.yml 手寫 9 行 `cp`；**檔案集合逐個 diff 完全一致（26 檔、`diff -rq` 零差異）**；check.sh 加 **N7**（反向驗證 exit=1）→ `88bdcbe`                                                                                                           |
| **T4**           | 建 `src/feedback-contract.js`：mode 枚舉＋4 個中文標籤（原本抄咗兩份、字串逐個相同）、`X-Feedback-Token`、兩個 meta 名、兩個留言 cap（明寫兩種用途）、payload 鍵 → client/storage/server 三邊 import 同一份；`sw.js` PRECACHE 補該檔＋CACHE_VERSION 升 `v54.6` → `6c2afa5` |
| **驗證輸出**     | `vitest 44/44`（36 + 新 8 條合約測試）、`npm run validate exit=0`、`check.sh 9 條全 ✓ exit=0`（D8 反向 exit=1）、`eslint 0`、`e2e 18/4 與 baseline 一致`                                                                                                                   |
| **狀態**         | ✅ **第 2 輪閉環**（T12 / T13 / T4 = done）                                                                                                                                                                                                                                |

**第 2 輪實測備註**：e2e 頭 8 次入面有 2 次出現 5 failed（30 秒量級，其餘 13 秒）—— 機器負載導致嘅 timing flake，穩定結果同 baseline 一樣係 18/4；未證實同 T4 有關（baseline 3 連跑全部 4）。

---

## 第 1 輪 · 閉環記錄（2026-11-29）

| 項目         | 內容                                                                                                                                                                 |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **處置**     | T0：8 檔 in-flight 改動（+1,600/−96）原樣 checkpoint → commit `139fea7`（本地、**未 push**）；4 個 untracked 媒體檔維持不動                                          |
| **隔離**     | `git worktree add ../mc-governance-r1 -b chore/entropy-r1`；node_modules 以符號連結共享（ADR-005）                                                                   |
| **遷移**     | T1：移除 `package.json` 嘅 `packageManager: yarn@…` → `e976ef4`                                                                                                      |
| **刪除**     | T2：改名 L1851「APPLE DESIGN: Rubber-banding」→「筆觸常數與緩衝狀態」；T3：改名 L1647「INIT」→「TOOLS ＋ UNDO ＋ BREATH」→ `f928da4`                                 |
| **驗證輸出** | `INIT 標頭 2→1`；`Rubber-banding section 2→1`；`packageManager 1→0`；`eslint exit=0`；`prettier --check: All matched files use Prettier code style!`；`vitest 36/36` |
| **防回歸**   | `governance/check.sh`（7 條）＋掛入 `ci.yml` lint job。**反向驗證**：人手加返 `packageManager` → `exit=1` FAIL；還原 → `exit=0` PASS                                 |
| **記錄**     | 本檔更正 D1/D2 初判 + rubric 數字更正；`TASK-POOL` 狀態更新                                                                                                          |
| **狀態**     | ✅ **第 1 輪閉環**（T1/T2/T3/T11 = done）                                                                                                                            |

### ⚠ 掃描結論更正（第 1 輪實測推翻 Step 0 初判）

1. **D1 不成立**：橡皮筋**只有一份實裝**；兩處係掛喺常數區同函數區嘅兩個標頭。治理＝修正標頭，唔係合併代碼。
2. **D2 同樣係標頭錯誤**：L1647 區塊實為工具列（initColors/initSizes/toggleEraser/undo/breath），真 bootstrap 喺 L5972（initI18n→initGallery→window.\*）。按 spec「禁止為形式統一而合併語義不同嘅概念」，只改名、不搬行。
3. **Rubric 數字更正**：`GOAL-RUBRIC.md` 原寫 `grep -c 'Rubber-banding' 2→1`，實際 baseline **3 行**（兩個標頭＋用語註釋），改後 **2 行**；有意義量度係 **section 標頭 2→1**（已達標）。原句作廢，以本表為準。
4. **行數 6,193 → 6,197**：T0 commit 時 lint-staged/prettier 正規化所致，非人手加行。

### 待確認／未完（記低，唔阻塞）

- **ADR-002 已批**（Tim 以 `/goal` 文本確認「ADR-002 已批方式」＝本地 commit，唔 push）。
- **ADR-005**：worktree 未共享 `node_modules`，改用符號連結啟用（見 DECISIONS.md）。
- **e2e baseline 已取得（T13，已批裝 chromium 92.4 MiB）**：**18 passed / 4 failed**；4 個失敗屬 in-flight 功能（治理前已存在），見 T14。
- **husky 鉤子喺 worktree 內冇觸發**：`core.hooksPath=.husky/_`，但 worktree 內 4 個 commit 冇跑 lint-staged/pre-commit（對比主樹 T0 commit 有完整鉤子輸出）。因此每步改完我都**手動**跑 `prettier --check` / `eslint` / `vitest`；最終 `npm run validate` = **exit 0**（format:check + lint + 36/36）。
- **未 push**：分支 `chore/entropy-r1` 已 ff 合併入 `main`；由基線 `9b6c9ef` 起 `main` 有 **10 個 commit 全部只在本機** —— 一次 `git push` 即全上，或 `git reset --hard 9b6c9ef` 整批回帶。
