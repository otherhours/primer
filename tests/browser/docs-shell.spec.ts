import { expect, test } from '@playwright/test';

test('the header identifies the section and the sidebar identifies the page', async ({ page }) => {
  const section = page.getByRole('navigation', { name: 'Primary' }).locator('[aria-current="location"]');
  const current = page.getByRole('navigation', { name: 'Documentation', exact: true }).locator('[aria-current="page"]');
  for (const [path, label] of [
    ['guides/design-principles/', 'Foundations'],
    ['components/dialog/', 'Components'],
    ['guides/registry/', 'Registry'],
    ['guides/enterprise/', 'Guides'],
    ['components/', 'Components'],
    ['guides/', 'Guides'],
    ['patterns/', 'Patterns'],
    ['', 'Overview'],
  ]) {
    await page.goto(`./${path}`);
    await expect(section).toHaveText(label);
    await expect(current).toHaveAttribute('href', new URL(page.url()).pathname);
  }
});

test('search supports keyboard selection and opens a result under the current site base', async ({ page, baseURL }) => {
  await page.goto('./guides/design-principles/');
  const search = page.getByRole('combobox', { name: 'Search documentation' });
  await page.keyboard.press('Control+k');
  await expect(search).toBeFocused();
  await search.fill('dialog');
  const options = page.getByRole('listbox', { name: 'Search results' }).getByRole('option');
  await expect(options.first()).toBeVisible();
  await search.press('ArrowUp');
  await expect(options.last()).toHaveAttribute('aria-selected', 'true');
  await search.press('ArrowDown');
  await expect(search).toHaveAttribute('aria-activedescendant', (await options.first().getAttribute('id'))!);
  const destination = (await options.first().getAttribute('href'))!;
  expect(destination.startsWith(baseURL!)).toBe(true);
  await search.press('Enter');
  await expect(page).toHaveURL(destination);
  await expect(page.locator('#docs-search')).toBeVisible();
});

test('mobile search dismisses before the drawer and restores keyboard focus', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./guides/design-principles/');
  const toggle = page.getByRole('button', { name: 'Open navigation' });
  const drawer = page.getByRole('dialog', { name: 'Documentation navigation' });
  const search = drawer.getByRole('combobox', { name: 'Search documentation' });
  await toggle.click();
  await expect(drawer.getByRole('button', { name: 'Close navigation' })).toBeFocused();
  const lastLink = drawer.locator('summary, a[href]').filter({ visible: true }).last();
  await lastLink.focus();
  await page.keyboard.press('Tab');
  await expect(drawer.getByRole('combobox', { name: 'Appearance' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(lastLink).toBeFocused();
  await expect(lastLink).toHaveText('Project');
  await lastLink.press('Enter');
  await expect(lastLink).toHaveText(/Notes Manifesto/);
  await lastLink.focus();
  await page.keyboard.press('Tab');
  await expect(drawer.getByRole('combobox', { name: 'Appearance' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(lastLink).toBeFocused();
  await page.keyboard.press('Control+k');
  await expect(search).toBeFocused();
  await search.fill('qzxvunknownword');
  await expect(drawer.getByRole('status')).toContainText('No results');
  await search.press('Escape');
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('qzxvunknownword');
  await search.press('Escape');
  await expect(toggle).toBeFocused();
  await page.keyboard.press('Control+k');
  await expect(search).toBeFocused();
  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(drawer).toHaveCount(0);
  await expect(page.getByRole('navigation', { name: 'Primary' })).toBeVisible();
  await expect(page.locator('#docs-search')).toBeFocused();
});

test.describe('touch navigation', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 780 } });
  test('tapping a search result opens the destination before the popup closes', async ({ page }) => {
    await page.goto('./guides/design-principles/');
    await page.getByRole('button', { name: 'Open navigation' }).tap();
    const search = page.getByRole('combobox', { name: 'Search documentation' });
    await search.tap();
    await search.fill('dialog');
    const first = page.getByRole('listbox', { name: 'Search results' }).getByRole('option').first();
    const destination = (await first.getAttribute('href'))!;
    await first.tap();
    await expect(page).toHaveURL(destination);
    await expect(page.getByRole('button', { name: 'Open navigation' })).toBeVisible();
  });
});

test('a failed search index leaves the sidebar usable', async ({ page }) => {
  await page.route('**/pagefind/pagefind.js', route => route.abort());
  await page.goto('./guides/design-principles/');
  const search = page.getByRole('combobox', { name: 'Search documentation' });
  await search.fill('dialog');
  await expect(page.locator('.search-count')).toContainText('temporarily unavailable');
  await expect(search).toHaveAttribute('aria-expanded', 'false');
  await search.press('Tab');
  await expect(page.locator('.search-results')).toBeHidden();
  await expect(page.locator('.workspace-nav a').first()).toBeFocused();
});

test('appearance follows the OS until overridden, across page loads and mobile navigation', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('./guides/design-principles/');
  const appearance = page.getByRole('combobox', { name: 'Appearance' });
  const root = page.locator('html');
  await expect(appearance).toHaveValue('system');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(root).toHaveAttribute('data-primer-theme', 'dark');
  await appearance.selectOption('light');
  await page.reload();
  await expect(root).toHaveAttribute('data-primer-theme', 'light');
  await page.setViewportSize({ width: 390, height: 780 });
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await expect(appearance).toHaveValue('light');
  await appearance.selectOption('system');
  await expect(root).toHaveAttribute('data-primer-theme', 'dark');
});
