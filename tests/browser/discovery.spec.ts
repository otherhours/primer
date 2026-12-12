import { expect, test } from '@playwright/test';

test('search ranks names and aliases before prose and lazily resolves install identifiers', async ({page, baseURL}) => {
  let loads = 0;
  page.on('request', request => { if (request.url().endsWith('/identifiers.json')) loads++; });
  await page.goto('./components/');
  const search = page.getByRole('combobox', {name: 'Search documentation'});
  const top = page.getByRole('listbox', {name: 'Search results'}).getByRole('option').first();
  for (const [query, slug] of [
    ['data-table', 'data-table'], ['text field', 'input'], ['modal', 'dialog'],
    ['DropdownMenu', 'dropdown-menu'], ['application workspace', 'workspace'],
  ]) {
    await search.fill(query);
    await expect(top).toHaveAttribute('href', new URL('components/' + slug + '/', baseURL).href);
  }
  expect(loads).toBe(0);
  for (const [query, path] of [
    ['@primer-web/floating', 'registry/?implementation=web&item=floating'],
    ['@primer/tailwind', 'registry/?item=tailwind'],
    ['@primer/dialog', 'components/dialog/?implementation=react'],
    ['@primer-web/dialog', 'components/dialog/?implementation=web'],
  ]) {
    await search.fill(query);
    await expect(top).toHaveAttribute('href', new URL(path, baseURL).href);
    await expect(top).toContainText(query);
  }
  expect(loads).toBe(1);
  await search.press('Enter');
  await expect(page.getByRole('combobox', {name: 'Implementation type', exact: true})).toHaveValue('web');
});

test('token identifiers open the precise role, including old names and shared CSS variables', async ({page, baseURL}) => {
  await page.goto('./');
  await page.keyboard.press('Control+k');
  const search = page.getByRole('combobox', {name: 'Search documentation'});
  const options = page.getByRole('listbox', {name: 'Search results'}).getByRole('option');
  for (const [query, key] of [
    ['--primer-layout-rail', 'layout.rail'],
    ['var(--primer-color-accent-fill)', 'color.accent.fill'],
    ['bg-primer-accent-fill', 'color.accent.fill'],
    ['--primer-color-canvas', 'color.canvas'],
    ['color.accent.fill', 'color.accent.fill'],
    ['color.accentFill', 'color.accentFill'],
  ]) {
    await search.fill(query);
    await expect(options).toHaveCount(1);
    await expect(options).toHaveAttribute('href', new URL('tokens/explorer/?token=' + key, baseURL).href);
  }
  await expect(options).toContainText('Deprecated');
  await expect(options).toContainText('Use color.accent.fill');
  await search.press('Enter');
  await expect(page.locator('.token-row:visible')).toHaveCount(1);
  await expect(page.locator('details[open] .token-name')).toContainText('color.accentFill');
});

test('an early Enter waits for identifier lookup and ignores a superseded query', async ({page}) => {
  let release!: () => void;
  const hold = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/identifiers.json', async route => {
    await hold;
    await route.continue();
  });
  await page.goto('./guides/design-principles/');
  const search = page.getByRole('combobox', {name: 'Search documentation'});
  await search.fill('@primer/button');
  await search.press('Enter');
  await search.fill('--primer-layout-rail');
  await search.press('Enter');
  release();
  await expect(page).toHaveURL(/tokens\/explorer\/\?token=layout\.rail$/);
  await expect(page.locator('details[open] .token-name')).toHaveText('layout.rail');
});
