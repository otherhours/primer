import { expect, test } from '@playwright/test';
import { installCommand } from '../../catalog/src/lib/install.js';

test('Components gallery filters by stack and search, marks badge Spec only, and scopes @primer-web strictly to overlays', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./components/');

  const count = page.locator('.cmp-gallery-count');
  const chips = page.getByRole('group', { name: 'Filter by stack' });
  const search = page.getByRole('searchbox', { name: 'Filter components by name or purpose' });

  await expect(count).toHaveText('10 components');

  await chips.getByRole('button', { name: 'Spec only', exact: true }).click();
  await expect(count).toHaveText('1 component');
  await expect(page.locator('.cmp-card-link')).toHaveText(['Badge']);
  await expect(page.locator('.cmp-spec-flag')).toHaveText('Spec only');

  await chips.getByRole('button', { name: 'Web Components', exact: true }).click();
  await expect(count).toHaveText('3 components');
  await expect(page.locator('.cmp-card-link')).toHaveText(['Dialog', 'Popover', 'Dropdown menu']);

  await chips.getByRole('button', { name: 'Blocks', exact: true }).click();
  await expect(count).toHaveText('1 component');
  await expect(page.locator('.cmp-card-link')).toHaveText(['Workspace']);

  await chips.getByRole('button', { name: 'Native HTML', exact: true }).click();
  await expect(count).toHaveText('3 components');
  await expect(page.locator('.cmp-card-link')).toHaveText(['Button', 'Input', 'Select']);

  await chips.getByRole('button', { name: 'React', exact: true }).click();
  await expect(count).toHaveText('9 components');

  await chips.getByRole('button', { name: 'All', exact: true }).click();
  await search.fill('@primer-web');
  await expect(count).toHaveText('3 components');
  await expect(page.locator('.cmp-card-link')).toHaveText(['Dialog', 'Popover', 'Dropdown menu']);
});

test('Button page tests lab tabs/controls, live TSX edit, and focus-safe loading vs native disabled', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./components/button/');

  const lab = page.getByRole('region', { name: 'Button lab' });
  const previewTab = lab.getByRole('tab', { name: 'Preview' });
  await previewTab.focus();
  await page.keyboard.press('ArrowRight');
  await expect(lab.getByRole('tab', { name: 'Usage' })).toHaveAttribute('aria-selected', 'true');
  await lab.getByRole('tab', { name: 'Tokens' }).click();
  await expect(lab.locator('.pg-token-pill').first()).toBeVisible();
  await lab.getByRole('tab', { name: 'A11y' }).click();
  await expect(lab.getByText('Keyboard', { exact: true })).toBeVisible();
  await previewTab.click();

  await lab.getByLabel('Variant').selectOption('destructive');
  await lab.getByLabel('Size').selectOption('small');
  await lab.getByLabel('State').selectOption('loading');
  await expect(lab.locator('iframe')).toHaveAttribute('src', /variant=destructive.*size=small.*state=loading/);

  // Live TSX Playground edit.
  const live = page.getByRole('region', { name: 'Live Button TSX' });
  const editor = live.getByRole('textbox', { name: 'Live Button TSX TSX editor' });
  const starter = await editor.inputValue();
  await editor.fill(starter.replace('Save view', 'Submit claim'));
  await expect(live.locator('.pg-preview-pane').getByRole('button', { name: 'Submit claim' })).toBeVisible();

  // FocusProbe: native disabled skipped vs aria-disabled loading retains focus.
  const probe = page.getByRole('region', { name: 'Button focus probe' });
  await expect(probe.getByRole('button', { name: 'Disabled (skipped)' })).toBeDisabled();
  const saveBtn = probe.getByRole('button', { name: 'Save view' });
  await saveBtn.focus();
  await page.keyboard.press('Enter');
  await expect(saveBtn).toBeFocused();
  await expect(saveBtn).toHaveAttribute('aria-disabled', 'true');
  await expect(saveBtn).toHaveAttribute('aria-busy', 'true');
  await expect(probe.locator('[data-probe-out="stateLive"]')).toContainText('aria-disabled=true');
});

for (const spec of [
  { slug: 'dialog', title: 'Dialog', webPart: '<primer-dialog>' },
  { slug: 'popover', title: 'Popover', webPart: '<primer-popover>' },
  { slug: 'dropdown-menu', title: 'Dropdown menu', webPart: '<primer-dropdown-menu>' },
] as const) {
  test(`${spec.title} supports React ↔ Web switcher in lab and API tabs`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`./components/${spec.slug}/`);

    const lab = page.getByRole('region', { name: `${spec.title} lab` });
    await expect(lab.locator('.pg-install code')).toHaveText(installCommand(spec.slug, 'react', true));
    await lab.getByLabel('Implementation').selectOption('web');
    await expect(lab.locator('iframe')).toHaveAttribute('src', new RegExp(`web-preview/\\?component=${spec.slug}`));
    await expect(lab.locator('.pg-install code')).toHaveText(installCommand(spec.slug, 'web', true));

    const apiTabs = page.getByRole('tablist', { name: `${spec.title} API implementation` });
    await apiTabs.getByRole('tab', { name: /Web Component/ }).click();
    const activePanel = page.locator('.cmp-api [role="tabpanel"]:visible');
    await expect(activePanel.getByText(spec.webPart).first()).toBeVisible();
  });
}

