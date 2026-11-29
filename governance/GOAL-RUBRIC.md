# /goal Rubric — 「mindful-canvas 架構降熵第一階段」

> 按 `goal-rubric-meta-spec` 產出，四段齊先准入。

## 1. SCOPE GUARD

- [x] 一句話講得完：**令 `mindful-canvas` 嘅重複實裝同規範偏離降到零，並用 CI 防止回流。**
- [x] **呢次唔做**：UI 重設計、新功能、`js/app.js` 全面模組化（T5 留第二階段）、部署平台遷移、文檔內容改寫。
- [x] **唔郁 freeze 嘅 code**：工作樹 8 檔 in-flight 改動先處置（ADR-002 已批 → T0 已 checkpoint `67d45bb`），改動全部喺隔離 worktree `mc-governance-r1` 進行。

## 2. PROVENANCE

- [x] 觸發：**② 實測 + ① grep**（唔係拍腦）—— ⚠ 第 1 輪實測更正咗兩條初判：

  - ❌ 初判「`grep -n 'Rubber-banding'` L1845/L4185 = 兩份實裝」→ **錯**：`function rubberband()` 只有一份（L4191 定義 + 4 個呼叫）；兩處係掛喺常數區同函數區嘅**兩個 section 標頭**。
  - ❌ 初判「`===== INIT =====` L1641/L5966 = 兩個 bootstrap」→ **錯**：一個係工具列定義區（initColors/initSizes/toggleEraser/undo/breath），一個先係真 bootstrap（initI18n→initGallery→window.\*）。
  - ✅ `grep packageManager package.json` = `yarn@1.22.22`，但 `ls yarn.lock` = 不存在、CI 用 `npm ci`（真偏離 N1）
  - ✅ `wc -l js/app.js` = 6,193 / 總 10,853 = 57.1%（真問題 N2）
  - ✅ `npx eslint .` = 0 問題；`npx vitest run` = 36/36（**baseline**）

- [x] 支撐路徑：`governance/PROGRESS.md` BASELINE 表 ＋「第 1 輪更正」段

## 3. ACCEPTANCE（binary，每條寫得出驗法）

1. **無未解釋嘅平行實現** → `grep -cE '^// === APPLE DESIGN: Rubber-banding' js/app.js`（section 標頭）由 **2 → 1**，且 `grep -c '===== INIT =====' js/app.js` 由 **2 → 1**；實裝數目維持 **1**（`grep -c 'function rubberband' js/app.js` = 1）
   ⚠ **原句作廢**：原寫「`grep -c 'Rubber-banding'` 2→1」不準 —— 實測 baseline 係 **3 行**（兩個標頭＋一個用語註釋）、改後 **2 行**；有意義量度係上面嘅 section 標頭計數。
2. **單一 package manager** → `grep -c packageManager package.json` = **0**，且 `ls yarn.lock` 維持「不存在」，`npm run validate` 全綠
3. **防回歸落地** → `bash governance/check.sh` 存在、**exit 0**；手動喺 `package.json` 加返 `packageManager` 欄位後，`bash governance/check.sh` **exit ≠ 0**（反向驗證）
4. **唔准破壞現有行為** → `npx vitest run` **≥36**（實際 44/44，含新增合約測試）；`npx eslint .` 仍 **0**；`npx playwright test` 與 baseline 一致 —— ✅ **baseline 已取得（T13）：18 passed / 4 failed**，4 failed = 2 條 in-flight 功能測試 × 2 viewport，喺 `67d45bb`（治理前）已存在（3 連跑一致），記為 T14
5. **baseline 對照**：上表 8 項數字，改完只准向預期方向變（LOC ↓、重複計數 ↓、測試數 ≥36）

- **失敗條件（乜嘢情況算搞砸）**：
  - 新增抽象／目錄但冇搬調用方 → 視為失敗，回滾
  - 測試數 < 36 或 eslint 出現問題 → 失敗
  - 用「為統一而合併」把語義唔同嘅嘢夹硬合一 → 失敗
  - 未經批就郁 in-flight 嘅 8 檔 → **失敗（硬）**

## 4. SAFETY & BAIT

- [x] 冇涉及情緒／心理健康產品嘅**功能改動**（只動工程結構）；心理衛生內容、危機熱線聲明（README 內 2382 0000）**一律唔改**
- [x] 冇對脆弱用戶嘅風險：改動限於 build／lint／結構，`sw.js` 快取改動需保留現有 PWA 行為

---

## 一句 /goal（可直接貼）

```
/goal mindful-canvas 架構降熵第一階段：先處置 in-flight 改動（ADR-002 已批方式），然後完成 T1(統一 npm)、T2(刪 app.js 重複 Rubber-banding)、T3(合併雙 INIT)、T11(governance/check.sh 防回歸)，每批獨立 commit；驗收＝grep 計數 2→1、packageManager 欄位消失、vitest 36/36、eslint 0；唔郁 in-flight 改動、唔改心理衛生文案、唔做 T5 模組化。
```
