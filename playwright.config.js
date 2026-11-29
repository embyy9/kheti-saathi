// Playwright configuration for Kheti Saathi tests
// Docs: https://playwright.dev/docs/test-configuration

const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.js', // Node integration tests run separately via npm test.
  timeout: 30000,          // 30 s per test
  retries: 1,              // one automatic retry on flakiness
  workers: 1,              // run tests sequentially — single server instance
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
  ],
  use: {
    baseURL: 'http://localhost:3000',
    headless: true,
    viewport: { width: 1280, height: 800 },
    screenshot: 'only-on-failure',
    video: 'off',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  // The server must be started manually before running tests.
  // Start it with: cd server && node server.js
});
