import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  timeout: 45000,
  use: {
    baseURL: "http://127.0.0.1:3107",
    headless: true,
    actionTimeout: 15000,
  },
  workers: 1,
  reporter: "list",
  webServer: [
    {
      command: "npm run start -- --port 3107",
      env: { API_URL: "http://127.0.0.1:8107/api/v1" },
      url: "http://127.0.0.1:3107/en",
      reuseExistingServer: false,
      timeout: 60000,
    },
    {
      command: "php artisan serve --host=127.0.0.1 --port=8107",
      cwd: "../api",
      env: { FRONTEND_URL: "http://127.0.0.1:3107" },
      url: "http://127.0.0.1:8107/up",
      reuseExistingServer: false,
      timeout: 60000,
    },
  ],
});
