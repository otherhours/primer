import { existsSync } from 'node:fs';
import { expect, test } from '@playwright/test';

test('reload keeps a filtered registry and Copy link shares just the chosen item', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('./registry/?from=docs');
  const filter = page.getByRole('searchbox', { name: 'Filter registry items' });
  await filter.fill('@primer-web/dialog');
  const web = page.locator('[data-registry=web]');
  await expect(web.locator('[data-count]')).toHaveText('1 item');
  const summary = web.locator('[data-item=dialog] summary');
  await summary.press('Enter');
  await expect(page).toHaveURL(/item=dialog/);
  await page.reload();
  await expect(filter).toHaveValue('@primer-web/dialog');
  await expect(web.locator('[data-count]')).toHaveText('1 item');
  const share = web.getByRole('button', { name: 'Copy link to @primer-web/dialog' });
  await share.press('Enter');
  await expect(share).toHaveText('Copied');
  const link = await page.evaluate(() => navigator.clipboard.readText());
  expect(link).toBe(new URL('?implementation=web&item=dialog', page.url()).href);

  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto(link);
  await expect(filter).toHaveValue('');
  await expect(summary).toBeFocused();
  await expect(summary).toBeInViewport();
  await expect(share).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await summary.press('Space');
  await expect(page).not.toHaveURL(/item=/);
});

test('only visible items survive invalid links, filtering and switching namespaces', async ({ page }) => {
  await page.goto('./registry/?implementation=web&item=invalid&item=workspace&item=dialog&item=popover');
  const open = page.locator('details[data-item][open]');
  await expect(open).toHaveCount(2);
  await expect(page).not.toHaveURL(/invalid|workspace/);
  const filter = page.getByRole('searchbox', { name: 'Filter registry items' });
  await filter.fill('modal');
  await expect(open).toHaveCount(1);
  await expect(open).toHaveAttribute('data-item', 'dialog');
  await filter.fill('@primer/data-table');
  await expect(page.locator('[data-registry=react] [data-item=data-table]')).toBeVisible();
  await expect(open).toHaveCount(0);
  await expect(page).not.toHaveURL(/implementation=web|item=/);
  await page.getByRole('button', { name: 'Web Components', exact: true }).click();
  await expect(page.getByText('No matching items.')).toBeVisible();
  await page.getByRole('button', { name: 'Clear filter' }).click();
  await expect(page).toHaveURL(/registry\/\?implementation=web$/);
  await expect(filter).toBeFocused();
});

test('a blocked clipboard leaves a selected item URL for keyboard users', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  await page.goto('./registry/?item=workspace');
  await page.getByRole('button', { name: 'Copy link to @primer/workspace' }).press('Enter');
  const field = page.getByRole('textbox', { name: 'Copy this item link manually' });
  await expect(field).toBeFocused();
  await expect(field).toHaveValue(page.url());
  expect(await field.evaluate((el: HTMLInputElement) => el.selectionStart === 0 && el.selectionEnd === el.value.length)).toBe(true);
  await field.press('Tab');
  await expect(field).toBeHidden();
});

test('only a retained stable release offers a pinned configuration in its namespace', async ({ page }) => {
  for (const web of [false, true]) {
    await page.goto(web ? './registry/?implementation=web' : './registry/');
    const panel = page.locator(web ? '[data-registry=web]' : '[data-registry=react]');
    await expect(panel.getByText('Latest build')).toBeVisible();
    await expect(panel.getByText(/pins only the shadcn CLI/)).toBeVisible();
    await expect(panel.getByRole('link', { name: 'Upgrade safely' })).toHaveAttribute('href',
      web ? /web-components\/#upgrade-safely$/ : /react\/#discovery-and-updates$/);
    if (web) await expect(panel.getByText('Web Component pilot')).toBeVisible();
    const manifest = panel.locator('a[href$="/manifest.json"]');
    const { revision, version } = await (await page.request.get(await manifest.evaluate(el => (el as HTMLAnchorElement).href))).json();
    const retained = /^\d+\.\d+\.\d+$/.test(version)
      && existsSync(`registry/${web ? 'web-releases' : 'releases'}/${revision}/manifest.json`);
    const pin = panel.getByText('Pin this release');
    await expect(pin).toHaveCount(retained ? 1 : 0);
    await expect(manifest).toContainText(retained ? 'Frozen release' : 'Development snapshot');
    if (retained) {
      await pin.click();
      await expect(panel.locator('details:not([data-item]) .copy-line code')).toContainText(
        `${web ? '/r/web/' : '/r/'}${revision}/{name}.json`);
    }
  }
});
