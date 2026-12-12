import { expect, test } from '@playwright/test';

const guide = './guides/web-component-tradeoffs/';

test('Escape unwinds each layer and the app restores focus when a view is deleted', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto(guide + '#accessibility');
  const preview = page.frameLocator('[data-guide-preview="focus"]');
  const button = (name: string) => preview.getByRole('button', { name, exact: true });
  const opener = button('Delete Mileage');
  await opener.press('Enter');
  const dialog = preview.getByRole('dialog', { name: 'Delete Mileage?' });
  await expect(dialog).toBeVisible();
  await expect(button('Cancel')).toBeFocused();
  await page.keyboard.press('Tab');
  const details = button('What changes?');
  await expect(details).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(button('Done')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(details).toBeFocused();
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(opener).toBeFocused();

  for (const [opener, fallback] of [
    ['Delete Mileage', 'Delete Meals'],
    ['Delete Meals', 'Delete Travel'],
    ['Delete Travel', 'Add view'],
  ]) {
    await button(opener).press('Enter');
    await button('Delete view').press('Enter');
    await expect(button(opener)).toHaveCount(0);
    await expect(button(fallback)).toBeFocused();
  }
  await page.keyboard.press('Enter');
  await expect(button('Delete Travel')).toBeFocused();
  await button('Reset').click();
  await expect(preview.getByRole('listitem')).toHaveCount(3);
});

test('theme inheritance and the reach of a legacy CSS rule can change independently', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto(guide + '#styling');
  const preview = page.frameLocator('[data-guide-preview="scope"]');
  const scope = preview.getByRole('checkbox', { name: 'Apply legacy CSS to all buttons' });
  const trigger = preview.getByRole('button', { name: /^details$/i });
  await expect(trigger).toHaveCSS('text-transform', 'none');
  await scope.check();
  await expect(trigger).toHaveCSS('text-transform', 'uppercase');
  await trigger.click();
  const panel = preview.getByRole('dialog', { name: 'View details' });
  const theme = panel.getByRole('combobox', { name: 'Section theme' });
  await expect(panel).toHaveCSS('color-scheme', 'light');
  await theme.selectOption('dark');
  await expect(panel).toHaveCSS('color-scheme', 'dark');
  await expect(panel.getByRole('button')).toHaveCSS('text-transform', 'uppercase');
  await expect(preview.locator('html')).toHaveAttribute('data-primer-theme', 'light');
  await panel.getByRole('button').click();
  await scope.uncheck();
  await expect(trigger).toHaveCSS('text-transform', 'none');
  await expect(preview.getByRole('button', { name: /^pin$/i })).toHaveCSS('text-transform', 'uppercase');
  await expect(trigger).toHaveCSS('color-scheme', 'dark');
});

test('both real dialog implementations preserve saved data and discard the next draft', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(guide);
  await page.getByRole('link', { name: 'Try recovering from a failed save' }).click();
  await expect(page).toHaveURL(/#forms$/);
  await page.locator('.guide-comparison').scrollIntoViewIfNeeded();
  for (const host of ['react', 'web']) {
    const preview = page.frameLocator(`[data-guide-preview="${host}"]`);
    const trigger = preview.getByRole('button', { name: 'Rename view' });
    await expect(preview.locator('html')).toHaveAttribute('data-primer-theme', 'dark');
    const saved = preview.locator('[data-example="dialog"] strong');
    await expect(saved).toHaveText('Project expenses');
    await trigger.click();
    const field = preview.getByRole('textbox', { name: 'View name' });
    await field.fill('Travel expenses');
    await field.press('Enter');
    await expect(trigger).toBeFocused();
    await trigger.click();
    await field.fill('Discard me');
    await field.press('Escape');
    await expect(trigger).toBeFocused();
    await expect(saved).toHaveText('Travel expenses');
  }
  await page.setViewportSize({ width: 320, height: 700 });
  const comparison = page.getByRole('table', { name: 'Dialog maintenance by implementation' });
  expect(await comparison.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
});
