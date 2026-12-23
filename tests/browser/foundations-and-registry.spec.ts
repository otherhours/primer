import { expect, test } from '@playwright/test';
import { cliVersion } from '../../catalog/src/lib/install.js';

test('Color & accents switches accent and mode, renders numeric WCAG contrast ratios, and has no Starlight leftovers', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./foundations/color/');

  const specimen = page.locator('.fnd-specimen-shell');
  const modeGroup = page.getByRole('group', { name: 'Preview color mode' });
  const accentGroup = page.getByRole('group', { name: 'Primer accents' });

  await modeGroup.getByRole('button', { name: 'Light', exact: true }).click();
  await expect(specimen).toHaveAttribute('data-preview-theme', 'light');
  await accentGroup.getByRole('button', { name: 'Violet', exact: true }).click();
  await expect(specimen).toHaveAttribute('data-preview-accent', 'violet');

  await modeGroup.getByRole('button', { name: 'Dark', exact: true }).click();
  await expect(specimen).toHaveAttribute('data-preview-theme', 'dark');
  await accentGroup.getByRole('button', { name: 'Pitch', exact: true }).click();
  await expect(specimen).toHaveAttribute('data-preview-accent', 'pitch');

  const rows = page.locator('section[aria-labelledby="contrast-matrix-heading"] table tbody tr');
  const count = await rows.count();
  expect(count).toBeGreaterThan(0);

  for (let i = 0; i < count; i += 1) {
    const row = rows.nth(i);
    await expect(row.locator('td').nth(3)).toHaveText(/^\d+\.\d{2}:1$/);
    await expect(row.locator('td').nth(5)).toContainText('Pass');
  }

  // Switch contrast rule groups.
  await page.getByRole('group', { name: 'Contrast rule group' }).getByRole('button', { name: /^Desktop / }).click();
  await expect(rows.first().locator('td').nth(3)).toHaveText(/^\d+\.\d{2}:1$/);

  // Confirm zero Starlight leftovers in DOM or inline styles.
  const leftovers = await page.evaluate(() => ({
    slClasses: document.querySelectorAll('[class*="sl-"]').length,
    slTabs: document.querySelectorAll('starlight-tabs').length,
    slVars: /--sl-color-/.test(document.documentElement.outerHTML),
    pagefind: document.querySelectorAll('[data-pagefind-ui], pagefind-search').length,
  }));
  expect(leftovers).toEqual({ slClasses: 0, slTabs: 0, slVars: false, pagefind: 0 });
});

test('Typography studio switches family, size, and measure with live specimen updates', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./foundations/type/');

  const stage = page.locator('.fnd-type-stage');
  const copy = page.locator('.fnd-type-sample-copy');
  const heading = page.locator('.fnd-type-sample-heading');

  await page.getByRole('group', { name: 'Font family' }).getByRole('button', { name: 'Mono', exact: true }).click();
  await expect(stage).toHaveAttribute('style', /font-family:\s*var\(--primer-font-mono\)/);

  await page.locator('#type-size').selectOption('font.size.large-300');
  await expect(heading).toHaveAttribute('style', /--primer-font-size-large-300/);

  await page.locator('#type-measure').fill('52');
  await expect(page.getByText('Measure: 52ch')).toBeVisible();
  await expect(copy).toHaveAttribute('style', /max-width:\s*52ch/);
});

test('Space, radius & motion updates radius preview and honors reduced-motion simulation', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./foundations/space/');

  const radiusGroup = page.getByRole('group', { name: 'Radius tokens' });
  await radiusGroup.getByRole('button', { name: /radius\.full/ }).click();
  await expect(page.locator('.fnd-radius-mock')).toHaveAttribute('style', /--primer-radius-full/);
  await expect(page.locator('.fnd-radius-mock strong')).toHaveText('radius.full');

  const simCheckbox = page.getByLabel('Simulate reduced motion');
  await simCheckbox.check();
  await expect(page.getByText('0ms (reduced)').first()).toBeVisible();

  const puck = page.locator('.fnd-track-puck').first();
  await expect(puck).toHaveCSS('transition-property', 'none');
  await expect(puck).toHaveCSS('transition-duration', '0s');
});

test('Token reference filters scope, deep-links canonical and deprecated tokens, and follows replacedBy links', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./foundations/tokens/');

  const scope = page.locator('#tok-scope');
  await expect(scope).toHaveValue('current');

  await scope.selectOption('primitive');
  const primitiveCount = await page.locator('.fnd-tok-row').count();
  expect(primitiveCount).toBeGreaterThan(0);

  await scope.selectOption('semantic');
  const semanticCount = await page.locator('.fnd-tok-row').count();
  expect(semanticCount).toBeGreaterThan(0);

  await scope.selectOption('deprecated');
  await expect(page.locator('.fnd-tok-tag').first()).toBeVisible();

  // Deep-link canonical token.
  await page.goto('./foundations/tokens/?token=color.background.subdued');
  await expect(page.getByText('1 token')).toBeVisible();
  const subduedRow = page.locator('details.fnd-tok-row').first();
  await expect(subduedRow).toHaveAttribute('open', '');
  await expect(subduedRow).toContainText('color.background.subdued');

  // Deep-link deprecated alias with replacedBy link.
  await page.goto('./foundations/tokens/?token=color.canvas');
  await expect(scope).toHaveValue('deprecated');
  const aliasRow = page.locator('details.fnd-tok-row').first();
  await expect(aliasRow).toHaveAttribute('open', '');
  const migrateLink = aliasRow.getByRole('link', { name: 'color.background.subdued' });
  await expect(migrateLink).toBeVisible();
  await migrateLink.click();
  await expect(page).toHaveURL(/\?token=color\.background\.subdued/);
  await expect(page.locator('details.fnd-tok-row').first()).toContainText('color.background.subdued');
});

test('Registry explorer toggles React ↔ Web, filters @primer-web/dialog, syncs URL across reload, and shows components.json', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./registry/');

  const setup = page.locator('.reg-setup');
  await expect(setup).toContainText('"@primer"');
  await expect(setup).toContainText('r/{name}.json');

  const implGroup = page.getByRole('group', { name: 'Implementation' });
  await implGroup.getByRole('button', { name: 'Web Components', exact: true }).click();
  await expect(page).toHaveURL(/implementation=web/);
  await expect(setup).toContainText('"@primer-web"');

  const search = page.getByRole('searchbox', { name: 'Filter registry items' });
  await search.fill('@primer-web/dialog');
  await expect(page.getByText('1 item')).toBeVisible();
  await expect(page).toHaveURL(/q=%40primer-web%2Fdialog/);

  // Reload preserves URL-synced state.
  await page.reload();
  await expect(implGroup.getByRole('button', { name: 'Web Components', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(search).toHaveValue('@primer-web/dialog');
  await expect(page.getByText('1 item')).toBeVisible();

  await page.locator('details.reg-item summary').first().click();
  await expect(page.locator('details.reg-item').first()).toContainText(
    `npx shadcn@${cliVersion} add @primer-web/dialog`,
  );
});
