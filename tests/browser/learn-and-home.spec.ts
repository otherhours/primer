import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { installCommand } from '../../catalog/src/lib/install.js';

const contract = JSON.parse(readFileSync('dist/contract.json', 'utf8')) as {
  accents: string[];
  defaultAccent: string;
};

test('Home playground switches Dialog, Popover, and Dropdown menu across React and Web Components above the fold', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('./');

  const heroHeading = page.getByRole('heading', { level: 1, name: 'Design tokens and controls you own.' });
  const startLink = page.getByRole('link', { name: 'Start learning' });
  const bench = page.getByRole('region', { name: 'Interactive Primer preview' });
  const renameTrigger = bench.getByRole('button', { name: 'Rename view' });

  for (const locator of [heroHeading, startLink, bench, renameTrigger]) {
    await expect(locator).toBeVisible();
    const box = await locator.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.y).toBeGreaterThanOrEqual(0);
    expect(box!.y + box!.height).toBeLessThanOrEqual(800);
  }

  const specimenGroup = bench.getByRole('group', { name: 'Component specimen' });
  const stackGroup = bench.getByRole('group', { name: 'Implementation stack' });
  const installCode = bench.locator('.hp-install code');

  const cases: Array<{ id: string; label: string; trigger: string }> = [
    { id: 'dialog', label: 'Dialog', trigger: 'Rename view' },
    { id: 'popover', label: 'Popover', trigger: 'View details' },
    { id: 'dropdown-menu', label: 'Dropdown menu', trigger: 'Actions' },
  ];

  for (const entry of cases) {
    await specimenGroup.getByRole('button', { name: entry.label, exact: true }).click();
    for (const [stack, btnLabel] of [
      ['react', 'React'],
      ['web', 'Web Components'],
    ] as const) {
      await stackGroup.getByRole('button', { name: btnLabel, exact: true }).click();
      await expect(installCode).toHaveText(installCommand(entry.id, stack, true));
      await expect(bench.getByRole('button', { name: entry.trigger })).toBeVisible();
    }
  }
});

test('Quick start switches stacks and edits live TSX Playground with inline error, reset, and Escape exit', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./learn/quick-start/');

  const pathGroup = page.getByRole('group', { name: 'Integration path' });
  const picker = page.getByRole('region', { name: 'Quick start stack picker' });
  await pathGroup.getByRole('button', { name: 'Plain CSS', exact: true }).click();
  await expect(page.getByText('dist/tokens.css').first()).toBeVisible();
  await expect(picker.getByRole('link', { name: 'Design kit (.zip)' })).toBeVisible();

  await pathGroup.getByRole('button', { name: 'Web Components', exact: true }).click();
  await expect(page.getByText(installCommand('dialog', 'web'))).toBeVisible();
  await expect(page.getByRole('link', { name: 'primer-web.zip' })).toBeVisible();

  await pathGroup.getByRole('button', { name: 'React 19', exact: true }).click();
  await expect(page.getByText(installCommand('button', 'react')).first()).toBeVisible();

  // Live TSX Playground.
  const pg = page.getByRole('region', { name: 'Live Button editor' });
  const editor = pg.getByRole('textbox', { name: 'Live Button editor TSX editor' });
  const preview = pg.locator('.pg-preview-pane');
  const resetBtn = pg.getByRole('button', { name: 'Reset', exact: true });

  await expect(preview.getByRole('button', { name: 'Save draft' })).toBeVisible();

  const starter = await editor.inputValue();
  await editor.fill(starter.replace('Save draft', 'Publish report'));
  const updatedBtn = preview.getByRole('button', { name: 'Publish report' });
  await expect(updatedBtn).toBeVisible();
  await updatedBtn.click();
  await expect(preview.getByRole('button', { name: 'Saved draft' })).toBeVisible();

  // Broken JSX displays inline error.
  await editor.fill('export default function Broken() { return <Button>Oops; }');
  await expect(pg.getByRole('alert')).toBeVisible();

  // Reset recovers starter code and clears error.
  await resetBtn.click();
  await expect(pg.getByRole('alert')).toBeHidden();
  await expect(preview.getByRole('button', { name: 'Save draft' })).toBeVisible();

  // Escape exits editor textarea focus to the Reset button.
  await editor.focus();
  await expect(editor).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(resetBtn).toBeFocused();
});

