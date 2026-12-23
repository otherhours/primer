import { expect, test, type Page } from '@playwright/test';

async function preview(page: Page, component: string, options: Record<string, string> = {}) {
  const params = new URLSearchParams({ component, theme: 'light', ...options });
  await page.goto(`./preview/?${params}`);
  await expect(page.getByRole('main')).toBeVisible();
}

test('native button supports both activation keys and keeps its target at small size', async ({ page }) => {
  for (const key of ['Space', 'Enter']) {
    await preview(page, 'button', { variant: 'outline', size: 'small' });
    const button = page.getByRole('button', { name: 'Save view' });
    await page.keyboard.press('Tab');
    await expect(button).toBeFocused();
    await expect(button).toHaveCSS('outline-style', 'solid');
    await expect(button).toHaveAttribute('type', 'button');
    const metrics = await button.evaluate(node => {
      const style = getComputedStyle(node);
      return {
        size: style.fontSize,
        expectedSize: style.getPropertyValue('--primer-control-font-size-small').trim(),
        height: node.getBoundingClientRect().height,
        target: parseFloat(style.getPropertyValue('--primer-control-min-height')),
      };
    });
    expect(metrics.size).toBe(metrics.expectedSize);
    expect(metrics.height).toBeGreaterThanOrEqual(metrics.target);
    await page.keyboard.press(key);
    await expect(page.getByRole('status')).toHaveText('View saved');
  }
});

test('pending actions retain focus but cancel activation, disabled actions are skipped', async ({ page }) => {
  await preview(page, 'button', { state: 'loading' });
  const action = page.getByRole('button', { name: 'Save view' });
  await page.keyboard.press('Tab');
  await expect(action).toBeFocused();
  await expect(action).toHaveAttribute('aria-busy', 'true');
  await expect(action).toHaveAttribute('aria-disabled', 'true');
  const allowed = await action.evaluate(node =>
    node.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })));
  expect(allowed).toBe(false);
  await expect(action).toBeFocused();

  await preview(page, 'button', { state: 'disabled' });
  await expect(action).toBeDisabled();
  await page.keyboard.press('Tab');
  await expect(action).not.toBeFocused();
});

test('text input associates validation feedback and respects native availability', async ({ page }) => {
  await preview(page, 'input');
  const field = page.getByRole('textbox', { name: /View name/ });
  await field.fill('');
  await expect(field).toHaveAttribute('aria-invalid', 'true');
  await expect(field).toHaveAccessibleDescription('Enter a name to save your view.');
  await field.fill('Expenses');
  await expect(field).toHaveAttribute('aria-invalid', 'false');
  await expect(field).toHaveAccessibleDescription('Shown in the sidebar.');

  await preview(page, 'input', { state: 'read-only' });
  await page.keyboard.press('Tab');
  await expect(field).toBeFocused();
  await expect(field).not.toBeEditable();
  await preview(page, 'input', { state: 'disabled' });
  await expect(field).toBeDisabled();
});

test('single select exposes its label, options and native value', async ({ page }) => {
  await preview(page, 'select');
  const range = page.getByRole('combobox', { name: 'Date range' });
  await page.keyboard.press('Tab');
  await expect(range).toBeFocused();
  await expect(range).toHaveValue('month');
  await range.selectOption({ label: 'Past year' });
  await expect(range).toHaveValue('year');
  await preview(page, 'select', { state: 'disabled' });
  await expect(range).toBeDisabled();
});

test('modal traps focus, cancels edits on Escape and returns to the trigger after save', async ({ page }) => {
  await preview(page, 'dialog', { theme: 'dark' });
  const trigger = page.getByRole('button', { name: 'Rename view' });
  const dialog = page.getByRole('dialog', { name: 'Rename view' });
  const name = dialog.getByRole('textbox', { name: 'View name' });
  await trigger.press('Enter');
  await expect(dialog).toHaveAccessibleDescription('Choose a name for the sidebar.');
  await expect(name).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(name).toBeFocused();
  await name.fill('Unsaved');
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(name).toHaveValue('Project expenses');
  await name.fill('Invoices');
  await name.press('Enter');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(page.getByText('Invoices', { exact: true })).toBeVisible();
});

