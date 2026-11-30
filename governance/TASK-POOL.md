# 優化任務池（依價值排序 · 完成即移入 PROGRESS）

圖例：🔴 高價值 · 🟡 中 · 🟢 低；狀態：`todo` / `done` / `parked`

| ID  | 任務                                                                                                                                                                 | 價值        | 依賴   | 狀態                                                   |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ------ | ------------------------------------------------------ |
| T0  | 處置 8 檔 in-flight 改動（ADR-002 A）                                                                                                                                | 🔴 阻塞全部 | Tim 批 | **done** `139fea7`                                     |
| T1  | `packageManager` 欄位統一（ADR-003）                                                                                                                                 | 🔴          | T0     | **done** `e976ef4`                                     |
| T2  | 消除重 Rubber-banding section 標頭（實裝只有一份，見 PROGRESS 更正）                                                                                                 | 🔴          | T0     | **done** `f928da4`                                     |
| T3  | 修正誤標嘅雙 `INIT` 標頭（真 bootstrap 只喺 L5972）                                                                                                                  | 🔴          | T0     | **done** `f928da4`                                     |
| T11 | `governance/check.sh` ＋掛入 CI（7 條檢查，已反向驗證）                                                                                                              | 🔴          | T1–T3  | **done**                                               |
| T4  | Feedback 語義收口：`app.js` 4 區 + `js/feedback.js` + `api/feedback.js` → 一個入口契約                                                                               | 🔴          | T0     | todo                                                   |
| T5  | `js/app.js` 模組化（ADR-004，逐塊搬 + 逐塊測試）                                                                                                                     | 🔴 長線主菜 | T4     | todo                                                   |
| T6  | 文檔權威化：根目錄 12 .md 標明 SSOT，其餘轉 pointer（沿用 `data/backlog/` 嘅 redirect 態）                                                                           | 🟡          | —      | **done** `8b286b6`                                     |
| T7  | `sw.js` 快取清單改為構建時生成（消除手動 `?v=zen-vNN` bump）                                                                                                         | 🟡          | —      | todo                                                   |
| T8  | `index.html` 內聯 gtag 移出（CSP 友善）                                                                                                                              | 🟡          | —      | todo                                                   |
| T9  | 每拆一個模組 = 加一個測試檔（T5 隨附條件）                                                                                                                           | 🔴 防回歸   | T5     | todo                                                   |
| T10 | `Plan/` v4/v5/v6 歸檔（移入 `docs/history/` 或標明作廢）                                                                                                             | 🟢          | —      | todo                                                   |
| T12 | **`ci.yml` deploy 手動 `cp` 複製清單 → `scripts/build-site.sh`（目錄結構生成）**                                                                                     | 🔴          | —      | **done** `88bdcbe`                                     |
| T13 | 取得 `playwright test` baseline（`npx playwright install chromium` 已批已裝，92.4 MiB）                                                                              | 🟡          | Tim 批 | **done**（baseline 18 passed / 4 failed）              |
| T4  | Feedback 語義收口 → `src/feedback-contract.js` 單一合約                                                                                                              | 🔴          | T0     | **done** `6c2afa5`                                     |
| T14 | 修 2 條 **pre-existing** e2e 失敗：welcome 副標題 + 禪繞模板數（12→14）                                                                                              | 🔴          | —      | **done** `0d4254c`（e2e 18/4 → **22/0**）              |
| T7  | `sw.js` PRECACHE 由構建生成 + N9/N10 防回歸                                                                                                                          | 🟡          | —      | **done** `c0d6949`（生成清單同人手清單逐項一致）       |
| T5  | `js/app.js` 模組化（ADR-004）—— **slice 1 已搬**（picker 資料 79 行）；**slice 2 未做**：`ZEN_TEMPLATES` 引用 11 個 `drawZen*` helper + 3 個常數，要先做依賴閉包分析 | 🔴 長線     | —      | **in progress** `bb72691`（app.js 6,203 → 6,124）      |
| T15 | eslint ignore 咗 `js/app.js`＋`sw.js`（lint 覆蓋只 43% LOC）→ 移除                                                                                                   | 🔴          | —      | **done** `b77fd0a`（覆蓋 100%，0 error / 29 warnings） |

**第 1 輪完成定義（T1+T2+T3+T11）＝ ✅ 閉環**
**第 2 輪（T12+T13+T4）＝ ✅ 閉環**（commit `88bdcbe` / `6c2afa5`）
**第 3 輪（T14+T7+T15+T5-slice1）＝ ✅ 閉環**（`0d4254c` / `c0d6949` / `b77fd0a` / `bb72691`）
**第 4 輪（T6 文檔權威化）＝ ✅ 閉環**（`8b286b6`）
**第 5 輪建議**：T8（`index.html` 內聯 gtag 移出，CSP 友善）→ T10（`Plan/` v4/v5/v6 歸檔）→ T5 slice 2（`ZEN_TEMPLATES` 依賴閉包搬移，**先出依賴圖**先搬）。
