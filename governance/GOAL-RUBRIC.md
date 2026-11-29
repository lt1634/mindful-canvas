# /goal Rubric — 「mindful-canvas 架構降熵第一階段」

> 按 `goal-rubric-meta-spec` 產出，四段齊先准入。

## 1. SCOPE GUARD

- [x] 一句話講得完：**令 `mindful-canvas` 嘅重複實裝同規範偏離降到零，並用 CI 防止回流。**
- [x] **呢次唔做**：UI 重設計、新功能、`js/app.js` 全面模組化（T5 留第二階段）、部署平台遷移、文檔內容改寫。
- [x] **唔郁 freeze 嘅 code**：工作樹 8 檔 in-flight 改動先處置（ADR-002），未批前唔喺現樹動手。

## 2. PROVENANCE

- [x] 觸發：**② 實測 + ① grep**（唔係拍腦）
  - `grep -n 'Rubber-banding' js/app.js` → L1845 / L4185（兩份實裝）
  - `grep -n '===== INIT =====' js/app.js` → L1641 / L5966
  - `grep packageManager package.json` = `yarn@1.22.22`，但 `ls yarn.lock` = 不存在、CI 用 `npm ci`
  - `wc -l js/app.js` = 6,193 / 總 10,853 = 57.1%
  - `npx eslint .` = 0 問題；`npx vitest run` = 36/36（**baseline**）
- [x] 支撐路徑：見 `governance/PROGRESS.md` BASELINE 表

## 3. ACCEPTANCE（binary，每條寫得出驗法）

1. **無未解釋嘅平行實現** → `grep -c 'Rubber-banding' js/app.js` 由 **2 → 1**，且 `grep -c '===== INIT =====' js/app.js` 由 **2 → 1**
2. **單一 package manager** → `grep -c packageManager package.json` = **0**，且 `ls yarn.lock` 維持「不存在」，`npm run validate` 全綠
3. **防回歸落地** → `bash governance/check.sh` 存在、**exit 0**；手動喺 `package.json` 加返 `packageManager` 欄位後，`bash governance/check.sh` **exit ≠ 0**（反向驗證）
4. **唔准破壞現有行為** → `npx vitest run` 仍 **36/36**；`npx eslint .` 仍 **0**；`npx playwright test` 通過數與 baseline 相同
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
