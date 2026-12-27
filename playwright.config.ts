import { defineConfig, devices } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const localChrome = path.join(
  process.env.LOCALAPPDATA ?? "",
  "ms-playwright",
  "chromium-1259",
  "chrome-win64",
  "chrome.exe"
);
const executablePath = fs.existsSync(localChrome) ? localChrome : undefined;

const glArgs = [
  "--use-gl=angle",
  "--use-angle=swiftshader",
  "--enable-unsafe-swiftshader",
  "--ignore-gpu-blocklist",
];

export default defineConfig({
  testDir: "./src/tests/e2e",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  timeout: 120_000,
  reporter: [["list"]],
  use: {
    baseURL: "http://127.0.0.1:3107",
    trace: "retain-on-failure",
    video: "on",
    viewport: { width: 1440, height: 900 },
  },
  projects: [
    {
      name: "desktop-chromium",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
        launchOptions: { executablePath, args: glArgs },
      },
    },
    {
      name: "mobile-chromium",
      use: {
        ...devices["Pixel 7"],
        viewport: { width: 390, height: 844 },
        launchOptions: { executablePath, args: glArgs },
      },
    },
  ],
  webServer: {
    command: "pnpm exec next start -p 3107 -H 127.0.0.1",
    url: "http://127.0.0.1:3107",
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
