import {expect, test, type Locator} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const command = (panel: Locator, name: string) => panel.getByRole('button', {name, exact: true});

test.beforeEach(async ({page}) => {
  await page.goto('./patterns/');
});

test('approval permissions and failed optimistic changes preserve confirmed state', async ({page}) => {
  const access = page.getByRole('combobox', {name: 'View as'});
  await command(page.locator('.expense-demo'), 'Approve').click();
  await access.selectOption('reader');
  await expect(page.locator('.expense-demo acme-expense-status')).toHaveText('Approved');
  await expect(page.locator('.expense-demo button')).toBeHidden();
  await access.selectOption('reviewer');
  await command(page.locator('.expense-demo'), 'Undo approval').click();

  const panel = page.locator('[data-pattern=optimistic-updates]');
  await command(panel, 'Pin receipt').press('Enter');
  await expect(panel.locator('[data-pin]')).toHaveText('Pinned');
  await expect(command(panel, 'Pin receipt')).toBeDisabled();
  await command(panel, 'Reject').press('Enter');
  await expect(panel.locator('[data-pin]')).toHaveText('Unpinned');
  await expect(command(panel, 'Retry change')).toBeFocused();
  await command(panel, 'Retry change').click();
  await command(panel, 'Confirm').click();
  await expect(command(panel, 'Unpin receipt')).toBeFocused();
  await expect(panel.getByRole('status')).toHaveText('Preference saved.');
});

test('a stale edit keeps the draft until the reviewer picks a version', async ({page}) => {
  const panel = page.locator('[data-pattern=concurrent-edits]');
  const input = panel.getByRole('spinbutton', {name: 'Draft amount (USD)'});
  await input.fill('72.95');
  await input.press('Enter');
  await expect(input).toHaveValue('72.95');
  await expect(panel.getByRole('status')).toContainText('$71.50');
  await input.press('Enter');
  await expect(panel.getByRole('status')).toContainText('$71.50');
  await input.fill('0');
  await command(panel, 'Save mine instead').click();
  await expect(input).toBeFocused();
  await expect(panel.getByRole('status')).toContainText('$71.50');
  await input.fill('72.95');
  await command(panel, 'Save mine instead').click();
  await expect(panel.getByRole('status')).toHaveText('Saved $72.95 at v9.');
  await expect(command(panel, 'Save amount')).toBeFocused();
  await command(panel, 'Reset edit').click();
  await expect(input).toHaveValue('69.50');
  await command(panel, 'Save amount').click();
  await command(panel, 'Use latest').click();
  await expect(input).toHaveValue('71.50');
  await expect(input).toBeFocused();
});

test('an empty query can be cleared and a failed query retried without losing the filter', async ({page}) => {
  const panel = page.locator('[data-pattern=loading-empty-and-error-states]');
  await command(panel, 'Start search').click();
  await expect(panel.getByRole('status')).toContainText('Loading');
  await command(panel, 'Request failed').click();
  await expect(command(panel, 'Retry search')).toBeFocused();
  await command(panel, 'Retry search').press('Enter');
  await expect(panel.locator('[data-query]')).toContainText('Station');
  await expect(panel.getByRole('status')).toContainText('1 expense');
  await command(panel, 'Start search').click();
  await command(panel, 'No matches').click();
  await command(panel, 'Clear filter').click();
  await expect(panel.locator('[data-query]')).toHaveText('All expenses');
  await expect(panel.getByRole('status')).toContainText('2 expenses');
});

test('pagination clamps the final page and resets when changing category', async ({page}) => {
  const panel = page.locator('[data-pattern=pagination]');
  await command(panel, 'Last').press('Enter');
  await expect(panel.getByRole('listitem')).toHaveCount(3);
  await expect(command(panel, 'Next')).toBeDisabled();
  await expect(command(panel, 'Previous')).toBeFocused();
  await panel.getByRole('combobox').selectOption('rail');
  await expect(panel.getByRole('status')).toHaveText('1–5 of 401 expenses');
  await expect(command(panel, 'First')).toBeDisabled();
  await command(panel, 'Next').press('Enter');
  await expect(panel.getByRole('status')).toHaveText('6–10 of 401 expenses');
  await expect(panel.getByRole('listitem').first()).toContainText('Central Station · 16');
});

test('a scoped accent falls back safely and a missing registry dependency blocks installation', async ({page}) => {
  const theme = page.locator('[data-pattern=tenant-themes]');
  const tenant = theme.getByRole('combobox');
  const fill = () => theme.getByRole('button').evaluate(el => getComputedStyle(el).backgroundColor);
  const original = await fill();
  await tenant.selectOption('green');
  await expect.poll(fill).not.toBe(original);
  await command(theme, 'Follow updates').press('Enter');
  await tenant.selectOption('unknown');
  await expect.poll(fill).toBe(original);
  await expect(theme.getByRole('status')).toContainText('Unknown accent');
  await expect(command(theme, 'Follow updates')).toBeVisible();

  const registry = page.locator('[data-pattern=organization-registries]');
  await command(registry, 'Remove labels').click();
  await expect(registry.getByRole('list')).toBeHidden();
  await expect(registry.getByRole('status')).toContainText('Install blocked');
  await command(registry, 'Restore labels').click();
  await expect(registry.getByRole('list')).toContainText('expense-labels.js');
});

test('both Web Component hosts restore focus to the opener', async ({page}) => {
  const host = page.getByRole('combobox', {name: 'Example host'});
  const frame = page.locator('[data-pattern=framework-independence] iframe');
  await frame.scrollIntoViewIfNeeded();
  for (const label of ['Plain HTML', 'React 19']) {
    await host.selectOption({label});
    const path = label === 'React 19' ? '/web-react/' : '/web-preview/';
    await expect.poll(() => page.frames().some(f => f.url().endsWith(path))).toBe(true);
    const trigger = frame.contentFrame().getByRole('button', {name: 'Rename view'});
    await expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    await trigger.press('Enter');
    const field = frame.contentFrame().getByRole('textbox', {name: 'View name'});
    await expect(field).toBeFocused();
    await field.press('Escape');
    await expect(trigger).toBeFocused();
  }
});

test('pattern examples fit a phone in both themes and expose labelled controls', async ({page}) => {
  await page.setViewportSize({width: 320, height: 700});
  for (const colorScheme of ['dark', 'light'] as const) {
    await page.emulateMedia({colorScheme, reducedMotion: 'reduce'});
    await expect(page.locator('[data-tenant]')).toHaveAttribute('data-primer-theme', colorScheme);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const {violations} = await new AxeBuilder({page}).include('[data-pattern]').exclude('iframe')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(violations.map(v => [v.id, v.nodes.map(n => n.failureSummary)])).toEqual([]);
  }
});
