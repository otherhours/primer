import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('the homepage runs both implementations and installs every part of the example', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('./');
  const demo = page.getByRole('region', { name: 'Component playground' });
  const frame = demo.locator('iframe').contentFrame();
  for (const [implementation, path, command] of [
    ['React', '/preview/', '@primer/dialog @primer/button @primer/input'],
    ['Web Components', '/web-preview/', '@primer-web/dialog'],
  ]) {
    await demo.getByRole('button', { name: implementation }).click();
    await expect.poll(() => page.frames().some(f => new URL(f.url()).pathname.endsWith(path))).toBe(true);
    const trigger = frame.getByRole('button', { name: 'Rename view' });
    await trigger.press('Enter');
    const field = frame.getByRole('textbox', { name: 'View name' });
    await expect(field).toBeFocused();
    await field.fill(implementation + ' expenses');
    await page.getByRole('combobox', { name: 'Appearance' }).selectOption('dark');
    await expect(frame.locator('html')).toHaveAttribute('data-primer-theme', 'dark');
    await field.press('Enter');
    await expect(frame.getByText(implementation + ' expenses', { exact: true }).filter({visible:true})).toBeVisible();
    await demo.getByRole('button', { name: 'Copy example command' }).click();
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe('npx shadcn@4.21.1 add ' + command);
  }
  await demo.getByRole('combobox', { name: 'Example component' }).selectOption('popover');
  await expect(frame.getByRole('button', { name: 'View details' })).toBeVisible();
  await expect(demo.getByRole('link', { name: /View example/ })).toHaveAttribute('href', /popover\/\?implementation=web#example$/);
  await demo.getByRole('button', { name: 'Copy example command' }).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe('npx shadcn@4.21.1 add @primer-web/popover');
});

test('registry discovery resolves dependencies, filters by implementation and deep-links to source', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('./registry/');
  const explorer = page.locator('.explorer');
  const input = explorer.getByRole('searchbox');
  await input.fill('workspace');
  const workspace = explorer.locator('[data-item=workspace]');
  await workspace.locator('summary').press('Enter');
  await expect(workspace.getByText('@ui/primer/foundation.css', { exact: true })).toHaveCount(1);
  await expect(workspace.getByText(/^@radix-ui\/react-dialog@/)).toBeVisible();
  await explorer.getByRole('button', { name: 'Web Components' }).click();
  await expect(explorer.getByText('No matching items.')).toBeVisible();
  await explorer.getByRole('button', { name: 'Clear filter' }).click();
  await expect(input).toBeFocused();
  await explorer.getByRole('button', { name: 'Copy @primer-web configuration' }).click();
  const config = JSON.parse(await page.evaluate(() => navigator.clipboard.readText()));
  expect(config.registries['@primer-web']).toMatch(/\/r\/web\/\{name\}\.json$/);
  await input.fill('dialog');
  const dialog = explorer.locator('[data-registry=web] [data-item=dialog]');
  await dialog.locator('summary').click();
  await dialog.getByRole('button', { name: 'Copy @primer-web/dialog command' }).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe('npx shadcn@4.21.1 add @primer-web/dialog');
  const example = dialog.getByRole('link', { name: 'Try Dialog', exact: true });
  await expect(example).toHaveAttribute('href', /components\/dialog\/\?implementation=web$/);
  await example.click();
  await expect(page.getByRole('combobox', { name: 'Implementation' })).toHaveValue('web');
  await expect.poll(() => page.frames().some(frame => new URL(frame.url()).pathname.endsWith('/web-preview/'))).toBe(true);
  await page.getByRole('tab', { name: 'Usage' }).click();
  await expect(page.getByRole('button', { name: 'Copy HTML example' })).toBeVisible();
});

test('the registry and enterprise walkthroughs use the same local element', async ({ page }) => {
  await page.goto('./guides/registry/');
  const label = page.locator('acme-expense-status');
  await page.getByRole('combobox', { name: 'State' }).selectOption('rejected');
  await expect(label).toHaveText('Rejected');
  await expect(page.locator('[data-state]')).toHaveText('rejected');
  await page.goto('./guides/enterprise/');
  const role = page.getByRole('combobox', { name: 'View as' });
  await page.getByRole('button', { name: 'Approve', exact: true }).press('Enter');
  await expect(label).toHaveText('Approved');
  await role.selectOption('reader');
  await expect(page.getByRole('button', { name: 'Undo approval' })).toBeHidden();
  await expect(page.locator('[data-read-only]')).toBeVisible();
  await role.selectOption('reviewer');
  await page.getByRole('button', { name: 'Undo approval' }).click();
  await expect(label).toHaveText('Pending review');
});

test('the tradeoffs guide preserves a rejected edit through a theme change and supports retry', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto('./guides/web-component-tradeoffs/');
  const ownership = page.getByRole('table', { name: 'Web Component responsibilities' });
  expect(await ownership.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  await ownership.getByRole('link', { name: 'Forms' }).click();
  const preview = page.frameLocator('iframe[data-guide-preview][src$="save-view.html"]');
  const trigger = preview.getByRole('button', { name: 'Rename view' });
  const dialog = preview.getByRole('dialog', { name: 'Rename view' });
  const field = dialog.getByRole('textbox', { name: 'View name' });
  await trigger.press('Enter');
  await expect(field).toBeFocused();
  await expect(dialog).toHaveCSS('color-scheme', 'light');
  await field.fill('Travel');
  await dialog.getByRole('button', { name: 'Save name' }).click();
  await expect(field).toBeFocused();
  await expect(field).toHaveAttribute('aria-invalid', 'true');
  await expect(field).toHaveAccessibleDescription(/Travel already exists/);
  await expect(dialog.getByRole('alert')).toBeVisible();
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await expect(dialog).toHaveCSS('color-scheme', 'dark');
  await expect(field).toHaveValue('Travel');
  expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  await field.fill('Travel expenses');
  await expect(field).not.toHaveAttribute('aria-invalid', 'true');
  await field.press('Enter');
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAccessibleDescription('Travel expenses');
  await expect(preview.getByRole('status')).toHaveText('Saved as Travel expenses.');
  await trigger.click();
  await field.fill('Discard this');
  await field.press('Escape');
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(field).toHaveValue('Travel expenses');
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`documentation reflows with accessible controls in ${colorScheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    for (const path of ['', 'registry/', 'guides/', 'guides/registry/', 'guides/enterprise/', 'guides/design-principles/', 'guides/getting-started/', 'guides/web-component-tradeoffs/']) {
      await page.goto('./' + path);
      await expect(page.locator('html')).toHaveAttribute('data-primer-theme', colorScheme);
      await expect(page.locator('h1')).toHaveCount(1);
      if (path === 'registry/') await page.locator('[data-item=workspace] summary').click();
      for (const width of [320, 1280]) {
        await page.setViewportSize({ width, height: 780 });
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), {message: path + ' at ' + width}).toBe(true);
      }
      if (['', 'registry/', 'guides/', 'guides/registry/', 'guides/enterprise/', 'guides/web-component-tradeoffs/'].includes(path)) {
        const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
        expect(result.violations.map(v => [path, v.id, v.nodes.map(n => [n.target, n.failureSummary])])).toEqual([]);
      }
    }
  });
}
