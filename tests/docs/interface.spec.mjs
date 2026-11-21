import {test, expect} from '@playwright/test';

test('overview matches the measured geometry and renders the real badge', async ({page}) => {
  await page.goto('/components/badge/');
  await page.evaluate(() => document.fonts.ready);
  const geometry = await page.evaluate(() => {
    const rect = selector => {const r = document.querySelector(selector).getBoundingClientRect(); return {x: r.x, y: r.y, width: r.width, height: r.height};};
    return {header: rect('.docs-header'), sidebar: rect('.workspace-sidebar'), title: rect('h1'), description: rect('.docs-description'), tabs: rect('.docs-tabs'), cards: [...document.querySelectorAll('.resource-cards > div')].map(el => el.getBoundingClientRect().y), preview: rect('.badge-preview'), background: getComputedStyle(document.body).backgroundColor};
  });
  expect(geometry.header.height).toBe(65);
  expect(geometry.sidebar.width).toBe(300);
  expect(geometry.title.x).toBe(366);
  expect(geometry.title.y).toBe(161);
  expect(geometry.tabs.y).toBe(geometry.description.y + geometry.description.height + 24);
  expect(geometry.cards).toEqual(Array(3).fill(geometry.tabs.y + geometry.tabs.height + 24));
  expect(geometry.preview.height).toBe(240);
  expect(geometry.background).toBe('rgb(255, 255, 255)');
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => [...document.fonts].some(font => font.family === 'Mona Sans' && font.status === 'loaded'))).toBe(true);
  await expect(page.locator('h1')).toHaveCSS('font-family', /Mona Sans/);
  await expect(page.locator('h1')).toHaveCSS('font-weight', '460');
  await expect(page.locator('.sl-heading-wrapper h2').first()).toHaveCSS('color', 'rgb(0, 0, 0)');
  await expect(page.locator('.docs-group-label').first()).toHaveCSS('font-size', '14px');
  await expect(page.locator('.docs-tabs a[aria-current="page"]')).toHaveCSS('height', '32px');
  await expect(page.locator('.short-code pre')).toHaveCSS('font-size', '13px');
  await expect(page.locator('primer-badge')).toHaveCount(3);
  await expect(page.locator('primer-badge[tone="accent"]')).toHaveText('Ready');
  await page.evaluate(() => customElements.whenDefined('primer-badge'));
  await expect(page.locator('primer-badge[tone="accent"] [part="label"]')).toBeVisible();
  expect(await page.locator('primer-badge[tone="accent"]').evaluate(el => el.shadowRoot.querySelector('slot').assignedNodes().map(node => node.textContent).join(''))).toBe('Ready');
  await expect(page.locator('.docs-sidebar-list a').first()).toHaveCSS('text-decoration-line', 'none');
});

test('tabs, anchors, theme persistence and code controls work together', async ({page}) => {
  await page.addInitScript(() => {Object.defineProperty(navigator, 'clipboard', {value: {writeText: async text => {window.copiedExample = text;}}});});
  await page.goto('/components/badge/');
  await page.getByRole('button', {name: 'Show full code'}).click();
  await expect(page.locator('.full-code')).toBeVisible();
  await expect(page.getByRole('button', {name: 'Collapse code'}).locator('[aria-hidden]')).toBeVisible();
  await expect(page.locator('.full-code code')).toContainText('primer-elements.js');
  await page.getByRole('button', {name: 'Copy code', exact: true}).click();
  await expect(page.getByRole('status').filter({hasText: 'Code copied'})).toBeVisible();
  expect(await page.evaluate(() => window.copiedExample)).toContain('primer-elements.js');
  await page.locator('.header-links').getByRole('button', {name: 'Switch to dark mode'}).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('.badge-preview')).toHaveAttribute('data-primer-theme', 'dark');
  await page.getByRole('navigation', {name: 'Badge documentation'}).getByRole('link', {name: 'Guidelines', exact: true}).click();
  await expect(page).toHaveURL(/\/guidelines\/$/);
  await expect(page.locator('.docs-tabs a[aria-current="page"]')).toHaveText('Guidelines');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('.docs-sidebar-list a[aria-current="page"]')).toHaveText('Badge');
  await page.getByRole('navigation', {name: 'On this page', exact: true}).getByRole('link', {name: 'Behavior', exact: true}).click();
  await expect(page).toHaveURL(/#behavior$/);
  await expect(page.locator('#behavior')).toBeInViewport();
  await page.getByRole('navigation', {name: 'Badge documentation'}).getByRole('link', {name: 'Accessibility', exact: true}).click();
  await expect(page.locator('.docs-tabs a[aria-current="page"]')).toHaveText('Accessibility');
});

