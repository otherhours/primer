import {expect, test} from '@playwright/test';

test('current roles are the default and retired names link to their replacement', async ({page}) => {
  await page.goto('./tokens/explorer/');
  const explorer = page.locator('.token-browser');
  const scope = explorer.getByRole('combobox', {name: 'Show tokens'});
  await expect(scope).toHaveValue('current');
  await expect(explorer.locator('[data-scope=deprecated]:visible')).toHaveCount(0);
  await scope.selectOption('primitive');
  await expect(explorer.locator('[data-key="space.base"]')).toBeVisible();
  await expect(explorer.locator('[data-scope=semantic]:visible')).toHaveCount(0);
  await scope.selectOption('semantic');
  await expect(explorer.locator('[data-key="color.text.base"]')).toBeVisible();
  await expect(explorer.locator('[data-scope=primitive]:visible')).toHaveCount(0);
  await scope.selectOption('deprecated');
  await explorer.getByRole('searchbox').fill('color.accentFill');
  const alias = explorer.locator('[data-key="color.accentFill"]');
  await alias.locator('summary').press('Enter');
  await expect(alias.getByRole('button')).toHaveCount(0);
  await alias.getByRole('link', {name: 'color.accent.fill', exact: true}).click();
  await expect(page).toHaveURL(/tokens\/explorer\/\?token=color\.accent\.fill$/);
  await expect(explorer.locator('.token-row:visible')).toHaveCount(1);
  await expect(explorer.locator('details[open] .token-name')).toHaveText('color.accent.fill');
  await explorer.getByRole('button', {name: 'Clear filters'}).click();
  await expect(page).not.toHaveURL(/token=/);
  await expect(explorer.getByRole('searchbox')).toBeFocused();
});

test('mobile token details expose sources, checked pairs and usable copy formats', async ({page, context}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({width: 320, height: 720});
  await page.goto('./tokens/explorer/?token=color.accent.fill');
  const row = page.locator('[data-key="color.accent.fill"]');
  await expect(row.getByRole('link', {name: 'palette.orange.600'})).toBeVisible();
  await expect(row.getByRole('link', {name: 'button', exact: true})).toHaveAttribute('href', /\/components\/button\/$/);
  await expect(row.locator('.pair:visible')).toContainText('4.5:1');
  const copy = async (format: string) => {
    const button = row.getByRole('button', {name: 'Copy ' + format + ' for color.accent.fill'});
    await button.click();
    await expect(button).toHaveText('Copied');
    await expect(button).toBeFocused();
    return page.evaluate(() => navigator.clipboard.readText());
  };
  expect(await copy('CSS')).toBe('var(--primer-color-accent-fill)');
  expect(await copy('Tailwind')).toBe('bg-primer-accent-fill');
  const values = JSON.parse(await copy('JSON'))['color.accent.fill'];
  expect(Object.keys(values).sort()).toEqual(['dark', 'light']);
  expect(await row.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
  await page.goto('./tokens/explorer/?token=color.text.base');
  const comparison = page.locator('details[open] .comparisons');
  await comparison.getByRole('combobox').selectOption({index: 1});
  await expect(comparison.locator('.pair').nth(1)).toBeVisible();
  await expect(comparison.locator('.pair:visible')).toHaveCount(1);
});

test('foundation swatches align and motion samples respect reduced motion', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 900});
  await page.emulateMedia({colorScheme: 'dark', reducedMotion: 'reduce'});
  await page.goto('./foundations/color/');
  const swatches = page.locator('.color-summary > div > span');
  await expect(swatches).toHaveCount(4);
  const positions = await swatches.evaluateAll(els => els.map(el => el.getBoundingClientRect().top));
  expect(new Set(positions).size).toBe(1);
  await page.goto('./foundations/space/');
  const motion = page.locator('[data-key="motion.duration.base"]');
  await motion.locator('summary').click();
  await expect(motion.getByText(/paused for reduced motion/)).toBeVisible();
  await expect(motion.getByRole('button', {name: 'Play motion'})).toBeHidden();
  await expect(motion.getByRole('button', {name: /Copy Tailwind/})).toHaveCount(0);
});
