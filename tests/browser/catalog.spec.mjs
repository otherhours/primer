import {test, expect} from '@playwright/test';

test('interaction examples support keyboard, validation, and focus return', async ({page}) => {
  await page.goto('/patterns/interactions/');
  await expect(page.getByRole('link', {name: 'Home'})).toHaveAttribute('aria-current', 'page');
  await page.getByRole('button', {name: 'Validate'}).click();
  await expect(page.getByText('Enter a name.')).toBeVisible();
  await expect(page.locator('#demo-name')).toHaveAttribute('aria-invalid', 'true');
  await page.locator('#demo-name').fill('Example');
  await page.getByRole('button', {name: 'Validate'}).click();
  await expect(page.locator('.interaction-demo').getByRole('status')).toHaveText('Name accepted.');
  const trigger = page.getByRole('button', {name: 'More actions'});
  await trigger.click();
  await expect(page.getByRole('menuitem', {name: 'Duplicate'})).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('menuitem', {name: 'Archive'})).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  const opener = page.getByRole('button', {name: 'New item'});
  await opener.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(opener).toBeFocused();
});

test('motion remains at rest until activation and responds to reduced motion', async ({page}) => {
  await page.goto('/foundations/icon-motion/');
  const icons = page.locator('[data-motion]');
  await expect(icons).toHaveCount(6);
  for (const icon of await icons.all()) await expect(icon).toHaveAttribute('data-motion-ready', 'true');
  const icon = icons.first();
  const path = icon.locator('.motion-player svg path').first();
  await expect(path).toBeVisible();
  const before = await icon.locator('.motion-player').innerHTML();
  await page.waitForTimeout(150);
  expect(await icon.locator('.motion-player').innerHTML()).toBe(before);
  await icon.focus();
  await page.keyboard.press('Enter');
  await expect.poll(() => icon.locator('.motion-player').innerHTML()).not.toBe(before);
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.waitForTimeout(100);
  const rest = await icon.locator('.motion-player').innerHTML();
  await page.keyboard.press('Space');
  await page.waitForTimeout(100);
  expect(await icon.locator('.motion-player').innerHTML()).toBe(rest);
});

test('motion fallback survives failed animation data', async ({page}) => {
  await page.route('**/*.json', route => route.abort());
  await page.goto('/foundations/icon-motion/');
  const icon = page.locator('[data-motion]').first();
  await expect(icon).toHaveAttribute('data-motion-error', 'true');
  await expect(icon.locator('.motion-fallback')).toBeVisible();
});

test('phone examples retain controls and catalog does not load player elsewhere', async ({page}) => {
  const requests = []; page.on('request', request => requests.push(request.url()));
  await page.setViewportSize({width: 390, height: 844});
  await page.goto('/patterns/interactions/');
  await expect(page.getByRole('button', {name: 'New item'})).toBeVisible();
  expect(await page.locator('body').evaluate(el => el.scrollWidth <= innerWidth)).toBe(true);
  expect(requests.some(url => /lottie_light|icon-motion.*json/.test(url))).toBe(false);
});

test('pending activation coalesces and reduced motion cancels it', async ({page}) => {
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  await page.route('**/*.json', async route => { await gate; await route.continue(); });
  await page.goto('/foundations/icon-motion/', {waitUntil: 'domcontentloaded'});
  const icon = page.locator('[data-motion]').first();
  await icon.click(); await icon.click();
  await page.emulateMedia({reducedMotion: 'reduce'});
  release();
  await expect(icon).toHaveAttribute('data-motion-ready', 'true');
  const rest = await icon.locator('.motion-player').innerHTML();
  await page.emulateMedia({reducedMotion: 'no-preference'});
  await page.waitForTimeout(150);
  expect(await icon.locator('.motion-player').innerHTML()).toBe(rest);
});

