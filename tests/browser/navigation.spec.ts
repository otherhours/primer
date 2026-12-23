import { readdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';

test('every published guide has one sidebar destination, including project history', async ({ page, baseURL }) => {
  await page.goto('./guides/web-component-plan/');
  const nav = page.getByRole('navigation', { name: 'Documentation', exact: true });
  const prefix = new URL('guides/', baseURL).pathname;
  const published = readdirSync('site/guides', { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(entry => prefix + entry.name + '/');
  const paths = await nav.locator('a[href]').evaluateAll(links => links.map(link => link.getAttribute('href')!));
  expect(paths.filter(path => path.startsWith(prefix) && path !== prefix).sort()).toEqual(published.sort());
  await expect(nav.locator('[aria-current="page"]')).toHaveAccessibleName('Web Component pilot roadmap');
  await expect(page.getByRole('navigation', { name: 'Breadcrumbs' }).getByRole('link', { name: 'Project' })).toBeVisible();
});

test('component discovery has one destination and pagination stays in its section', async ({ page, baseURL }) => {
  await page.goto('./components/dialog/');
  const header = page.getByRole('navigation', {name: 'Primary'});
  const crumbs = page.getByRole('navigation', {name: 'Breadcrumbs'});
  const target = new URL('components/', baseURL).pathname;
  await expect(header.getByRole('link')).toHaveCount(6);
  for (const nav of [header, crumbs]) {
    await expect(nav.getByRole('link', {name: 'Components'})).toHaveAttribute('href', target);
  }
  await crumbs.getByRole('link', {name: 'Components'}).click();
  await expect(page).toHaveURL(new URL('components/', baseURL).href);
  await expect(crumbs.getByRole('link', {name: 'Components'})).toHaveCount(0);
  await expect(page.locator('a[rel="prev"]')).toHaveCount(0);
  await expect(page.locator('a[rel="next"]')).toHaveAttribute('href', new URL('components/button/', baseURL).pathname);
});

test('a returning reader can reopen a category or jump to a recent page', async ({ page, baseURL }) => {
  const storageKey = 'primer:sidebar:' + new URL(baseURL!).pathname + 'Registry';
  await page.goto('./components/dialog/');
  const group = page.locator('li[data-doc-group="Registry"] details');
  const summary = group.locator('summary');
  await expect(group).not.toHaveAttribute('open');
  await summary.press('Enter');
  await expect(group).toHaveAttribute('open');
  await expect.poll(() => page.evaluate(key => localStorage.getItem(key), storageKey)).toBe('open');
  await page.goto('./components/button/');
  await expect(group).toHaveAttribute('open');
  await page.keyboard.press('Control+k');
  const list = page.getByRole('listbox', {name: 'Search results'});
  await expect(page.locator('.search-count')).toHaveText('Recently visited');
  await list.getByRole('option', {name: 'Dialog', exact: true}).click();
  await expect(page).toHaveURL(/\/components\/dialog\/$/);
  await summary.press('Enter');
  await expect(group).not.toHaveAttribute('open');
  await expect.poll(() => page.evaluate(key => localStorage.getItem(key), storageKey)).toBe('closed');
  await page.goto('./registry/');
  await expect(group).toHaveAttribute('open');
});

test('search exposes every match, grouped by section and usable by keyboard', async ({ page }) => {
  await page.goto('./');
  const input = page.getByRole('combobox', {name: 'Search documentation'});
  const options = page.getByRole('listbox', {name: 'Search results'}).getByRole('option');
  await input.fill('dialog');
  const more = page.getByRole('button', {name: /Show all \d+ results/});
  await expect(more).toBeVisible();
  const total = Number((await more.innerText()).match(/\d+/)?.[0]);
  await expect(options).toHaveCount(8);
  await input.press('Tab');
  await expect(more).toBeFocused();
  await more.press('Enter');
  await expect(options).toHaveCount(total);
  await expect(input).toBeFocused();
  await expect(more).toBeHidden();
  await expect(page.getByRole('listbox').getByRole('group', {name: 'Components'})).toBeVisible();
  await expect(page.locator('#docs-search-results a[href*="#"]').first()).toBeAttached();
  await input.press('ArrowUp');
  await expect(options.last()).toHaveAttribute('aria-selected', 'true');
  await input.press('Escape');
  await expect(input).toBeFocused();
  await expect(options).toHaveCount(0);
});
