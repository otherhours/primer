import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

test('the registry guide’s HTML works from the installed files alone', async ({ page }) => {
  const guide = readFileSync('docs/registry.md', 'utf8');
  const html = guide.match(/^```html\n([\s\S]*?)^```$/m)?.[1];
  if (!html) throw new Error('Missing registry tutorial HTML');

  // The CLI smoke test checks the installed files against these exact modules.
  const app = 'https://expenses.example.com/';
  const modules = new Map(['expense-status.js', 'expense-labels.js'].map(name =>
    [app + 'components/ui/acme/' + name, 'examples/registry/' + name] as const));
  await page.route('**/*', route => {
    const url = route.request().url();
    if (url === app) return route.fulfill({ contentType: 'text/html', body: html });
    const path = modules.get(url);
    if (path) return route.fulfill({ contentType: 'text/javascript', path });
    return route.abort();
  });
  await page.goto(app);
  const status = page.locator('acme-expense-status');
  await expect(status).toHaveText('Pending review');
  await page.getByRole('button', { name: 'Simulate approval' }).press('Enter');
  await expect(status).toHaveText('Approved');
  await status.evaluate(element => element.setAttribute('state', 'rejected'));
  await expect(status).toHaveText('Rejected');
  await status.evaluate(element => element.removeAttribute('state'));
  await expect(status).toHaveText('Unknown status');
  await page.reload();
  await expect(status).toHaveText('Pending review');
});
