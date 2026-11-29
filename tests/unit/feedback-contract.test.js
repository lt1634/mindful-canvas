import { describe, it, expect } from "vitest";
import {
  FEEDBACK_MODES,
  FEEDBACK_MODE_LABELS,
  FEEDBACK_TOKEN_HEADER,
  FEEDBACK_API_META,
  FEEDBACK_TOKEN_META,
  FEEDBACK_PAYLOAD_KEYS,
  FEEDBACK_COMMENT_STORE_MAX,
  FEEDBACK_COMMENT_TELEGRAM_MAX,
  isFeedbackMode,
  feedbackModeLabel,
} from "../../src/feedback-contract.js";
import { isValidFeedbackEntry } from "../../js/feedback.js";

/**
 * Feedback 合約（SSOT）—— T4/ADR-007。
 * 呢度嘅期望值係**故意寫死**嘅：改咗就代表 client、server、HTML 三邊要同步，
 * 所以 FAIL 好過靜靜雞漂移。
 */
describe("feedback contract（src/feedback-contract.js）", () => {
  it("4 個 mode 全部有中文名，冇多冇少", () => {
    expect(Object.keys(FEEDBACK_MODE_LABELS).sort()).toEqual([...FEEDBACK_MODES].sort());
  });

  it("mode 中文名固定（老師列表 + Telegram 共用呢份）", () => {
    expect(FEEDBACK_MODE_LABELS).toEqual({
      free: "自由畫布",
      zen: "禪繞唐卡",
      sumi: "墨流畫布",
      welcome: "意見回饋",
    });
  });

  it("header 名 client 寫同 server 讀係同一個", () => {
    expect(FEEDBACK_TOKEN_HEADER).toBe("X-Feedback-Token");
    expect(FEEDBACK_TOKEN_HEADER.toLowerCase()).toBe("x-feedback-token");
  });

  it("meta 名同 index.html 嘅 tag 一致", () => {
    expect(FEEDBACK_API_META).toBe("mindful-canvas-feedback-api");
    expect(FEEDBACK_TOKEN_META).toBe("mindful-canvas-feedback-token");
  });

  it("POST body 鍵同 server 解構一致", () => {
    expect(FEEDBACK_PAYLOAD_KEYS).toEqual(["time", "mode", "comment", "device"]);
  });

  it("兩個留言上限係兩種用途（存儲 ≤ Telegram 保險）", () => {
    expect(FEEDBACK_COMMENT_STORE_MAX).toBe(200);
    expect(FEEDBACK_COMMENT_TELEGRAM_MAX).toBe(3000);
    expect(FEEDBACK_COMMENT_STORE_MAX).toBeLessThanOrEqual(FEEDBACK_COMMENT_TELEGRAM_MAX);
  });

  it("每個 mode 都過到 storage validator", () => {
    for (const mode of FEEDBACK_MODES) {
      expect(isValidFeedbackEntry({ mode })).toBe(true);
      expect(isFeedbackMode(mode)).toBe(true);
      expect(feedbackModeLabel(mode)).toBeTruthy();
    }
  });

  it("冇登記嘅 mode 要被擋／要落 fallback", () => {
    expect(isFeedbackMode("gallery")).toBe(false);
    expect(isValidFeedbackEntry({ mode: "gallery" })).toBe(false);
    expect(feedbackModeLabel("gallery", "gallery")).toBe("gallery");
  });
});
