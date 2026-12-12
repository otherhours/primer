import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('the gallery shares filters and opens the matching implementation', async ({ page }) => {
  await page.goto('./components/');
  const gallery = page.locator('[data-component-gallery]');
  const cards = gallery.getByRole('article');
  const filter = (name: string) => gallery.getByRole('button', {name, exact: true});
  const find = gallery.getByRole('searchbox', {name: 'Find a component'});
  await expect(cards).toHaveCount(10);
  await filter('React').click();
  await expect(cards).toHaveCount(9);
  await expect(gallery.getByRole('link', {name: 'Button'})).toHaveAttribute('href', /button\/\?implementation=react$/);
  await filter('Application blocks').click();
  await expect(cards).toHaveCount(1);
  await expect(gallery.getByRole('link', {name: 'Workspace', exact: true})).toBeVisible();
  await filter('Guidance only').click();
  await expect(cards).toHaveCount(1);
  await expect(cards).toContainText('No registry install');
  await filter('Native HTML/CSS').click();
  await expect(cards).toHaveCount(3);
  for (const card of await cards.all()) {
    await expect(card.getByRole('link')).toHaveAttribute('href', /#native-html-example$/);
  }
  await filter('Web Components').click();
  await expect(cards).toHaveCount(3);
  await find.fill('workspace');
  await expect(cards).toHaveCount(0);
  await filter('Clear filters').click();
  await expect(find).toBeFocused();
  await expect(cards).toHaveCount(10);
  await filter('Web Components').click();
  await find.fill('decision');
  await page.reload();
  await expect(find).toHaveValue('decision');
  await expect(filter('Web Components')).toHaveAttribute('aria-pressed', 'true');
  await expect(cards).toHaveCount(1);
  await gallery.getByRole('link', {name: 'Dialog', exact: true}).click();
  await expect(page).toHaveURL(/components\/dialog\/\?implementation=web$/);
  await expect(page.getByRole('combobox', {name: 'Implementation'})).toHaveValue('web');
});

test('gallery samples work with the keyboard and return focus to the opener', async ({ page }) => {
  await page.goto('./components/');
  const gallery = page.locator('[data-component-gallery]');
  const star = gallery.getByRole('button', {name: 'Star view'});
  await star.press('Space');
  await expect(star).toHaveAttribute('aria-pressed', 'true');
  const sort = gallery.getByRole('button', {name: 'USD'});
  await sort.press('Enter');
  await expect(gallery.getByRole('columnheader', {name: 'USD'})).toHaveAttribute('aria-sort', 'descending');
  await expect(gallery.locator('tbody tr').first()).toContainText('Central Station');
  for (const [opener, name] of [['View changes', 'View changes'], ['View totals', 'View totals']]) {
    const trigger = gallery.getByRole('button', {name: opener});
    await trigger.press('Enter');
    const dialog = page.getByRole('dialog', {name});
    await expect(dialog.getByRole('button', {name: 'Done'})).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
  }
  const menu = gallery.getByRole('button', {name: 'View actions'});
  await menu.press('ArrowDown');
  await expect(gallery.getByRole('menuitem', {name: 'Pin'})).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(gallery.getByRole('menuitem', {name: 'Duplicate'})).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(gallery.locator('output')).toHaveText('View duplicated');
  await expect(menu).toBeFocused();
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`gallery specimens fit mobile and desktop in ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({colorScheme, reducedMotion: 'reduce'});
    await page.goto('./components/');
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 768, 1280]) {
      await page.setViewportSize({width, height: 800});
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      expect(await page.locator('[data-component-gallery] article').evaluateAll(cards =>
        cards.every(card => card.scrollWidth <= card.clientWidth))).toBe(true);
    }
    const result = await new AxeBuilder({page}).include('[data-component-gallery]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(result.violations.map(v => [v.id, v.nodes.map(n => n.failureSummary)])).toEqual([]);
  });
}

test('gallery matches slugs, aliases and registry names without crossing frameworks', async ({page, baseURL}) => {
  await page.goto('./components/');
  const gallery = page.locator('[data-component-gallery]');
  const search = gallery.getByRole('searchbox', {name: 'Find a component'});
  const results = gallery.getByRole('article');
  for (const [query, destination] of [
    ['data table', 'data-table/'],
    ['data-table', 'data-table/'],
    ['DataTable', 'data-table/'],
    ['dropdown-menu', 'dropdown-menu/'],
    ['text field', 'input/'],
    ['modal', 'dialog/'],
    ['@primer/dialog', 'dialog/?implementation=react'],
    ['@primer-web/dropdown-menu', 'dropdown-menu/?implementation=web'],
  ]) {
    await search.fill(query);
    await expect(results).toHaveCount(1);
    await expect(results.locator('h3 a')).toHaveAttribute('href', new URL('components/', baseURL).pathname + destination);
  }
  await page.reload();
  await expect(search).toHaveValue('@primer-web/dropdown-menu');
  await expect(results.locator('h3 a')).toHaveAttribute('href', /dropdown-menu\/\?implementation=web$/);
  await search.fill('@primer-web/button');
  await expect(results).toHaveCount(0);
  await search.fill('@primer-web/');
  await expect(results).toHaveCount(3);
});