test('popover returns keyboard focus and dismisses on an outside click', async ({ page }) => {
  await preview(page, 'popover');
  const trigger = page.getByRole('button', { name: 'View details' });
  const panel = page.getByRole('dialog', { name: 'View details' });
  await trigger.press('Space');
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await expect(panel.getByRole('button', { name: 'Done' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(panel).toBeVisible();
  // Radix DismissableLayer registers its outside pointerdown listener in setTimeout(..., 0).
  await page.evaluate(() => new Promise(resolve => setTimeout(resolve, 0)));
  await page.mouse.click(1, 1);
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
});

test('menu activates once, skips disabled items and restores focus', async ({ page }) => {
  await preview(page, 'dropdown-menu');
  const trigger = page.getByRole('button', { name: 'Record actions' });
  const pin = page.getByRole('menuitem', { name: 'Pin', exact: true });
  await trigger.press('ArrowDown');
  await expect(pin).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('menuitem', { name: 'Archive' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('Archived');
  await expect(trigger).toBeFocused();
  await trigger.press('Enter');
  await expect(pin).toBeDisabled();
  await expect(page.getByRole('menuitem', { name: 'Restore' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
});

test('palette keeps focus on the query, filters by keyword and exposes the active option', async ({ page }) => {
  await preview(page, 'command-palette', { theme: 'dark' });
  const trigger = page.getByRole('button', { name: 'Commands' });
  const search = page.getByRole('combobox', { name: 'Find a command' });
  const selected = page.getByRole('option', { selected: true });
  await trigger.press('Enter');
  await expect(search).toBeFocused();
  await search.fill('zzz');
  await expect(page.getByText('No matching commands')).toBeVisible();
  await expect(search).not.toHaveAttribute('aria-activedescendant');
  await search.press('Enter');
  await expect(search).toBeFocused();
  await search.fill('private');
  await expect(page.getByRole('option', { name: 'Show Private' })).toHaveAttribute('aria-disabled', 'true');
  await expect(page.getByText('No available commands')).toBeVisible();
  await search.press('Enter');
  await expect(search).toBeFocused();
  await search.fill('VIEW');
  await expect(selected).toHaveText('Show All records');
  await search.press('ArrowDown');
  await expect(selected).toHaveText('Show Starred');
  await expect(search).toHaveAttribute('aria-activedescendant', (await selected.getAttribute('id'))!);
  await expect(search).toBeFocused();
  await search.press('Enter');
  await expect(trigger).toBeFocused();
  await expect(page.getByRole('status')).toContainText('Starred');
  await trigger.click();
  await expect(search).toHaveValue('');
  await search.press('ArrowUp');
  await expect(selected).toHaveText('Show Archived');
  await search.press('Escape');
  await expect(trigger).toBeFocused();
  await expect(page.getByRole('status')).toContainText('Starred');
});

test('a mixed app can theme a popover locally without resetting the document', async ({page}) => {
  await preview(page, 'popover');
  await page.evaluate(() => {
    document.documentElement.removeAttribute('data-primer-theme');
    document.body.classList.remove('primer');
    const host = document.querySelector('main')!;
    host.classList.add('primer');
    host.dataset.primerTheme = 'dark';
  });
  const trigger = page.getByRole('button', {name: 'View details'});
  await trigger.click();
  const panel = page.getByRole('main').getByRole('dialog');
  await expect(panel).toHaveCSS('color-scheme', 'dark');
  await expect(page.locator('body')).toHaveCSS('color-scheme', 'normal');
  await page.getByRole('main').evaluate(host => {host.dataset.primerTheme = 'light'});
  await expect(panel).toHaveCSS('color-scheme', 'light');
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
});
