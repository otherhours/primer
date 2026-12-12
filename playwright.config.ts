import {defineConfig} from '@playwright/test';

const baseURL = new URL(process.env.PRIMER_SITE_BASE || '/', 'http://127.0.0.1:4327');
if (!baseURL.pathname.endsWith('/')) baseURL.pathname += '/';

export default defineConfig({
  testDir: 'tests/browser',
  outputDir: 'work/browser',
  forbidOnly: Boolean(process.env.CI),
  workers: 2,
  reporter: 'list',
  use: {
    baseURL: baseURL.href,
    browserName: 'chromium',
    locale: 'en-US',
    timezoneId: 'UTC',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run site:preview -- --port 4327',
    url: new URL('preview/', baseURL).href,
    reuseExistingServer: !process.env.CI,
  },
});