test('inline full-content search supports keyboard selection and no-results state', async ({page}) => {
  await page.goto('/');
  await page.keyboard.press('ControlOrMeta+k');
  const input = page.getByRole('combobox', {name: 'Search documentation'});
  await expect(input).toBeFocused();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await input.fill('badge');
  const options = page.locator('#docs-search-results [role="option"]');
  await expect(options.first()).toBeVisible();
  await input.press('ArrowUp');
  await expect(input).toHaveAttribute('aria-activedescendant', await options.last().getAttribute('id'));
  await input.press('Escape');
  await expect(input).toHaveAttribute('aria-expanded', 'false');
  await expect(input).toBeFocused();
  await input.fill('zzxyymeaninglessquery');
  await expect(page.locator('.search-count')).toHaveText('0 results');
  await input.fill('badge');
  await expect(options.first()).toBeVisible();
  await input.press('ArrowDown');
  const target = await options.first().getAttribute('href');
  await input.press('Enter');
  await expect(page).toHaveURL(new RegExp(new URL(target, page.url()).pathname.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$'));
});

test('Escape cancels an in-flight search instead of reopening its results', async ({page}) => {
  let release;
  const gate = new Promise(resolve => {release = resolve;});
  await page.route('**/pagefind/pagefind.js', async route => {await gate; await route.continue();});
  await page.goto('/');
  const input = page.getByRole('combobox', {name: 'Search documentation'});
  const request = page.waitForRequest('**/pagefind/pagefind.js');
  await input.fill('badge');
  await request;
  await input.press('Escape');
  release();
  await page.waitForLoadState('networkidle');
  await expect(input).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#docs-search-results')).toBeHidden();
});

test('mobile drawer contains focus, supports search, and restores focus on Escape', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto('/components/badge/guidelines/');
  const open = page.getByRole('button', {name: 'Open navigation'});
  await open.click();
  const dialog = page.getByRole('dialog', {name: 'Documentation navigation'});
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', {name: 'Close navigation'})).toBeFocused();
  const input = dialog.getByRole('combobox', {name: 'Search documentation'});
  await input.focus();
  await input.press('Tab');
  await expect(dialog.locator('.workspace-nav a').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(open).toHaveAttribute('aria-expanded', 'false');
  await expect(open).toBeFocused();
  await page.keyboard.press('ControlOrMeta+k');
  await expect(input).toBeFocused();
  await input.fill('badge');
  await expect(dialog.getByRole('option').first()).toBeVisible();
  await input.press('Escape');
  await expect(dialog).toBeVisible();
  await input.press('Escape');
  await expect(open).toBeFocused();
});

test('incoming foundation specimens keep Geist inside the reference documentation shell', async ({page}) => {
  for (const [path, selector] of [
    ['/patterns/interactions/', '.interaction-demo'],
    ['/foundations/icon-motion/', '.motion-example'],
    ['/foundations/type/', '.type-specimens'],
  ]) {
    await page.goto(path);
    await expect(page.locator(selector).first()).toHaveCSS('font-family', /Geist/);
    expect(await page.locator('body').evaluate(el => getComputedStyle(el).fontFamily)).not.toContain('Geist');
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => [...document.fonts].some(font => font.family === 'Geist' && font.status === 'loaded'))).toBe(true);
  }
});

test('landing, long guide and existing interactive routes fit narrow and intermediate widths', async ({page}) => {
  for (const width of [390, 768, 1024, 1280]) {
    await page.setViewportSize({width, height: 900});
    for (const path of ['/', '/components/badge/', '/components/badge/guidelines/', '/guides/elements/', '/tokens/explorer/', '/dashboards/', '/patterns/interactions/', '/foundations/icon-motion/']) {
      await page.goto(path);
      await expect(page.locator('h1')).toBeVisible();
      const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(extra, `${path} at ${width}px`).toBeLessThanOrEqual(1);
      if (width <= 1011) await expect(page.locator('.header-links')).toBeHidden();
    }
  }
});
