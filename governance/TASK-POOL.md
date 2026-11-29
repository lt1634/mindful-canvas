# 優化任務池（依價值排序 · 完成即移入 PROGRESS）

圖例：🔴 高價值 · 🟡 中 · 🟢 低；狀態：`todo` / `done` / `parked`

| ID  | 任務                                                                                            | 價值        | 依賴         | 狀態               |
| --- | ----------------------------------------------------------------------------------------------- | ----------- | ------------ | ------------------ |
| T0  | 處置 8 檔 in-flight 改動（ADR-002 A）                                                           | 🔴 阻塞全部 | Tim 批       | **done** `67d45bb` |
| T1  | `packageManager` 欄位統一（ADR-003）                                                            | 🔴          | T0           | **done** `ba06989` |
| T2  | 消除重 Rubber-banding section 標頭（實裝只有一份，見 PROGRESS 更正）                            | 🔴          | T0           | **done** `2dad96a` |
| T3  | 修正誤標嘅雙 `INIT` 標頭（真 bootstrap 只喺 L5972）                                             | 🔴          | T0           | **done** `2dad96a` |
| T11 | `governance/check.sh` ＋掛入 CI（7 條檢查，已反向驗證）                                         | 🔴          | T1–T3        | **done**           |
| T4  | Feedback 語義收口：`app.js` 4 區 + `js/feedback.js` + `api/feedback.js` → 一個入口契約          | 🔴          | T0           | todo               |
| T5  | `js/app.js` 模組化（ADR-004，逐塊搬 + 逐塊測試）                                                | 🔴 長線主菜 | T4           | todo               |
| T6  | 文檔權威化：根目錄 12 .md 標明 SSOT，其餘轉 pointer（沿用 `data/backlog/` 嘅 redirect 態）      | 🟡          | —            | todo               |
| T7  | `sw.js` 快取清單改為構建時生成（消除手動 `?v=zen-vNN` bump）                                    | 🟡          | —            | todo               |
| T8  | `index.html` 內聯 gtag 移出（CSP 友善）                                                         | 🟡          | —            | todo               |
| T9  | 每拆一個模組 = 加一個測試檔（T5 隨附條件）                                                      | 🔴 防回歸   | T5           | todo               |
| T10 | `Plan/` v4/v5/v6 歸檔（移入 `docs/history/` 或標明作廢）                                        | 🟢          | —            | todo               |
| T12 | **`ci.yml` deploy 手動 `cp` 複製清單 → 由目錄結構生成**（部署清單同 repo 結構係兩處 SSOT）      | 🔴          | —            | todo               |
| T13 | 取得 `playwright test` baseline（22 條 e2e 現全部 launch 失敗：chromium 未安裝；下載需 Tim 批） | 🟡          | 要批網絡下載 | **blocked**        |

**第 1 輪完成定義（T1+T2+T3+T11）＝ ✅ 閉環**
**第 2 輪建議**：T12（零風險、SSOT 關鍵）→ T13（補 baseline）→ T4（真正嘅多處同語義）。
