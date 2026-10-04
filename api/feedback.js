// Vercel Serverless Function — Feedback → Telegram
// Deploy: vercel --prod

export default async function handler(req, res) {
  // CORS
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(200).json({ status: "ok" });
  }

  try {
    // Parse body explicitly
    let body = req.body;
    if (!body || typeof body === "string") {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      body = JSON.parse(Buffer.concat(chunks).toString());
    }

    const { time, mode, comment, device } = body;

    const modeLabel = {
      welcome: "意見回饋",
      free: "自由畫布",
      zen: "禪繞唐卡",
      sumi: "墨流畫布",
    };

    // Escape HTML to prevent Telegram parse errors
    const esc = (s) =>
      String(s || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

    const msg = [
      `🪷 <b>覺知畫布 — 新回饋</b>`,
      ``,
      `📋 模式：${esc(modeLabel[mode] || mode)}`,
      `💬 留言：${esc(comment || "(無)")}`,
      `⏰ 時間：${esc(new Date(time).toLocaleString("zh-Hant", { timeZone: "Asia/Hong_Kong" }))}`,
      `📱 裝置：${esc((device || "未知").substring(0, 60))}`,
    ].join("\n");

    // Config guard — fail loudly instead of calling Telegram with placeholder values.
    // 2026-10-04: 兩個 env var 一直係 11 字元佔位符，舊版無條件回 200 掩蓋咗 54 日。
    const token = process.env.TG_BOT_TOKEN;
    const chatId = process.env.TG_CHAT_ID;
    if (!token || !chatId) {
      console.error("Feedback config error: TG_BOT_TOKEN / TG_CHAT_ID 未設定");
      return res.status(500).json({
        status: "error",
        step: "config",
        message: "TG_BOT_TOKEN / TG_CHAT_ID 未喺 Vercel 設定",
      });
    }

    // Send to Telegram
    const tgRes = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: msg,
        parse_mode: "HTML",
      }),
    });

    let tgData;
    try {
      tgData = await tgRes.json();
    } catch {
      tgData = { ok: false, description: `non-JSON response (HTTP ${tgRes.status})` };
    }

    // Telegram 失敗就照實回錯誤 —— 唔可以再假裝成功
    if (!tgData.ok) {
      console.error("Telegram error:", JSON.stringify(tgData));
      return res.status(502).json({
        status: "error",
        step: "telegram",
        message: tgData.description || `telegram HTTP ${tgRes.status}`,
      });
    }

    return res.status(200).json({ status: "ok", delivered: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: "error", message: err.message });
  }
}
