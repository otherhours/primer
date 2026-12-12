import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

test('preview width and appearance change without losing a draft or restyling the docs', async ({ page }) => {
  await page.goto('/components/input/');
  const lab = page.locator('[data-lab="input"]');
  const frame = lab.locator('iframe').contentFrame();
  const field = frame.getByRole('textbox', { name: /View name/ });
  await field.fill('Unsaved edit');
  const shell = await page.locator('html').getAttribute('data-primer-theme');

  for (const theme of ['dark', 'light', 'system']) {
    await lab.getByRole('combobox', { name: 'Theme' }).selectOption(theme);
    await expect(frame.locator('html')).toHaveAttribute('data-primer-theme', theme);
    await expect(page.locator('html')).toHaveAttribute('data-primer-theme', shell!);
  }

  for (const [width, token] of [['mobile', '--primer-layout-rail'], ['desktop', '--primer-layout-content']]) {
    await lab.getByRole('combobox', { name: 'Width' }).selectOption(width);
    const expected = await lab.evaluate((el, name) => parseFloat(getComputedStyle(el).getPropertyValue(name)), token);
    await expect.poll(() => frame.locator('html').evaluate(() => window.innerWidth)).toBe(expected);
    await expect(field).toHaveValue('Unsaved edit');
  }

  await page.setViewportSize({ width: 320, height: 720 });
  await expect.poll(() => lab.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('button choices update the standalone preview and the rendered example', async ({ page }) => {
  await page.goto('/components/button/');
  const lab = page.locator('[data-lab="button"]');
  const example = lab.locator('iframe').contentFrame().getByRole('button', { name: 'Save view' });
  await lab.getByRole('combobox', { name: 'Variant' }).selectOption('outline');
  await expect(example).toHaveClass(/primer-button-outline/);
  await lab.getByRole('combobox', { name: 'Size' }).selectOption('large');
  await expect(example).toHaveClass(/primer-button-large/);
  await lab.getByRole('combobox', { name: 'State' }).selectOption('disabled');
  await expect(example).toBeDisabled();
  await expect(lab.getByRole('link', { name: 'Open preview' })).toHaveAttribute(
    'href', /component=button.*variant=outline.*size=large.*state=disabled/,
  );
});

test('installation, usage and source copy cleanly, and the spec links back', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/components/dropdown-menu/');
  const lab = page.locator('[data-lab="dropdown-menu"]');
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText());
  await lab.getByRole('button', { name: 'Copy installation command' }).click();
  await expect.poll(clipboard).toBe('npx shadcn@latest add @primer/dropdown-menu');
  await lab.locator('summary').filter({ hasText: 'Example' }).click();
  await lab.getByRole('button', { name: 'Copy example' }).click();
  await expect.poll(clipboard).toContain('@/components/ui/primer/dropdown-menu');
  await lab.locator('summary').filter({ hasText: 'Component source' }).click();
  await lab.getByRole('button', { name: 'Copy component source' }).click();
  await expect.poll(clipboard).toBe(readFileSync('registry/ui/dropdown-menu.tsx', 'utf8'));

  await lab.locator('summary').filter({ hasText: 'Design tokens' }).click();
  await lab.getByRole('link', { name: 'Match roles to parts and states' }).click();
  await expect(page).toHaveURL(/\/specs\/#menu$/);
  await page.locator('section:has(> #menu)').getByRole('link', { name: 'Try the React example' }).click();
  await expect(page).toHaveURL(/\/components\/dropdown-menu\/$/);
  await lab.getByRole('link', { name: 'See it in a workspace' }).click();
  await expect(page.locator('iframe').contentFrame().getByRole('button', { name: 'New record' })).toBeVisible();
});