test('Dialog, Popover, and Dropdown menu live focus demos trap, dismiss, and return focus', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });

  // Dialog
  await page.goto('./components/dialog/');
  const dProbe = page.getByRole('region', { name: 'Dialog focus trap probe' });
  const renameBtn = dProbe.getByRole('button', { name: 'Rename view' });
  await renameBtn.click();
  const dialog = dProbe.getByRole('dialog', { name: 'Rename view' });
  const nameInput = dialog.getByLabel('View name');
  await nameInput.fill('   ');
  await dialog.getByRole('button', { name: 'Save name' }).click();
  await expect(nameInput).toHaveAttribute('aria-invalid', 'true');
  await expect(nameInput).toBeFocused();
  await expect(dialog.getByText('Enter a view name before saving.')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(renameBtn).toBeFocused();

  // Popover
  await page.goto('./components/popover/');
  const pProbe = page.getByRole('region', { name: 'Popover focus probe' });
  const detailsBtn = pProbe.getByRole('button', { name: 'View details' });
  await detailsBtn.click();
  await expect(detailsBtn).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(detailsBtn).toHaveAttribute('aria-expanded', 'false');
  await expect(detailsBtn).toBeFocused();
  await detailsBtn.click();
  const exportBtn = pProbe.getByRole('button', { name: 'Export CSV' });
  await exportBtn.click();
  await expect(exportBtn).toBeFocused();

  // Dropdown menu
  await page.goto('./components/dropdown-menu/');
  const mProbe = page.getByRole('region', { name: 'Dropdown menu keyboard probe' });
  const actionsBtn = mProbe.getByRole('button', { name: 'Record actions' });
  await actionsBtn.focus();
  await page.keyboard.press('ArrowDown');
  const menu = mProbe.getByRole('menu');
  await expect(menu).toBeVisible();
  await expect(menu.getByRole('menuitem', { name: 'Share (unavailable)' })).toHaveAttribute('aria-disabled', 'true');
  await menu.getByRole('menuitem', { name: 'Archive' }).click();
  await expect(mProbe.getByRole('status')).toContainText('State: Archived (Pin disabled)');
  await expect(actionsBtn).toBeFocused();
});

test('Badge page has no shadcn install command, supports grayscale toggle, and has zero Tab stops on passive badges', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./components/badge/');

  await expect(page.locator('body')).not.toContainText('npx shadcn');

  const probe = page.getByRole('region', { name: 'Badge tone and grayscale probe' });
  const toggle = probe.getByRole('button', { name: /Simulate grayscale|Color restored/ });
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(probe.locator('.cmp-badge-row')).toHaveClass(/is-grayscale/);
  await expect(probe.getByText(/Grayscale active/)).toBeVisible();

  const tabbableBadges = await probe.locator('.cmp-badge').evaluateAll(nodes =>
    nodes.filter(node => node.tabIndex >= 0 || node.closest('a, button, input, select, textarea')).length,
  );
  expect(tabbableBadges).toBe(0);
});

test('Data table container width slider crosses 640px and empty filter clears cleanly', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./components/data-table/');

  const probe = page.getByRole('region', { name: 'Data table sort and responsive probe' });
  const readout = probe.locator('.cmp-width-readout');
  const viewport = probe.locator('.cmp-table-viewport');

  await expect(readout).toContainText('720px · Table (> 640px)');
  await probe.getByLabel('Container width').fill('580');
  await expect(readout).toContainText('580px · Restacked (≤ 640px)');
  await expect(viewport).toHaveCSS('width', '580px');

  await probe.getByRole('button', { name: '760px' }).click();
  await expect(readout).toContainText('760px · Table (> 640px)');
  await expect(viewport).toHaveCSS('width', '760px');

  await probe.getByRole('button', { name: 'Force empty' }).click();
  await expect(probe.getByText('No invoices match “zzz”.')).toBeVisible();
  await probe.getByRole('button', { name: 'Clear filter' }).click();
  await expect(probe.getByText('North Loop Studio')).toBeVisible();
  await expect(probe.getByLabel('Filter vendor or category')).toBeFocused();
});

test('Command palette inline combobox updates aria-activedescendant, skips disabled option, and shows empty message', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./components/command-palette/');

  const probe = page.getByRole('region', { name: 'Command palette combobox probe' });
  const combobox = probe.getByRole('combobox', { name: 'Find a command (focus stays here)' });

  await combobox.focus();
  const activeText = async () => {
    const id = await combobox.getAttribute('aria-activedescendant');
    return id ? probe.locator(`[id="${id}"]`).innerText() : '';
  };

  await expect.poll(activeText).toContain('Show all records');
  await combobox.press('ArrowDown');
  await expect.poll(activeText).toContain('Show starred');
  await combobox.press('ArrowDown');
  // Skips disabled "Show private" and lands on "Show archived".
  await expect.poll(activeText).toContain('Show archived');

  await combobox.fill('private');
  await expect(probe.getByRole('status')).toHaveText('No available commands');

  await combobox.fill('zzz');
  await expect(probe.getByRole('listbox')).toBeHidden();
  await expect(probe.getByRole('status')).toHaveText('No matching commands');

  await combobox.press('Escape');
  await expect(combobox).toHaveValue('');
});

test('Workspace lab iframe loads and offline Primer-Workspace.html download link returns HTTP 200', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./components/workspace/');

  const lab = page.getByRole('region', { name: 'Atlas Workspace lab' });
  await expect(lab.locator('iframe')).toHaveAttribute('src', /preview\/\?component=workspace/);
  await expect(lab.frameLocator('iframe').getByRole('main')).toBeVisible();

  const downloadLink = page.getByRole('link', { name: 'Download Primer-Workspace.html' });
  const href = await downloadLink.getAttribute('href');
  expect(href).toMatch(/examples\/Primer-Workspace\.html$/);
  const response = await page.request.get(new URL(href!, page.url()).href);
  expect(response.status()).toBe(200);
  expect(await response.text()).toContain('Primer · Records workspace');
});