test('Thinking in Primer switches ownership modes and traces component part → semantic role → hex', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./learn/thinking-in-primer/');

  const lab = page.getByRole('region', { name: 'Token chain and ownership explorer' });
  const ownership = lab.getByRole('group', { name: 'Ownership model' });

  await ownership.getByRole('button', { name: 'Composition', exact: true }).click();
  await expect(lab.getByText('Composition recipe')).toBeVisible();
  await expect(lab.getByText(/Atlas workspace sidebar/i)).toBeVisible();

  await ownership.getByRole('button', { name: 'Extension', exact: true }).click();
  await expect(lab.getByText('Extension recipe')).toBeVisible();
  await expect(lab.getByText(/tokens\/\*\.yaml/i)).toBeVisible();

  const parts = lab.getByRole('group', { name: 'Component parts' });
  await parts.getByRole('button', { name: 'Focus ring' }).click();
  await expect(lab.getByText('--primer-color-focus')).toBeVisible();
  await expect(lab.getByText('color.focus', { exact: true })).toBeVisible();
  await expect(lab.getByText(/Light #[0-9a-f]{6}/i)).toBeVisible();
  await expect(lab.getByText(/Dark #[0-9a-f]{6}/i)).toBeVisible();

  await parts.getByRole('button', { name: 'Error border' }).click();
  await expect(lab.getByText('--primer-color-critical-base')).toBeVisible();
  await expect(lab.getByText('color.critical.base', { exact: true })).toBeVisible();
});

test('Surfaces and layout studio flips Light/Dark geometry and width presets', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./learn/surfaces-and-layout/');

  const studio = page.getByRole('region', { name: 'Surfaces and layout studio' });
  const frame = studio.locator('.ss-frame');

  await expect(frame).toHaveAttribute('data-primer-theme', 'light');
  await expect(studio.getByText('20px')).toBeVisible();
  await expect(studio.getByText('12px', { exact: true })).toBeVisible();

  await studio.getByRole('button', { name: /Studio theme: light/i }).click();
  await expect(frame).toHaveAttribute('data-primer-theme', 'dark');
  await expect(studio.getByText('10px', { exact: true })).toBeVisible();
  await expect(studio.getByText('6px', { exact: true })).toBeVisible();

  const layoutGroup = studio.getByRole('group', { name: 'Layout mode' });
  await layoutGroup.getByRole('button', { name: 'Reading', exact: true }).click();
  await expect(studio.getByRole('heading', { name: 'Expense policy' })).toBeVisible();

  const widths = studio.getByRole('group', { name: 'Viewport width preset' });
  await widths.getByRole('button', { name: '860px Drawer', exact: true }).click();
  await expect(frame).toHaveAttribute('data-width', '860');
  await expect(studio.getByText('Drawer nav active')).toBeVisible();

  const menuBtn = studio.getByRole('button', { name: 'Menu', exact: true });
  await menuBtn.click();
  await expect(studio.getByRole('dialog', { name: 'Navigation drawer' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(studio.getByRole('dialog', { name: 'Navigation drawer' })).toBeHidden();
  await expect(menuBtn).toBeFocused();

  await widths.getByRole('button', { name: '390px Phone', exact: true }).click();
  await expect(frame).toHaveAttribute('data-width', '390');
  await expect(studio.locator('.ss-shell')).toHaveClass(/is-phone/);

  await layoutGroup.getByRole('button', { name: 'Open canvas', exact: true }).click();
  await expect(studio.getByText('0px (flat)')).toBeVisible();
  await expect(studio.getByText('0px (hairline)')).toBeVisible();
});

test('Keyboard and focus arena updates FocusProbe readouts live on Tab, Enter, and Escape', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./learn/keyboard-and-focus/');

  const probe = page.getByRole('region', { name: 'Toolbar and overlay focus probe' });
  const focusedOut = probe.locator('[data-probe-out="focused"]');
  const roleNameOut = probe.locator('[data-probe-out="roleName"]');
  const lastKeyOut = probe.locator('[data-probe-out="lastKey"]');
  const stateLiveOut = probe.locator('[data-probe-out="stateLive"]');

  const saveDraft = probe.getByRole('button', { name: 'Save draft' });
  await saveDraft.focus();
  await expect(focusedOut).toContainText('button');
  await expect(focusedOut).toContainText('Save draft');
  await expect(roleNameOut).toContainText('button · "Save draft"');

  await page.keyboard.press('Tab');
  const publish = probe.getByRole('button', { name: 'Publish' });
  await expect(publish).toBeFocused();
  await expect(lastKeyOut).toHaveText('Tab');

  await page.keyboard.press('Enter');
  await expect(lastKeyOut).toHaveText('Enter');
  await expect(publish).toBeFocused();
  await expect(stateLiveOut).toContainText('aria-disabled=true');
  await expect(stateLiveOut).toContainText('live:');

  // Open modal dialog and press Escape; verify Last key and focus return.
  const trigger = probe.getByRole('button', { name: 'Confirm reset' });
  await trigger.click();
  await expect(page.getByRole('dialog', { name: 'Reset expense filters?' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Reset expense filters?' })).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(lastKeyOut).toHaveText('Escape');
});

test('App patterns exercises all 8 interactive expense scenarios', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./learn/patterns/');

  // 1. Optimistic updates rollback
  const s1 = page.getByRole('region', { name: 'Optimistic updates scenario' });
  await s1.getByRole('button', { name: 'Pin receipt' }).click();
  await expect(s1.getByText('Pinned', { exact: true })).toBeVisible();
  await s1.getByRole('button', { name: 'Reject' }).click();
  await expect(s1.getByText('Unpinned', { exact: true })).toBeVisible();
  await expect(s1.getByText('Save rejected. Previous preference restored.')).toBeVisible();
  await expect(s1.getByRole('button', { name: 'Retry change' })).toBeFocused();

  // 2. Concurrent edits conflict + Enter guard
  const s2 = page.getByRole('region', { name: 'Concurrent edits scenario' });
  const amountInput = s2.getByLabel('Draft amount (USD)');
  await s2.getByRole('button', { name: 'Save amount' }).click();
  await expect(s2.getByText('Latest version · v8')).toBeVisible();
  await expect(amountInput).toBeFocused();
  await amountInput.press('Enter');
  await expect(s2.getByText('Latest version · v8')).toBeVisible();
  await s2.getByRole('button', { name: 'Save mine instead' }).click();
  await expect(s2.getByText('Saved $69.50 at v9.')).toBeVisible();

  // 3. Loading, empty, and error recovery
  const s3 = page.getByRole('region', { name: 'Loading, empty, and error states scenario' });
  await s3.getByRole('button', { name: 'Start search' }).click();
  await s3.getByRole('button', { name: 'No matches' }).click();
  await expect(s3.getByText('No expenses match “Station”.')).toBeVisible();
  await s3.getByRole('button', { name: 'Clear filter' }).click();
  await expect(s3.getByText('All expenses')).toBeVisible();
  await s3.getByRole('button', { name: 'Start search' }).click();
  await s3.getByRole('button', { name: 'Request failed' }).click();
  await expect(s3.getByRole('button', { name: 'Retry search' })).toBeVisible();
  await s3.getByRole('button', { name: 'Retry search' }).click();
  await expect(s3.getByText('1 expense · Central Station')).toBeVisible();

  // 4. Pagination focus safety
  const s4 = page.getByRole('region', { name: 'Pagination scenario' });
  await s4.getByLabel('Expense category').selectOption('0');
  await expect(s4.getByText('1–5 of 401 expenses')).toBeVisible();
  await expect(s4.getByRole('button', { name: 'Previous' })).toBeDisabled();
  await s4.getByRole('button', { name: 'Last' }).click();
  await expect(s4.getByText('401–401 of 401 expenses')).toBeVisible();
  await expect(s4.getByRole('button', { name: 'Next' })).toBeDisabled();
  await expect(s4.getByRole('button', { name: 'Previous' })).toBeFocused();
  await s4.getByRole('button', { name: 'First' }).click();
  await expect(s4.getByText('1–5 of 401 expenses')).toBeVisible();
  await expect(s4.getByRole('button', { name: 'Next' })).toBeFocused();

  // 5. Tenant themes covering all 8 accents + unknown fallback
  const s5 = page.getByRole('region', { name: 'Tenant themes scenario' });
  const tenantSelect = s5.getByRole('combobox');
  const tenantPreview = s5.locator('.pat-subpanel');
  for (const accent of contract.accents) {
    await tenantSelect.selectOption(accent);
    if (accent === contract.defaultAccent) {
      await expect(tenantPreview).not.toHaveAttribute('data-primer-accent');
      await expect(s5.locator('output')).toContainText(`Default ${contract.defaultAccent}`);
    } else {
      await expect(tenantPreview).toHaveAttribute('data-primer-accent', accent);
      await expect(s5.locator('output')).toHaveText(`data-primer-accent="${accent}"`);
    }
  }
  await tenantSelect.selectOption('unknown');
  await expect(tenantPreview).not.toHaveAttribute('data-primer-accent');
  await expect(s5.locator('output')).toContainText('Safely falls back to Primer default orange.');

  // 6. Org registry missing dependency block
  const s6 = page.getByRole('region', { name: 'Organization registries scenario' });
  await expect(s6.getByText(/Ready to install/)).toBeVisible();
  await s6.getByRole('button', { name: 'Remove labels' }).click();
  await expect(s6.getByText(/Install blocked/)).toBeVisible();
  await s6.getByRole('button', { name: 'Restore labels' }).click();
  await expect(s6.getByText(/Ready to install/)).toBeVisible();

  // 7. Framework independence iframe switch
  const s7 = page.getByRole('region', { name: 'Framework independence scenario' });
  const hostSelect = s7.getByLabel('Example host');
  await expect(s7.locator('iframe[title="Saved views in plain HTML"]')).toHaveAttribute('src', /web-preview\/(\?theme=(light|dark|system))?$/);
  await expect(s7.frameLocator('iframe').getByRole('button').first()).toBeVisible();
  await hostSelect.selectOption('web-react/');
  await expect(s7.locator('iframe[title="Saved views in React 19"]')).toHaveAttribute('src', /web-react\/(\?theme=(light|dark|system))?$/);
  await expect(s7.frameLocator('iframe').getByRole('button').first()).toBeVisible();

  // 8. Expense status & role access
  const s8 = page.getByRole('region', { name: 'Expense status and role access scenario' });
  const statusEl = s8.locator('acme-expense-status');
  await expect(statusEl).toHaveText('Pending review');
  await s8.getByLabel('View as').selectOption('reader');
  await expect(s8.getByText('Read only', { exact: true })).toBeVisible();
  await expect(s8.getByRole('button', { name: 'Approve' })).toBeHidden();
  await s8.getByLabel('View as').selectOption('reviewer');
  await s8.getByRole('button', { name: 'Approve' }).click();
  await expect(statusEl).toHaveText('Approved');
  await expect(s8.locator('output')).toContainText('state="approved"');
});

test('Owning your registry toggles missing dependency and frozen release pin', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./learn/owning-your-registry/');

  const sim = page.getByRole('region', { name: 'Organization registry manifest simulator' });
  await expect(sim.getByText(/Install graph valid/)).toBeVisible();
  await expect(sim.locator('.rs-pane').nth(1)).toContainText('/releases/1.4.0/r/{name}.json');

  await sim.getByRole('button', { name: /Remove @acme\/expense-labels/ }).click();
  await expect(sim.getByText(/Install blocked/)).toBeVisible();

  await sim.getByRole('button', { name: 'Development snapshot' }).click();
  await expect(sim.locator('.rs-pane').nth(1)).not.toContainText('/releases/1.4.0/');

  await sim.getByRole('button', { name: 'Frozen release (1.4.0)' }).click();
  await sim.getByRole('button', { name: /Restore @acme\/expense-labels/ }).click();
  await expect(sim.getByText(/Install graph valid.*pinned to 1\.4\.0/)).toBeVisible();
});

test('TryIt completion persists to localStorage, shows on Learn hub, and clears on Reset progress', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./learn/quick-start/');

  const markBtn = page.locator('.try-it .try-it-check');
  await expect(markBtn).toHaveAttribute('aria-pressed', 'false');
  await markBtn.click();
  await expect(markBtn).toHaveAttribute('aria-pressed', 'true');
  await expect(markBtn).toHaveText('Done');

  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('primer:learn-progress') ?? '{}'))).toMatchObject({
    'qs-edit-button': true,
  });

  await page.goto('./learn/');
  await expect(page.getByText(/1 of 9 hands-on checks completed/)).toBeVisible();
  await page.reload();
  await expect(page.getByText(/1 of 9 hands-on checks completed/)).toBeVisible();

  const resetBtn = page.getByRole('button', { name: 'Reset progress' });
  await resetBtn.click();
  await expect(page.getByText(/0 of 9 hands-on checks completed/)).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('primer:learn-progress'))).toBeNull();

  const undoBtn = page.getByRole('button', { name: 'Undo reset' });
  await expect(undoBtn).toBeVisible();
  await undoBtn.click();
  await expect(page.getByText(/1 of 9 hands-on checks completed/)).toBeVisible();

  await page.getByRole('button', { name: 'Reset progress' }).click();
  await page.reload();
  await expect(page.getByText(/0 of 9 hands-on checks completed/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Reset progress' })).toBeDisabled();
  expect(await page.evaluate(() => localStorage.getItem('primer:learn-progress'))).toBeNull();
});
