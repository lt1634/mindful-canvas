import { describe, it, expect } from "vitest";
import { ZEN_PICKER_ITEMS, ZEN_TEMPLATE_META } from "../../src/zen-picker.js";

/**
 * 禪繞 picker 展示資料（T5 slice 1，由 js/app.js 搬出）。
 * 呢啲係純資料不變量 —— e2e 另外保證「每項都渲染到一張卡」（app.spec.js 14 張）。
 */
describe("zen picker 資料（src/zen-picker.js）", () => {
  it("14 個項目，id 全部唯一", () => {
    const ids = ZEN_PICKER_ITEMS.map((i) => i.id);
    expect(ids).toHaveLength(14);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("每個項目都有一句 picker 描述（唔可以係空字串）", () => {
    for (const item of ZEN_PICKER_ITEMS) {
      expect(typeof item.id).toBe("string");
      expect(String(item.desc || "").trim().length).toBeGreaterThan(0);
    }
  });

  it("meta 只可以係已登記項目嘅（唔准有孤兒 key）", () => {
    const ids = new Set(ZEN_PICKER_ITEMS.map((i) => i.id));
    for (const key of Object.keys(ZEN_TEMPLATE_META)) {
      expect(ids.has(key), `meta key "${key}" 冇對應項目`).toBe(true);
    }
    expect(Object.keys(ZEN_TEMPLATE_META).length).toBeLessThanOrEqual(ZEN_PICKER_ITEMS.length);
  });

  it("有 meta 嘅項目要齊展示欄位（englishTitle + difficulty）", () => {
    for (const [id, m] of Object.entries(ZEN_TEMPLATE_META)) {
      expect(String(m.englishTitle || "").trim(), `${id}.englishTitle`).not.toBe("");
      expect(typeof m.difficulty, `${id}.difficulty`).toBe("string");
    }
  });
});
