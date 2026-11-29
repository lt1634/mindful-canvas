# 架構治理 · 進度文件

Repo：`/Users/newmac/Desktop/mindful-canvas`（覺知畫布 Mindful Canvas，零依賴 PWA）
方法：`governance/README.md`（循環流程） · 任務池：`governance/TASK-POOL.md` · 決策：`governance/DECISIONS.md`
規則：每輪必須閉環（遷移 → 刪除 → 驗證 → 防回歸 → 記錄）；不准只建新抽象唔搬調用方。

---

## BASELINE（2026-11-29 掃描，`/goal` 開工前）

| 指標                                        | 數值                                                       | 點驗                  |
| ------------------------------------------- | ---------------------------------------------------------- | --------------------- |
| 總 LOC（js/ + src/ + css/ + api/ + tests/） | **10,853**                                                 | `wc -l`               |
| `js/app.js`                                 | **6,193 行 = 57.1%**                                       | `wc -l js/app.js`     |
| `css/style.css`                             | 2,070                                                      | `wc -l`               |
| `src/`（logic + i18n）                      | 1,405                                                      | `wc -l src/**`        |
| 測試行數 / 覆蓋                             | 532 行；**36/36 pass**                                     | `npx vitest run`      |
| Lint                                        | **0 問題**                                                 | `npx eslint .`        |
| 未提交改動                                  | **8 檔，+1,600 / −96**                                     | `git diff --stat`     |
| Markdown 檔                                 | **31 個**（根目錄 12 + Plan/ 4 + REFERENCES/ 10 + 其他 5） | `git ls-files '*.md'` |
| 測試/總 LOC 比                              | 4.9%                                                       | 計算                  |

---

## 架構地圖（現狀）

```
index.html 32KB ──4 個 <script>──▶ js/app.js (6,193)   ← 唯一入口，無模組邊界
                   (ld+json, gtag inline, module)
src/logic.js (218) ── 被 tests/unit 單獨測
src/i18n/{en,zh}.js (491/490) + index.js (206) ──▶ app.js 動態讀
js/feedback.js (146) ─┐
js/gallery.js  (135) ─┤── app.js 以全域方式呼叫
api/feedback.js(178) ─┘── serverless，僅 CI 部署
sw.js (194) ── cache list 手動同步 index.html/js/css 嘅 ?v= 命名參數
```

**責任分佈問題**：`js/app.js` 一個檔案同時負責 13 種職責（23 個 `// =====` 區塊）：
STATE / FEEDBACK STATE / I18N / CANVAS rAF / SUMI ENGINE / RUBBER-BANDING / WELCOME AMBIENT /
SCREEN NAV / CARD GENERATION / OLLAMA / SAVE CARD / GALLERY / SESSION STORAGE / FEEDBACK ×3。

---

## 重複實現清單（平行方案）

| #   | 對象                                                                                          | 狀態                            | 證據                                                                   |
| --- | --------------------------------------------------------------------------------------------- | ------------------------------- | ---------------------------------------------------------------------- |
| D1  | `js/app.js` **Rubber-banding 函數 ×2**                                                        | 🔴 真重複                       | `grep -n 'Rubber-banding'` → L1845、**L4185**                          |
| D2  | `js/app.js` **`===== INIT =====` ×2**                                                         | 🔴 真重複                       | L1641、L5966                                                           |
| D3  | Feedback 語義散落 **5 處**                                                                    | 🟠 高耦合                       | `app.js` L134/L5819/L6041/L6141 + `js/feedback.js` + `api/feedback.js` |
| D4  | `data/backlog/retention-ideas.md`（69 行正本）+ `REFERENCES/hermes/backlog/…`（5 行 pointer） | 🟢 已用 redirect 處理           | `diff` 顯示後者係「已遷移」指針                                        |
| D5  | `rubrics/mindful-retention.md`（3 行）vs `mindful-retention-rubric.md`（60 行）               | 🟢 pointer                      | `wc -l`                                                                |
| D6  | `Plan/` 下 v4.0 / v5.0 / v6.0 三份規劃 + 根目錄 `PLAN.md` 22KB                                | 🟡 歷史方案並存，無標明邊份為準 | `git ls-files Plan/`                                                   |

## 規範偏離清單

| #   | 偏離                                                                                            | 嚴重度                      | 驗法                                                             |
| --- | ----------------------------------------------------------------------------------------------- | --------------------------- | ---------------------------------------------------------------- |
| N1  | `package.json` `packageManager: yarn@1.22.22`，但倉庫只有 `package-lock.json`，CI 全部 `npm ci` | 🔴                          | `grep -c packageManager package.json` + `ls yarn.lock`（不存在） |
| N2  | `js/app.js` 佔 57% LOC、無模組邊界、無深模組接口                                                | 🔴                          | `wc -l js/app.js`                                                |
| N3  | 內聯 `gtag` script 於 `index.html` L60，與 CSP／模組化相沖                                      | 🟡                          | `grep -c googletagmanager index.html`                            |
| N4  | `sw.js` 快取清單手動同步（`?v=zen-v53` 註解版本靠人手 bump）                                    | 🟡                          | `grep -n 'zen-v' index.html sw.js`                               |
| N5  | 根目錄 12 個 .md 規範文檔，無標明權威來源                                                       | 🟡                          | `ls *.md \| wc -l`                                               |
| N6  | `vercel.json.bak-before-static-fix` 檔留喺工作樹                                                | 🟢 已被 `.gitignore` 唔追蹤 | `git ls-files \| grep bak` = 空                                  |

## 工作樹狀態（**阻塞項**）

`git status --porcelain` → **8 檔已改，+1,600/−96**：`js/app.js(+941)`、`index.html(+297)`、`css/style.css(+280)`、
`src/i18n/{en,zh}.js`、`sw.js`、`CHANGELOG.md`、`tests/e2e/app.spec.js`；另有 2 個未追蹤 `Songs/*.mp3`。
**未處置前唔可以開 worktree 重構**（worktree 建於 commit 之上，會同 in-flight 改動衝突）→ 見 ADR-002。