test('every authored icon stays still, replays once per native activation, restarts and returns to its exact resting pose', async ({page}) => {
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto('/foundations/icon-motion/');
  for (const icon of await page.locator('[data-motion]').all()) {
    await expect(icon).toHaveAttribute('data-motion-ready', 'true');
    await expect(icon).toHaveAttribute('data-motion-runs', '0');
    const artwork = icon.locator('.motion-player');
    const rest = await artwork.innerHTML();
    await icon.hover(); await icon.focus(); await page.waitForTimeout(60);
    expect(await artwork.innerHTML()).toBe(rest);
    const restingPixels = await icon.locator('.motion-art').screenshot();
    await page.keyboard.press('Enter');
    await expect(icon).toHaveAttribute('data-motion-runs', '1');
    await expect.poll(() => artwork.innerHTML()).not.toBe(rest);
    await page.keyboard.press('Space');
    await expect(icon).toHaveAttribute('data-motion-runs', '2');
    await icon.click();
    await expect(icon).toHaveAttribute('data-motion-runs', '3');
    await expect(icon).toHaveAttribute('data-motion-state', 'resting');
    await expect.poll(async () => Number(await icon.getAttribute('data-motion-frame'))).toBe(Number(await icon.getAttribute('data-rest')));
    const returnedPixels = await icon.locator('.motion-art').screenshot();
    expect(returnedPixels.equals(restingPixels), `resting artwork for ${await icon.getAttribute('data-motion')}`).toBe(true);
    expect(await artwork.locator('svg').count()).toBe(1);
  }
  expect(errors).toEqual([]);
});

test('a failed player chunk preserves all six visible static icons without uncaught errors', async ({page}) => {
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*lottie_light*.js', route => route.abort());
  await page.goto('/foundations/icon-motion/');
  for (const icon of await page.locator('[data-motion]').all()) {
    await expect(icon).toHaveAttribute('data-motion-error', 'true');
    await expect(icon.locator('.motion-fallback')).toBeVisible();
    await icon.click();
    await expect(icon).toHaveAttribute('data-motion-runs', '0');
  }
  expect(errors).toEqual([]);
});

test('successful delayed loading coalesces input and live reduced motion restores rest', async ({page}) => {
  let release; const gate = new Promise(resolve => { release = resolve; });
  await page.route('**/*.json', async route => { await gate; await route.continue(); });
  await page.goto('/foundations/icon-motion/', {waitUntil: 'domcontentloaded'});
  const icon = page.locator('[data-motion="user"]');
  await icon.click(); await icon.click(); await icon.click();
  await expect(icon.locator('.motion-fallback')).toBeVisible();
  release();
  await expect(icon).toHaveAttribute('data-motion-runs', '1');
  await page.emulateMedia({reducedMotion: 'reduce'});
  await expect(icon).toHaveAttribute('data-motion-state', 'resting');
  const rest = await icon.locator('.motion-player').innerHTML();
  await page.emulateMedia({reducedMotion: 'no-preference'});
  await page.waitForTimeout(100);
  expect(await icon.locator('.motion-player').innerHTML()).toBe(rest);
  await expect(icon).toHaveAttribute('data-motion-runs', '1');
});

test('existing reduced motion and application guards suppress playback', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.goto('/foundations/icon-motion/');
  const icon = page.locator('[data-motion]').first();
  await expect(icon).toHaveAttribute('data-motion-ready', 'true');
  await icon.click(); await page.keyboard.press('Enter');
  await expect(icon).toHaveAttribute('data-motion-runs', '0');
  await page.emulateMedia({reducedMotion: 'no-preference'});
  await icon.evaluate(button => {
    button.disabled = true; button.click(); button.disabled = false;
    button.setAttribute('aria-disabled', 'true'); button.click(); button.removeAttribute('aria-disabled');
    button.setAttribute('aria-busy', 'true'); button.click(); button.removeAttribute('aria-busy');
    button.dataset.loading = 'true'; button.click(); delete button.dataset.loading;
  });
  await expect(icon).toHaveAttribute('data-motion-runs', '0');
  await icon.click();
  await expect(icon).toHaveAttribute('data-motion-runs', '1');
});

