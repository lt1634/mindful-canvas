/**
 * Feedback 語義嘅單一權威來源（SSOT）—— ADR-007 / T4。
 *
 * 以前呢啲字面值散落三處：
 *   - js/app.js    → MODE_LABELS（老師回饋列表）
 *   - api/feedback.js → modeLabel（Telegram 訊息）
 *   - js/feedback.js   → ["free","zen","sumi","welcome"] 枚舉
 * 加上 header 名 `X-Feedback-Token` 同 meta 名喺 client/server 各寫一次。
 * 而家全部集中喺呢度；client（browser module）同 server（Vercel function）都係 import 呢份。
 *
 * 唔屬於呢度嘅：src/i18n/* 同 src/logic.js 嘅模式名 —— 佢哋係「介面文案」（可切換語言、
 * 有 emoji／長句），同呢度「回饋記錄／Telegram 用嘅固定中文名」語義唔同，唔合併（ADR-006）。
 */

/** 回饋系統認得嘅模式枚舉 */
export const FEEDBACK_MODES = ["free", "zen", "sumi", "welcome"];

/** 模式嘅中文名（固定中文，老師列表 + Telegram 訊息共用） */
export const FEEDBACK_MODE_LABELS = {
  free: "自由畫布",
  zen: "禪繞唐卡",
  sumi: "墨流畫布",
  welcome: "意見回饋",
};

/** API 驗票 header 名（client 寫、server 讀，改一邊要改第二邊） */
export const FEEDBACK_TOKEN_HEADER = "X-Feedback-Token";

/** index.html meta 名（endpoint 同 token 都喺 HTML 度配置） */
export const FEEDBACK_API_META = "mindful-canvas-feedback-api";
export const FEEDBACK_TOKEN_META = "mindful-canvas-feedback-token";

/**
 * 留言長度上限：兩個數字係兩種用途，唔好合併——
 * STORE：寫入 IndexedDB／HTML maxlength=200 嘅介面上限；
 * TELEGRAM：server 端防止超過 Telegram 4096 單則上限嘅保險（API 直入都冇事）。
 */
export const FEEDBACK_COMMENT_STORE_MAX = 200;
export const FEEDBACK_COMMENT_TELEGRAM_MAX = 3000;

/** POST body 嘅契約鍵（client 寫、server 解構） */
export const FEEDBACK_PAYLOAD_KEYS = ["time", "mode", "comment", "device"];

/** mode 係唔係合法 */
export function isFeedbackMode(mode) {
  return FEEDBACK_MODES.includes(mode);
}

/** 取 mode 嘅固定中文名；冇登記過就用 fallback（例如原始值） */
export function feedbackModeLabel(mode, fallback = "") {
  return FEEDBACK_MODE_LABELS[mode] || fallback;
}
