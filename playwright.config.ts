import {defineConfig} from '@playwright/test';

export default defineConfig({
  testDir: 'tests/browser',
  outputDir: 'work/browser',
  forbidOnly: Boolean(process.env.CI),
  workers: 2,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4327',
    browserName: 'chromium',
    locale: 'en-US',
    timezoneId: 'UTC',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run site:preview -- --port 4327',
    url: 'http://127.0.0.1:4327/preview/',
    reuseExistingServer: !process.env.CI,
  },
});
