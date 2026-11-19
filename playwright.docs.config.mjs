import {existsSync} from 'node:fs';
import {defineConfig, chromium, webkit} from '@playwright/test';

const chrome = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const projects = [{name: 'chromium', use: {browserName: 'chromium', launchOptions: {executablePath: existsSync(chrome) ? chrome : chromium.executablePath()}}}];
if (existsSync(webkit.executablePath())) projects.push({name: 'webkit', use: {browserName: 'webkit'}});

// Build once with npm run docs:build before running this suite.
export default defineConfig({
  testDir: './tests/docs',
  workers: 2,
  timeout: 30_000,
  expect: {timeout: 8_000},
  forbidOnly: Boolean(process.env.CI),
  outputDir: 'test-results/docs',
  reporter: 'list',
  use: {baseURL: 'http://127.0.0.1:4398', viewport: {width: 1440, height: 1000}, colorScheme: 'light', headless: true, screenshot: 'only-on-failure', trace: 'retain-on-failure'},
  projects,
  webServer: {command: 'npm run site:preview -- --port 4398', url: 'http://127.0.0.1:4398/', reuseExistingServer: false, timeout: 30_000},
});
