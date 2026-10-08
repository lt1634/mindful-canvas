/**
 * api/feedback.js 防線測試（2026-10-08 audit HIGH-1 加固後）
 *
 * 目的：確保「任何人可以 POST 無限量訊息直入 Telegram」呢條路已經封死。
 * 只測安全層，唔測 Telegram（冇 token 時會回 500 config error，屬預期）。
 */

import { describe, expect, it } from "vitest";
import handler from "../../api/feedback.js";

const SITE = "https://mindful-canvas-nine.vercel.app";

function mockRes() {
  return {
    statusCode: undefined,
    headers: {},
    body: undefined,
    setHeader(k, v) {
      this.headers[k] = v;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(obj) {
      this.body = obj;
      return this;
    },
    end() {
      return this;
    },
  };
}

function mockReq(method, headers = {}, body = undefined, ip = "10.0.0.1") {
  return {
    method,
    headers: { "x-forwarded-for": ip, ...headers },
    body,
    socket: { remoteAddress: ip },
  };
}

const validBody = {
  time: new Date().toISOString(),
  mode: "welcome",
  comment: "測試留言",
  device: "vitest",
};

describe("feedback endpoint 防線", () => {
  it("GET → 405（原本錯回 200，令人誤以為 GET 成功）", async () => {
    const res = mockRes();
    await handler(mockReq("GET", { origin: SITE }), res);
    expect(res.statusCode).toBe(405);
  });

  it("冇 Origin（server-to-server 腳本）→ 403", async () => {
    const res = mockRes();
    await handler(mockReq("POST", {}, validBody, "203.0.113.9"), res);
    expect(res.statusCode).toBe(403);
    expect(res.body?.message).toMatch(/origin/);
  });

  it("惡意 Origin → 403", async () => {
    const res = mockRes();
    await handler(
      mockReq("POST", { origin: "https://evil.example" }, validBody, "203.0.113.10"),
      res
    );
    expect(res.statusCode).toBe(403);
  });

  it("正確 Origin 先入到下一關（會撞 config guard，但唔係 403/405）", async () => {
    const res = mockRes();
    await handler(mockReq("POST", { origin: SITE }, validBody, "203.0.113.11"), res);
    expect(res.statusCode).not.toBe(403);
    expect(res.statusCode).not.toBe(405);
    expect(res.statusCode).not.toBe(429);
  });

  it("同一 IP 每 10 分鐘超過 5 則 → 429", async () => {
    const ip = "198.51.100.77";
    const codes = [];
    for (let i = 0; i < 6; i++) {
      const res = mockRes();
      await handler(mockReq("POST", { origin: SITE }, validBody, ip), res);
      codes.push(res.statusCode);
    }
    // 前 5 次可以通過 rate limit（可能 500 config error），第 6 次必 429
    expect(codes[5]).toBe(429);
  });

  it("CORS header 對白名單 origin 迴返自身，唔再係 *", async () => {
    const res = mockRes();
    await handler(mockReq("POST", { origin: SITE }, validBody, "203.0.113.12"), res);
    expect(res.headers["Access-Control-Allow-Origin"]).toBe(SITE);
    expect(res.headers["Access-Control-Allow-Origin"]).not.toBe("*");
  });

  it("冇 FEEDBACK_SECRET 時唔會 401（未配置就靠 Origin，避免成個功能死晒）", async () => {
    const res = mockRes();
    await handler(mockReq("POST", { origin: SITE }, validBody, "203.0.113.13"), res);
    expect(res.statusCode).not.toBe(401);
  });
});
