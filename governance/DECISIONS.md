# 架構決策記錄（ADR）

格式：`ADR-NNN · 狀態 · 決定 · 理由 · 反對方案 · 驗法`

---

## ADR-001 · 治理循環嘅運作方式 · 已定

**決定**：按「掃描 → 分析調用方 → 多方案 → 選總複雜度最低 → 建行為基線 → 一批遷移 → 刪舊實現 → 獨立複審 → 驗證 → 防回歸 → 記錄」逐輪閉環；每輪一批獨立 commit；只喺隔離 worktree 做改動。
**理由**：避免「只建新目錄／新接口但唔搬調用方」——呢種半成品比唔做更糟。
**反對方案**：一次性大重寫（風險太高，無基線）、只做 lint 不動結構（治標）。
**驗法**：`governance/PROGRESS.md` 每輪記錄必須含「遷移咗咩 / 刪咗咩 / 驗證輸出 / 防回歸檢查」四欄，缺一即該輪未閉環。

---

## ADR-002 · in-flight 改動處理 · **已批並執行**（2026-11-29，Tim 以 `/goal` 文本「ADR-002 已批方式」確認選 A）

**執行結果**：8 檔 +1,600/−96 原樣 checkpoint → commit `67d45bb`（**只在本地，未 push**）；4 個 untracked 媒體檔維持未追蹤。可 `git revert 67d45bb` 一鍵回帶。

**背景**：工作樹有 8 檔未提交改動（+1,600/−96，主力係 `js/app.js +941`）。唔係我改嘅，我唔會郁佢。
**選項**：

- **（A）先 commit 再開工** — 我代你 commit（本地、唔 push），然後 `git worktree add` 隔離目錄做治理，你之後可以 `git revert` 逐個 commit 回帶。可逆。
- （B）你先自己 commit／push 完先叫我開工 — 最穩，但要等你。
- （C）唔 commit，直接喺現樹上改 — ❌ 反對：會同 in-flight 改動混淆，違反「worktree 隔離」要求。

**預測**：我估你揀 **A**（信心 60%），因為啲改動你已經寫完但未 commit，而你想我即刻開工。

---

## ADR-003 · `packageManager` 欄位統一 · **已批並執行**（commit `ba06989`）

**決定建議**：以 **npm 為唯一**（CI 用 `npm ci`、倉庫只有 `package-lock.json`），刪 `packageManager: yarn@…` 欄位。
**理由**：兩個 package manager 並存係典型 SSOT 違規；npm 已係實際依賴方。
**驗法**：`grep -q packageManager package.json` 應為**空**，且 `npm run validate` 全綠。

---

## ADR-004 · `js/app.js` 拆分策略 · 草擬

**決定建議**：**唔係**一次過拆成多檔。先喺現檔內建立模組邊界（分區 + 明確 export 面），再逐塊搬去 `js/modules/`，每次搬一塊並同步搬對應測試。
**理由**：6,193 行檔案有 272 個頂層宣告，冇測試覆蓋嘅話一次拆分會静默改行為。Deletion Test 要求先知道邊啲區塊真係被外部呼叫。
**反對方案**：直接拆成 20 個檔案（形式統一但無測試保證 → 高風險）；維持現狀（57% LOC 單檔，任何人一行改動都會撞）。
**驗法**：拆分後 `npx vitest run` 仍 36/36、`npx eslint .` 0 問題、`npx playwright test` 通過；`wc -l js/app.js` 顯著下降且每新增模組都有獨立測試檔。

---

## ADR-005 · worktree 內 node_modules 共享方式 · 已執行（偏離記錄）

**決定**：worktree `/Users/newmac/Desktop/mc-governance-r1` **唔重裝** 206 個 npm 包，改為 `ln -s ../mindful-canvas/node_modules` 連結。
**理由**：重新 `npm ci` 要網路同時間；符號連結屬唯讀共享，唔影響 worktree 內嘅源碼 commit（`.gitignore` 已列 `node_modules/`）。
**反對方案**：完全唔用 worktree（違反 spec「隔離 worktree 執行」）；重裝（浪費，且可能裝出不同版本）。
**驗法**：worktree 內 `npx eslint .` / `npx vitest run` 能正常執行；`git status` 入面冇 `node_modules`。

