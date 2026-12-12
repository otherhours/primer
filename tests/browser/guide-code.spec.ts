import { expect, test } from '@playwright/test';

for (const guide of ['registry', 'enterprise']) {
  test(`${guide} snippets fit a phone, copy the raw command and return focus on Escape`, async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.setViewportSize({ width: 320, height: 680 });
    await page.goto(`./guides/${guide}/`);
    const tools = page.locator('main .guide-tools');
    const first = tools.first();
    await expect(first.getByText('Shell')).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const blocks = page.locator('main .expressive-code pre');
    await expect(tools).toHaveCount(await blocks.count());
    expect(await blocks.evaluateAll(nodes => nodes.every(n => n.scrollWidth <= n.clientWidth + 1))).toBe(true);
    expect(await tools.evaluateAll(nodes => nodes.every(n => n.scrollWidth <= n.clientWidth + 1))).toBe(true);
    const expand = first.getByRole('button', { name: 'Expand' });
    await expand.focus();
    await expand.press('Enter');
    const dialog = page.getByRole('dialog', { name: 'Shell example' });
    await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused();
    await page.keyboard.press('Control+k');
    await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused();
    await expect(page.locator('.workspace-toggle')).toHaveAttribute('aria-expanded', 'false');
    const wrap = dialog.getByRole('button', { name: 'Wrap lines' });
    await expect(wrap).toHaveAttribute('aria-pressed', 'true');
    await wrap.click();
    await expect(wrap).toHaveAttribute('aria-pressed', 'false');
    await expect(dialog.locator('pre')).toHaveAttribute('tabindex', '0');
    await wrap.click();
    await dialog.getByRole('button', { name: 'Copy to clipboard' }).click();
    const command = guide === 'registry'
      ? 'npx shadcn@4.21.1 build\npython3 -m http.server 8000 --bind 127.0.0.1 --directory public'
      : 'npx shadcn@4.21.1 add @primer/button @primer/data-table --dry-run';
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(command);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(expand).toBeFocused();
    await expect(expand).toBeInViewport();
  });
}
