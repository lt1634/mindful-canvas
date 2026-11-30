# Retention Ideas — PARKED

> 來源：外部 retention 長文（provenance = **④ 純拍腦**，夾 Headspace/Calm/Insight Timer case）  
> 狀態：**全部 PARK**。Park ≠ 做。等下週漏斗數據出咗，由 `/plan` 對住 drop-off 揀。  
> 鐵律：任何一條搬出嚟做之前，必須過 `mindful-retention-rubric.md`（已隨 REFERENCES/ 移出倉庫（2026-11-30，見 ADR-011；本地備份 ~/NS/backups/mindful-canvas-references-20261130/））。

---

## ⚠️ 已標紅：涉嫌 engagement-bait，預設拒絕

呢幾條同「禁 bait」護城河直接衝突，除非有極強理由 + 過 rubric，否則永久 park。

- [ ] **[BAIT-RISK] 週報顯示「你壓力降咗 X%」**
  - 罪 1：自報數據，measurement validity 唔過（Step 5）
  - 罪 2：將「平靜」變成「追分數」，製造 performance anxiety
- [ ] **[BAIT-RISK] Badge / milestone / streak 替代品**
  - 仍然係 meta-game，換湯唔換藥
- [ ] **[BAIT-RISK] 「intent-based tracking」**（標記「做咗一部分都算」）
  - 表面溫和，本質仍係喺度計你
- [ ] **[BAIT-RISK] 任何 push / email nudge「你 X 日冇用」**
  - 對情緒脆弱用戶（熱線那批人）可造成傷害

---

## 🟡 等 GA 數據：有條件考慮

- [ ] **[等 GA 數據] 個人化內容路徑**（輕量 goal：減壓 / 睡眠 / 專注）
  - 可能對應：save→share 之間，或第二階段 retention
- [ ] **[等 GA 數據] 日常 mindfulness 微練習**（行路 / 食飯 / 開會）
  - 可能對應：retention，非當前漏斗
- [ ] **[等 GA 數據] Mood / benefit journal**（練習後 check-in）
  - 注意：一旦做成「進步分數」即跌落 BAIT-RISK
- [ ] **[等 GA 數據] 深度系列課程**（7–21 日，非強制連續）
  - 純第二階段
- [ ] **[等 GA 數據] 價值導向 recommendation**（「類似上次令你放鬆嘅」）
  - 純第二階段
- [ ] **[等 GA 數據] 非比較式社群 / live group meditation**
  - 純第二階段，工程量大，最後考慮
- [ ] **[等 GA 數據] 真人元素**（老師 Q&A、coaching）
  - 純第二階段

---

## 🟢 唯一對得正當前階段（open → save）

> 呢條唔 park，已升做**當前唯一可動方向**（見 `/goal` 候選）。  
> 「92% open 無 save」為**假設例**，要等 GA 標準報表替換成真數字。

- [x] **First-session Aha moment**：頭 30 秒要令人感受到「呢個令我平靜咗」
  - 直接對應漏斗第一格 drop-off（open → save）
  - 唔加新功能，只改首次體驗

---

## GA 就緒後 `/plan` 應做咩

1. 貼一週 funnel：`canvas_open` / `card_save` / `card_share`
2. 找**最大 drop-off** 一步（用真數字，唔用假設 %）
3. 只為該步產一個 `/goal`（provenance = ②）
4. 其餘 backlog 條目保持 park

## 量度注意（Step 5）

- `card_share = 0` 可能 = Web Share API 靜默失敗
- 校內 WiFi 可能擋 GitHub Pages

---

最後更新：2026-06-24 — 由外部長文導入，全部待漏斗驗證