---

## ADR-006 · 標頭錯誤 vs 重複實現嘅處理原則 · 已定

**決定**：掃描發現「同一特性的兩個標記」時，先分辨係**重複實現**定係**標頭錯誤**。前者合併並搬調用方；後者**只改名**，一行 code 都唔搬。
**理由**：spec 明禁「為形式統一而合併語義唔同嘅概念」；第 1 輪嘅 D1/D2 實測都係後者 —— 硬合併會為達標而制造真重複。
**驗法**：`grep -c 'function rubberband' js/app.js` 恆等 1；`grep -c '===== INIT =====' js/app.js` = 1；`vitest` 36/36。

---

## ADR-007 · Feedback 語義收口（T4）· 已執行（commit `cc0ae6b`）

**決定**：新建 `src/feedback-contract.js` 作 feedback 語義唯一權威：mode 枚舉、4 個固定中文標籤、`X-Feedback-Token`、兩個 meta 名、payload 鍵、兩個留言 cap、兩個 helper。`js/app.js`（module）、`js/feedback.js`（storage）、`api/feedback.js`（Vercel）三邊改為 import。
**理由**：原狀態係同一張標籤表抄咗兩份（`MODE_LABELS` / `modeLabel`，字串逐個相同）、枚舉寫第三份、header/meta 名 client server 各寫一次 —— 改一個 mode 名要同時改兩個檔案，漏一邊就 Telegram 顯示原值。
**反對方案**：合併埋 `src/i18n/*` 同 `src/logic.js` 嘅模式文案（❌ 語義唔同：介面文案可切換語言、有 emoji 長句，呢度係回饋記錄用固定中文名 —— 按 ADR-006 唔合併）；全部搬入 `js/`（❌ server function import 唔到 browser 目錄以外，反而製造跨層依賴）。
**驗法**：`vitest` 44/44（新 8 條寫死期望值）；`check.sh` D8 —— `js/app.js` / `api/feedback.js` 出現標籤字面值即 `exit 1`（反向驗證已做）；`sw.js` PRECACHE 已補該檔（冇咗 offline 會 import 失敗）。

---

## ADR-008 · Lint 覆蓋率（T15）· 已執行（commit `7f6bad9`）

**決定**：由 `eslint.config.js` 嘅 `ignores` 移除 `js/app.js` 同 `sw.js`，令 lint 覆蓋全部原始碼；`check.sh` 加 N11 防止有人再加返 ignore。
**理由**：`js/app.js` 佔 57% LOC 卻一直被 ignore —— 「`eslint .` 0 問題」係假象（實際覆蓋 43%）。實測放番出嚟只係 29 個 warning、0 error，成本幾乎零。
**反對方案**：維持 ignore（假嘅綠燈，違反 Enforceable Architecture）；同時設 `--max-warnings 0`（會即刻紅，屬行為改變，留待有需要先講）。
**驗法**：`npm run validate` exit 0；`check.sh` N11 反向驗證（塞返 `"js/app.js"` 入 ignores → exit 1）。

---

## ADR-009 · T5 模組化策略（更新 ADR-004）· slice 1 已執行（`1c316ee`）

**決定**：逐塊搬，第一刀揀**零依賴純資料**（`ZEN_PICKER_ITEMS`＋`ZEN_TEMPLATE_META` → `src/zen-picker.js`）；下一刀先出 `ZEN_TEMPLATES` 嘅依賴閉包圖先搬。
**理由**：`ZEN_TEMPLATES`（968 行）入面嘅 `steps` 引用 11 個 `drawZen*` helper 同 3 個常數 —— 冇閉包分析就搬會製造半成品，spec 明禁。
**驗法**：e2e 22/22（瀏覽器實際 import 成功）、`vitest` 48/48、`check.sh` N10 自動稽核 PRECACHE、`js/app.js` 6,203 → 6,124 行。
