import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

const contract = JSON.parse(readFileSync('dist/contract.json', 'utf8')) as {
  accents: string[];
  defaultAccent: string;
};

const ALL_ROUTES = [
  './',
  './learn/',
  './learn/quick-start/',
  './learn/thinking-in-primer/',
  './learn/surfaces-and-layout/',
  './learn/keyboard-and-focus/',
  './learn/patterns/',
  './learn/owning-your-registry/',
  './foundations/color/',
  './foundations/type/',
  './foundations/space/',
  './foundations/tokens/',
  './components/',
  './components/button/',
  './components/input/',
  './components/select/',
  './components/dialog/',
  './components/popover/',
  './components/dropdown-menu/',
  './components/command-palette/',
  './components/data-table/',
  './components/badge/',
  './components/workspace/',
  './registry/',
  './404.html',
] as const;

function trackErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(`pageerror: ${error.message}`));
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
  });
  return errors;
}

async function assertNoOverflow(page: Page, label: string) {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(
    metrics.scrollWidth,
    `Horizontal overflow on ${label}: scrollWidth=${metrics.scrollWidth} > innerWidth=${metrics.innerWidth}`,
  ).toBeLessThanOrEqual(metrics.innerWidth);
}

test('all 25 routes load with HTTP 200, zero runtime errors, and zero horizontal overflow at desktop and mobile', async ({
  page,
}) => {
  test.setTimeout(120_000);
  const errors = trackErrors(page);

  await page.setViewportSize({ width: 1440, height: 900 });
  for (const route of ALL_ROUTES) {
    const response = await page.goto(route, { waitUntil: 'load' });
    expect(response?.status(), `Unexpected HTTP status for ${route}`).toBe(200);
    await page.evaluate(() => document.fonts.ready);
    await assertNoOverflow(page, `${route} @ 1440x900`);
  }

  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ALL_ROUTES) {
    const response = await page.goto(route, { waitUntil: 'load' });
    expect(response?.status(), `Unexpected HTTP status for ${route} (mobile)`).toBe(200);
    await page.evaluate(() => document.fonts.ready);
    await assertNoOverflow(page, `${route} @ 390x844`);
  }

  expect(errors, `Runtime errors detected:\n${errors.join('\n')}`).toEqual([]);
});

test('primary navigation, sidebar current-page marking, and mobile drawer focus return work', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./components/button/');

  const primaryNav = page.getByRole('navigation', { name: 'Primary' });
  for (const label of ['Learn', 'Foundations', 'Components', 'Registry']) {
    await expect(primaryNav.getByRole('link', { name: label, exact: true })).toBeVisible();
  }
  await expect(primaryNav.getByRole('link', { name: 'Components', exact: true })).toHaveAttribute('aria-current', 'page');

  const sidebar = page.locator('#site-sidebar');
  await expect(sidebar.getByRole('link', { name: 'Button', exact: true })).toHaveAttribute('aria-current', 'page');

  // Switch to phone width and verify drawer open, focus move, Escape close, and focus return.
  await page.setViewportSize({ width: 390, height: 844 });
  const openBtn = page.getByRole('button', { name: 'Open navigation' });
  await expect(openBtn).toBeVisible();
  await expect(openBtn).toHaveAttribute('aria-expanded', 'false');
  await expect(sidebar).toBeHidden();

  await openBtn.click();
  await expect(openBtn).toHaveAttribute('aria-expanded', 'true');
  await expect(sidebar).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => Boolean(document.activeElement?.closest('#site-sidebar'))))
    .toBe(true);

  await page.keyboard.press('Escape');
  await expect(openBtn).toHaveAttribute('aria-expanded', 'false');
  await expect(sidebar).toBeHidden();
  await expect(openBtn).toBeFocused();
});

