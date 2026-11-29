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
| N1  | `packageManager: yarn@1.22.22` vs 無 yarn.lock、CI 用 npm | 🔴     | `grep -c packageManager package.json`         | ✅ **已修**（`ba06989`） |
| N2  | `js/app.js` 佔 57% LOC、無模組邊界                        | 🔴     | `wc -l js/app.js`（上限 6,900 已入 check.sh） | 🟡 有閘無拆（T5）        |
| N3  | 內聯 `gtag` script 於 `index.html` L60                    | 🟡     | `grep -c googletagmanager index.html`         | todo（T8）               |
| N4  | `sw.js` 快取清單手動 `?v=zen-vNN`                         | 🟡     | `grep -n 'zen-v' index.html sw.js`            | todo（T7）               |
| N5  | 根目錄 12 個 .md 無標明權威來源                           | 🟡     | `ls *.md \| wc -l`                            | todo（T6）               |
| N6  | 產物／`.bak` 有冇被追蹤                                   | 🟢     | `git ls-files \| grep -E 'coverage\|\.bak'`   | ✅ 空，已入 check.sh     |

---

## 第 1 輪 · 閉環記錄（2026-11-29）

| 項目         | 內容                                                                                                                                                                 |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **處置**     | T0：8 檔 in-flight 改動（+1,600/−96）原樣 checkpoint → commit `67d45bb`（本地、**未 push**）；4 個 untracked 媒體檔維持不動                                          |
| **隔離**     | `git worktree add ../mc-governance-r1 -b chore/entropy-r1`；node_modules 以符號連結共享（ADR-005）                                                                   |
| **遷移**     | T1：移除 `package.json` 嘅 `packageManager: yarn@…` → `ba06989`                                                                                                      |
| **刪除**     | T2：改名 L1851「APPLE DESIGN: Rubber-banding」→「筆觸常數與緩衝狀態」；T3：改名 L1647「INIT」→「TOOLS ＋ UNDO ＋ BREATH」→ `2dad96a`                                 |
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
- **e2e 冇 baseline**：`npx playwright test` → **22 條測試全部 launch 失敗**（`Executable doesn't exist … chrome-headless-shell-mac-arm64`，瀏覽器未安裝）→ T13；裝瀏覽器要 `npx playwright install chromium`（~150MB 下載），**涉及外部網絡下載，等 Tim 一句先做**。
- **husky 鉤子喺 worktree 內冇觸發**：`core.hooksPath=.husky/_`，但 worktree 內 4 個 commit 冇跑 lint-staged/pre-commit（對比主樹 T0 commit 有完整鉤子輸出）。因此每步改完我都**手動**跑 `prettier --check` / `eslint` / `vitest`；最終 `npm run validate` = **exit 0**（format:check + lint + 36/36）。
- **未 push**：`main` 上 1 個 checkpoint commit（`67d45bb`）、`chore/entropy-r1` 上 6 個 commit（`ba06989`→`1469927`）全部只在本機；合併返 `main` 定保留分支，等 Tim 話。
