// Vercel Serverless Function — Feedback → Telegram
// Deploy: vercel --prod
//
// 2026-10-08 加固（audit HIGH-1）：原本 Access-Control-Allow-Origin: *、
// 零 auth、零 rate limit —— 任何人可以 POST 無限量訊息直入 Telegram。
//
// 注意：呢個係靜態站 + serverless，**client-side token 一定可以俾 view-source
// 睇到**，所以 token 只係阻擋無腦 bot。真正嘅生產級防護要用 Vercel WAF。
// Origin 檢查先係主力：server-to-server 腳本唔會帶 browser Origin。

import crypto from "node:crypto";
import {
  FEEDBACK_COMMENT_TELEGRAM_MAX,
  FEEDBACK_TOKEN_HEADER,
  feedbackModeLabel,
} from "../src/feedback-contract.js";

const SITE_ORIGINS = (
  process.env.FEEDBACK_ALLOWED_ORIGINS ||
  "https://mindful-canvas-nine.vercel.app,https://lt1634.github.io"
)
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const RATE_WINDOW_MS = 10 * 60 * 1000; // 10 分鐘
const RATE_MAX = 5; // 每個 IP 每 10 分鐘最多 5 則
const rateBuckets = new Map(); // ip -> timestamps[]

function safeEqual(a, b) {
  const x = Buffer.from(String(a || ""));
  const y = Buffer.from(String(b || ""));
  return x.length > 0 && x.length === y.length && crypto.timingSafeEqual(x, y);
}

function isRateLimited(ip) {
  const now = Date.now();
  const hits = (rateBuckets.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (hits.length >= RATE_MAX) {
    rateBuckets.set(ip, hits);
    return true;
  }
  hits.push(now);
  rateBuckets.set(ip, hits);
  // serverless 實例長生，防 Map 無限增長
  if (rateBuckets.size > 5000) rateBuckets.clear();
  return false;
}

export default async function handler(req, res) {
  const origin = req.headers.origin || "";

  // CORS：只對白名單 origin 開，其餘一律唔賦予跨域權限
  const originAllowed = SITE_ORIGINS.includes(origin);
  res.setHeader("Access-Control-Allow-Origin", originAllowed ? origin : SITE_ORIGINS[0]);
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", `Content-Type, ${FEEDBACK_TOKEN_HEADER}`);

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ status: "error", message: "method not allowed" });
  }

  // --- ① Origin 白名單（主力防線：阻 server-to-server 腳本） ---
  if (!originAllowed) {
    console.error("Feedback blocked: origin not allowed", origin || "(none)");
    return res.status(403).json({ status: "error", message: "origin not allowed" });
  }

  // --- ② Rate limit（每 IP 每 10 分鐘 5 則） ---
  const ip =
    (req.headers["x-forwarded-for"] || "").split(",")[0].trim() ||
    req.socket?.remoteAddress ||
    "unknown";
  if (isRateLimited(ip)) {
    console.error("Feedback rate limited:", ip);
    return res.status(429).json({ status: "error", message: "rate limited" });
  }

  // --- ③ Shared secret（配置咗先生效；未配置就淨靠 Origin，並提示） ---
  const secret = process.env.FEEDBACK_SECRET;
  if (secret) {
    if (!safeEqual(req.headers[FEEDBACK_TOKEN_HEADER.toLowerCase()], secret)) {
      console.error("Feedback blocked: bad token from", ip);
      return res.status(401).json({ status: "error", message: "unauthorized" });
    }
  } else {
    console.warn("Feedback: FEEDBACK_SECRET 未設定，只靠 Origin 保護");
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

    // Escape HTML to prevent Telegram parse errors
    const esc = (s) =>
      String(s || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

    // 2026-10-08：Telegram 單則訊息上限 4096（UTF-16 units）。
    // Client 端已 cap 200，但 server 冇跟 —— 超長 POST 會令 sendMessage
    // 失敗回 502，用戶條回饋就咁冇咗。Server 端補一刀。
    const safeComment = String(comment || "(無)").slice(0, FEEDBACK_COMMENT_TELEGRAM_MAX);

    // time 校驗：缺/壞值 fallback 而唔係顯示 "Invalid Date"
    const parsedTime = Date.parse(time);
    const when = Number.isNaN(parsedTime) ? new Date() : new Date(parsedTime);

    const msg = [
      `🪷 <b>覺知畫布 — 新回饋</b>`,
      ``,
      `📋 模式：${esc(feedbackModeLabel(mode, mode))}`,
      `💬 留言：${esc(safeComment)}`,
      `⏰ 時間：${esc(when.toLocaleString("zh-Hant", { timeZone: "Asia/Hong_Kong" }))}`,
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
