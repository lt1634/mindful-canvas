# 優化任務池（依價值排序 · 完成即移入 PROGRESS）

圖例：🔴 高價值 · 🟡 中 · 🟢 低；狀態：`todo` / `wip` / `done` / `parked`

| ID  | 任務                                                                                               | 價值                        | 依賴       | 狀態 |
| --- | -------------------------------------------------------------------------------------------------- | --------------------------- | ---------- | ---- |
| T0  | 處置 8 檔 in-flight 改動（見 ADR-002）                                                             | 🔴 阻塞全部                 | Tim 批     | todo |
| T1  | `packageManager` 欄位統一（ADR-003）                                                               | 🔴 首輪閉環、零風險         | T0         | todo |
| T2  | 刪 `js/app.js` 重複 **Rubber-banding**（L1845 / L4185，先比對兩版行為）                            | 🔴 唔刪一嚿複雜性就散落兩處 | T0         | todo |
| T3  | 合併 `app.js` 雙 `===== INIT =====`（L1641 / L5966）                                               | 🔴 同上                     | T0         | todo |
| T4  | Feedback 語義收口：`app.js` 4 區 + `js/feedback.js` + `api/feedback.js` → 一個入口契約             | 🔴 5 處同一語義             | T0、T2/T3  | todo |
| T5  | `js/app.js` 模組化（ADR-004，逐塊搬 + 逐塊測試）                                                   | 🔴 長線主菜                 | T2–T4      | todo |
| T6  | 文檔權威化：根目錄 12 .md → 標明哪份係 SSOT，其餘轉 pointer（沿用 `data/backlog/` 嘅 redirect 態） | 🟡                          | —          | todo |
| T7  | `sw.js` 快取清單改為構建時生成（消除手動 `?v=zen-vNN` bump）                                       | 🟡                          | —          | todo |
| T8  | `index.html` 內聯 gtag 移出（CSP 友善）                                                            | 🟡                          | —          | todo |
| T9  | 每拆一個模組 = 加一個測試檔（T5 嘅隨附條件，唔可以淨拆唔測）                                       | 🔴 防回歸                   | T5         | todo |
| T10 | `Plan/` v4/v5/v6 歸檔（移入 `docs/history/` 或標明作廢）                                           | 🟢                          | —          | todo |
| T11 | 防回歸：加 `governance/check.sh` — CI 內跑，grep 到 N1/N2/N6 即 fail                               | 🔴 機械執行規範             | T1、T2、T3 | todo |

**完成定義**：T1+T2+T3+T11 = 第一輪閉環（對應 `/goal` rubric 三條）。
