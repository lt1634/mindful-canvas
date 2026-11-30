# Mindful Canvas 部署指引

> **SSOT** — 部署流程唯一權威版本（T6，2026-11-30）。

## 本地測試

```bash
cd /Users/newmac/Desktop/mindful-canvas
python3 -m http.server 8080
```

手機與電腦同一 WiFi，開啟 `http://<你的電腦IP>:8080`

## Vercel（正式部署 · 推薦校內 QR 測試）

> **2026-10-04 修正：原本呢度教 GitHub Pages，但嗰條路行唔通，已改為 Vercel。**
> 兩個原因：
>
> 1. **GitHub Pages 免費版只支援 public repo** — 當時（2026-10-04）本 repo 係 `private`，開咗 Pages 都只會返回 `Site not found`。**2026-11-30 起 repo 已轉 public**，但原因 2 仍然成立，部署照舊用 Vercel。
> 2. **GitHub Pages 係純靜態，跑唔到 `api/feedback.js`** — 反饋問卷會死。
>
> Vercel 兩個問題都冇：serverless function 照跑。repo 已於 2026-11-30 轉 `public`，唔影響 Vercel 部署。

### 1. 一條指令部署

```bash
cd /Users/newmac/Desktop/mindful-canvas
vercel deploy --prod --yes
```

前置條件：

- `vercel` CLI 已登入 —— 2026-11-30 曾過期，同日已重新 `vercel login`（裝置授權，`vercel whoami` 回 `lt1634`）。手動部署前如果再見 `token is not valid`，重跑 `vercel login` 就得。
- `.vercel/project.json` 已 link 到 project `mindful-canvas`

> **平時唔使手動部署**：push 到 `main` 會由 Vercel 嘅 git integration 自動部署（2026-11-30 實測：push 完約 1 分鐘就上線，`last-modified` 會跟住變）。手動嗰條路只係 fallback。

輸出最後會見到：

```
▲ Aliased  https://mindful-canvas-nine.vercel.app
```

**呢條就係 QR 要用嘅網址。**

### 2. ⚠️ vercel.json 唔可以加 `builds` / `routes`

`vercel.json` 只准保持：

```json
{
  "version": 2
}
```

**原因：** 一旦寫入 `builds`，Vercel 就**唔會再用預設靜態檔服務**，只會 build 你指定嗰幾個檔案 —— 結果 `index.html`、`js/`、`css/`、`Songs/` 全部 404，只有 `/api/feedback` 響。呢個正係 2026-10-04 之前個站 404 嘅根因。

部署時如見到 `WARNING! Due to builds existing in your configuration file...`，即係你又加咗落去。

### 3. 驗證（deploy 完必做）

```bash
curl -s -o /dev/null -w '%{http_code}\n' https://mindful-canvas-nine.vercel.app/            # 應為 200
curl -s -o /dev/null -w '%{http_code}\n' https://mindful-canvas-nine.vercel.app/js/app.js   # 應為 200
curl -s -o /dev/null -w '%{http_code}\n' https://mindful-canvas-nine.vercel.app/api/feedback # 應為 200
```

**三個唔係全部 200 就唔好出 QR。**

### 4. QR Code

用任意 QR 產生器，內容填入上面嗰條 Vercel URL。學生掃碼即用。

建議列印 A4：標題「覺知畫布 · 5 分鐘情緒出口」+ QR + 「非醫療工具，嚴重困擾請找老師」

### 附：GitHub 點解唔得（留底，免得再試）

2026-10-04 時 repo `lt1634/mindful-canvas` 係 `private`，而你係**免費 plan**。GitHub 官方：

> _"Can I host a private repository using GitHub Pages with a free personal GitHub account? **No**, GitHub Pages is only available for public repositories when using a free personal account."_

**2026-11-30 更新：已轉 public。** 轉之前先做咗全歷史清洗（囡囡名／學校電郵／個人電郵，全新 clone 驗證 0 命中），見 [`governance/DECISIONS.md`](governance/DECISIONS.md) ADR-010。Pages 技術上而家可行，但部署維持 Vercel —— `api/feedback.js` 要 serverless function，Pages 跑唔到。

## 學校內網備案

若站台（Vercel）被學校 WiFi 封鎖：

```bash
python3 -m http.server 8080 --bind 0.0.0.0
```

在學校內網機器運行，QR 指向內網 IP。

## PWA 安裝

- Android Chrome：選單 →「加到主畫面」
- iOS Safari：分享 →「加入主畫面」
- 需 HTTPS（Vercel 已滿足）

## 檢查清單

- [ ] 雙模式（自由畫布 / 禪繞唐卡）可選、可畫、可完成
- [ ] 禪繞模式 60 秒流程可跑完並生成卡片
- [ ] 反饋問卷可提交
- [ ] 長按標題 3 秒可匯出 JSON
- [ ] 離線第二次開啟仍可用（Service Worker）
- [ ] 圖示正常顯示

## 校內小規模實機測試（教師用）

建議：**1 部 iPhone + 1 部 Android**，各測自由畫布約 2 分鐘、禪繞唐卡 3 次。

| 項目                       | iPhone | Android | 備註                           |
| -------------------------- | ------ | ------- | ------------------------------ |
| 手機型號 / 系統版本        |        |         |                                |
| QR 掃碼能否開啟站台        |        |         | 若唔得，改用內網 `http.server` |
| 自由畫布：斷筆 / lag       |        |         |                                |
| 禪繞：第二筆留痕正常       |        |         | 重點測多筆觸控                 |
| 禪繞：pointercancel 異常   |        |         |                                |
| 卡片可儲存 PNG             |        |         |                                |
| 反饋問卷可提交             |        |         |                                |
| 學生掃碼前最擔心咩（一句） |        |         | 教師觀察                       |

測試後：長按歡迎頁「覺知畫布」3 秒 → 匯出 `mindful-canvas-sessions.json` → 更新 [`FEEDBACK.md`](FEEDBACK.md)。

**Git remote 安全：** 正常應為 `https://github.com/<用戶名>/mindful-canvas.git`（唔含 `ghp_`）。Cloud agent 有時誤報 token，以本機 `git remote get-url origin` 為準。
