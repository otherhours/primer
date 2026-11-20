import {existsSync} from 'node:fs';
import {defineConfig, chromium, firefox, webkit} from '@playwright/test';

const chrome = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const chromiumPath = existsSync(chrome) ? chrome : chromium.executablePath();
const projects = [{name: 'chromium', use: {browserName: 'chromium', ...(existsSync(chromiumPath) ? {launchOptions: {executablePath: chromiumPath}} : {})}}];
for (const [name, browser] of [['firefox', firefox], ['webkit', webkit]]) {
  if (existsSync(browser.executablePath())) projects.push({name, use: {browserName: name}});
}

export default defineConfig({
  testDir: './tests/browser',
  testMatch: '**/*.spec.mjs',
  timeout: 30_000,
  expect: {timeout: 5_000},
  workers: process.env.CI ? 2 : undefined,
  forbidOnly: Boolean(process.env.CI),
  outputDir: 'test-results/elements',
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4391',
    headless: true,
    viewport: {width: 1000, height: 760},
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects,
  webServer: {
    command: 'npm run site:build && node tests/browser/server.mjs',
    url: 'http://127.0.0.1:4391/health',
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