test('CommandPalette ⌘K search fetches search-index.json, queries pages/tokens/registry, and navigates with arrows', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const indexPromise = page.waitForResponse(
    res => res.url().endsWith('/search-index.json') && res.status() === 200,
  );
  await page.goto('./');
  await page.locator('astro-island[component-export="HeaderControls"]:not([ssr])').waitFor({ state: 'attached' });

  await page.keyboard.press('ControlOrMeta+k');
  await indexPromise;

  const dialog = page.getByRole('dialog', { name: 'Search Primer' });
  await expect(dialog).toBeVisible();
  const input = dialog.getByRole('searchbox', { name: 'Search query' });
  await expect(input).toBeFocused();

  const optionByTitle = (title: string, kind: 'page' | 'token' | 'registry') =>
    dialog
      .getByRole('listbox', { name: 'Search results' })
      .getByRole('option')
      .filter({ has: page.locator('.site-search-option-title', { hasText: new RegExp(`^${title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) }) })
      .filter({ has: page.locator('.site-search-kind', { hasText: new RegExp(`^${kind}$`) }) });

  await input.fill('dialog');
  await expect(optionByTitle('Dialog', 'page')).toBeVisible();
  await expect(optionByTitle('@primer/dialog', 'registry')).toBeVisible();

  await input.fill('color.accent.fill');
  await expect(optionByTitle('color.accent.fill', 'token')).toBeVisible();

  await input.fill('@primer-web/popover');
  await expect(optionByTitle('@primer-web/popover', 'registry')).toBeVisible();

  // ArrowDown selection updates aria-activedescendant and Enter navigates to the active option.
  await input.fill('dialog');
  const listbox = dialog.getByRole('listbox', { name: 'Search results' });
  const options = listbox.getByRole('option');
  await expect
    .poll(() => options.count())
    .toBeGreaterThanOrEqual(2);

  const firstId = await input.getAttribute('aria-activedescendant');
  expect(firstId).toBeTruthy();

  await input.press('ArrowDown');
  const secondId = await input.getAttribute('aria-activedescendant');
  expect(secondId).toBeTruthy();
  expect(secondId).not.toBe(firstId);

  const activeOption = dialog.locator(`[id="${secondId}"]`);
  await expect(activeOption).toHaveAttribute('aria-selected', 'true');
  const targetHref = await activeOption.getAttribute('href');
  expect(targetHref).toBeTruthy();
  const expectedPath = new URL(targetHref!, page.url()).href;

  await input.press('Enter');
  await expect(page).toHaveURL(expectedPath);
  await expect(dialog).toBeHidden();
});

test('theme cycle persists across reload and accent popover switches all 8 contract accents', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./');

  const html = page.locator('html');
  const themeBtn = page.getByRole('button', { name: /^Theme: / });

  await expect(html).toHaveAttribute('data-primer-theme', 'system');
  await expect(themeBtn).toHaveAccessibleName('Theme: System');

  await themeBtn.click();
  await expect(html).toHaveAttribute('data-primer-theme', 'light');
  await expect(themeBtn).toHaveAccessibleName('Theme: Light');
  expect(await page.evaluate(() => localStorage.getItem('primer:theme'))).toBe('light');

  await themeBtn.click();
  await expect(html).toHaveAttribute('data-primer-theme', 'dark');
  await expect(themeBtn).toHaveAccessibleName('Theme: Dark');
  expect(await page.evaluate(() => localStorage.getItem('primer:theme'))).toBe('dark');

  await page.reload();
  await expect(html).toHaveAttribute('data-primer-theme', 'dark');
  await expect(page.getByRole('button', { name: 'Theme: Dark' })).toBeVisible();

  // Accent switching across all 8 contract accents.
  expect(contract.accents).toHaveLength(8);
  await page.getByRole('button', { name: /^Accent color:/ }).click();
  const accentGroup = page.getByRole('group', { name: 'Primer accents' });
  await expect(accentGroup).toBeVisible();

  for (const accent of contract.accents) {
    const label = accent[0]!.toUpperCase() + accent.slice(1);
    const option = accentGroup.getByRole('button', { name: label, exact: true });
    await option.click();
    await expect(option).toHaveAttribute('aria-pressed', 'true');
    if (accent === contract.defaultAccent) {
      await expect(html).not.toHaveAttribute('data-primer-accent');
    } else {
      await expect(html).toHaveAttribute('data-primer-accent', accent);
    }
  }
});

test('404 page renders cleanly with a working route filter', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errors = trackErrors(page);
  await page.goto('./404.html');

  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  const filter = page.getByRole('searchbox', { name: 'Filter all routes' });
  await filter.fill('dialog');

  const routeList = page.getByRole('list', { name: 'Available documentation routes' });
  await expect(routeList.getByRole('link', { name: /Dialog/i }).first()).toBeVisible();
  await expect(page.getByText(/2 routes shown/i)).toBeVisible();

  await filter.fill('no-such-route-xyz');
  await expect(page.getByText('No matching pages.')).toBeVisible();
  await page.getByRole('button', { name: 'Clear filter' }).click();
  await expect(routeList.getByRole('link')).toHaveCount(23);

  expect(errors).toEqual([]);
});
