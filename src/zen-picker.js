/**
 * 禪繞模板「picker 展示資料」—— T5 slice 1（ADR-004：逐塊搬、逐塊測）。
 * 由 js/app.js（原本 6,203 行巨石）搬出；呢度係純資料、零外部依賴。
 * 唔屬於呢度嘅：ZEN_TEMPLATES（步驟＋繪圖，依賴一堆 drawZen* helper）→ slice 2。
 */
export const ZEN_PICKER_ITEMS = [
  { id: "enso", desc: "一日一筆 · 留缺口 · 最多三圈" },
  { id: "lotus_layers", desc: "三層花瓣 · 可只描外輪廓" },
  { id: "circle", desc: "最簡單 · 4 步 · 適合第一次" },
  { id: "lotus", desc: "經典禪意 · 5 步 · 視覺最豐富" },
  { id: "lotus_mantha", desc: "觀音慈悲 · 4 步 · 雙層八瓣蓮" },
  { id: "spiral", desc: "跟呼吸繞圈 · 5 步 · 流動感" },
  { id: "mandala", desc: "神聖壇城 · 5 步 · 專業底稿" },
  { id: "flower_of_life", desc: "神聖幾何 · 全螢幕 · 對稱之美" },
  { id: "endless_knot", desc: "因緣交織 · 6 步 · 立體編織" },
  { id: "bodhi_fish", desc: "八吉祥 · 6 步 · 流動和諧" },
  { id: "vajra", desc: "密宗法器 · 4 步 · 中軸對稱" },
  { id: "conch", desc: "八吉祥 · 3 步 · 黃金螺旋" },
  { id: "dharma_wheel", desc: "八吉祥 · 3 步 · 八輻法輪" },
  { id: "treasure_vase", desc: "八吉祥 · 3 步 · 甘露寶瓶" },
];

export const ZEN_TEMPLATE_META = {
  enso: {
    englishTitle: "Ensō — One Breath Circle",
    difficulty: "⭐",
    timeCost: "約 3 分鐘",
    symbolism: "一念完整、圓不必完美",
  },
  lotus_layers: {
    englishTitle: "Three-Layer Petals",
    difficulty: "⭐⭐",
    timeCost: "約 5 分鐘",
    symbolism: "由內向外，一層一筆",
  },
  mandala: {
    englishTitle: "Vairocana Great Mandala",
    difficulty: "⭐⭐⭐⭐⭐",
    timeCost: "約 45 分鐘",
    symbolism: "圓滿、專注、降伏雜念",
  },
  lotus_mantha: {
    englishTitle: "Sacred Lotus of Compassion",
    difficulty: "⭐⭐⭐⭐",
    timeCost: "約 30 分鐘",
    symbolism: "純潔、慈悲、出淤泥而不染",
  },
  bodhi_fish: {
    englishTitle: "The Golden Auspicious Fish",
    difficulty: "⭐⭐⭐⭐",
    timeCost: "約 35 分鐘",
    symbolism: "自由無礙、豐饒喜樂",
  },
  endless_knot: {
    englishTitle: "The Eternal Shrivatsa Knot",
    difficulty: "⭐⭐⭐⭐⭐",
    timeCost: "約 50 分鐘",
    symbolism: "長壽、無窮智慧、和諧因緣",
  },
  vajra: {
    englishTitle: "The Five-Pronged Vajra",
    difficulty: "⭐⭐⭐⭐⭐",
    timeCost: "約 55 分鐘",
    symbolism: "斷除執著、摧破心魔",
  },
  conch: {
    englishTitle: "The Sacred White Conch",
    difficulty: "⭐⭐⭐⭐",
    timeCost: "約 40 分鐘",
    symbolism: "妙音遠揚、消除愚痴",
  },
  dharma_wheel: {
    englishTitle: "The Golden Dharma Wheel",
    difficulty: "⭐⭐⭐",
    timeCost: "約 25 分鐘",
    symbolism: "佛法常轉、智慧不息",
  },
  treasure_vase: {
    englishTitle: "The Treasure Vase of Nectar",
    difficulty: "⭐⭐⭐⭐",
    timeCost: "約 35 分鐘",
    symbolism: "福智圓滿、甘露滿盈",
  },
};
