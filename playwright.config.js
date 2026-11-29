import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // 本地都行 serial：python http.server 嘅 listen backlog 得 5，並行多頁同時拉模組會 drop socket
  //（module fetch 變 ERR_SOCKET_NOT_CONNECTED → app.js 冇執行 → beforeEach 等 openZenPicker 超時）。
  // CI 本來就係 1；本地改做 1 令兩邊行為一致（實測 serial 30/30、預設並行 30 個 test 每次跌 3-4 個）。
  workers: 1,
  reporter: "html",
  use: {
    baseURL: "http://localhost:8888",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "mobile-chrome",
      use: { ...devices["Pixel 7"] },
    },
  ],
  webServer: {
    command: "python3 -m http.server 8888",
    port: 8888,
    reuseExistingServer: !process.env.CI,
  },
});