test('phone specimens support touch, actual targets, folio reflow and independent row actions', async ({browser}) => {
  const page = await browser.newPage({viewport: {width: 390, height: 844}, hasTouch: true});
  try {
    await page.goto('http://127.0.0.1:4391/patterns/interactions/');
    for (const button of await page.locator('.interaction-demo button:visible').all()) {
      const box = await button.boundingBox(); expect(box.width).toBeGreaterThanOrEqual(44); expect(box.height).toBeGreaterThanOrEqual(44);
    }
    const cover = await page.locator('.folio-cover').boundingBox();
    expect(cover.width).toBe(68); expect(cover.height).toBe(40);
    await page.getByRole('button', {name: 'Search examples'}).tap();
    await page.getByPlaceholder('Search examples', {exact: true}).fill('Notes');
    await expect(page.locator('[data-example-item="Reading list"]')).toBeHidden();
    const rowAction = page.getByRole('button', {name: 'More options for Notes'});
    await rowAction.tap();
    await page.getByRole('menuitem', {name: 'Archive', exact: true}).tap();
    await expect(page.locator('[data-status]')).toHaveText('Archive: Notes selected.');
    await expect(rowAction).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.goto('http://127.0.0.1:4391/foundations/icon-motion/');
    const icon = page.locator('[data-motion="sticky-note"]');
    await expect(icon).toHaveAttribute('data-motion-ready', 'true');
    await icon.tap();
    await expect(icon).toHaveAttribute('data-motion-runs', '1');
    await expect(icon).toHaveAttribute('data-motion-state', 'resting');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  } finally { await page.close(); }
});

test('menus, popovers and dialogs preserve dismissal and modal focus', async ({page}) => {
  await page.goto('/patterns/interactions/');
  const trigger = page.getByRole('button', {name: 'More actions', exact: true});
  await trigger.focus(); await page.keyboard.press('ArrowUp');
  await expect(page.getByRole('menuitem', {name: 'Archive'})).toBeFocused();
  await page.keyboard.press('Home'); await expect(page.getByRole('menuitem', {name: 'Duplicate'})).toBeFocused();
  await page.keyboard.press('Tab'); await expect(page.getByRole('menu')).toHaveCount(0);
  const info = page.locator('.demo-popover summary'); await info.click();
  await expect(page.locator('.demo-popover')).toHaveAttribute('open', '');
  await page.keyboard.press('Escape'); await expect(info).toBeFocused();
  await info.click(); await page.locator('#demo-controls').click(); await expect(page.locator('.demo-popover')).not.toHaveAttribute('open', '');
  const opener = page.getByRole('button', {name: 'New item'}); await opener.click();
  const dialog = page.getByRole('dialog'); await expect(page.locator('#dialog-name')).toBeFocused();
  for (let index = 0; index < 6; index++) { await page.keyboard.press('Tab'); expect(await dialog.evaluate(el => el.contains(document.activeElement))).toBe(true); }
  await page.getByRole('button', {name: 'Cancel', exact: true}).click(); await expect(opener).toBeFocused();
});


test('vivid decorative specimens follow the theme and legacy sand stays disclosed', async ({page}) => {
  await page.goto('/foundations/space/');
  for (const [theme, color] of [['light', 'rgb(249, 112, 21)'], ['dark', 'rgb(250, 134, 56)']]) {
    await page.evaluate(value => { document.documentElement.dataset.theme = value; document.documentElement.dataset.primerTheme = value; }, theme);
    await expect(page.locator('.space-specimens span').first()).toHaveCSS('background-color', color);
  }
  await page.goto('/foundations/color/');
  const sand = page.locator('tr[data-key="palette.sand.25"]');
  await expect(sand).toBeHidden();
  const disclosure = page.getByText('Legacy sand compatibility', {exact: true});
  await disclosure.focus();
  await page.keyboard.press('Enter');
  await expect(sand).toBeVisible();
});
