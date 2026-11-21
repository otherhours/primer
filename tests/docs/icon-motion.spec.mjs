import {test, expect} from '@playwright/test';

const path = '/foundations/icon-motion/';
const navigation = page => page.locator('[data-motion-path]').first();
const calendar = page => navigation(page).getByRole('button', {name: 'Calendar', exact: true});

test('Fable examples rest initially and support selection, replay and keyboard activation', async ({page}) => {
  await page.goto(path);
  const icons = page.locator('[data-fable-motion] [data-motion]');
  for (const button of await icons.all()) {
    await expect(button).toHaveAttribute('data-motion-ready', 'true');
    await expect(button).toHaveAttribute('data-motion-runs', '0');
    await expect(button.locator('.motion-state')).toHaveText('Resting');
    await button.hover();
    await button.focus();
    await expect(button).toHaveAttribute('data-motion-runs', '0');
  }
  const fixed = calendar(page);
  await fixed.click();
  await expect(fixed).toHaveAttribute('data-motion-runs', '1');
  await expect(fixed).toHaveAttribute('aria-pressed', 'true');
  await expect(fixed).toHaveAttribute('data-motion-state', 'resting');
  await fixed.press('Enter');
  await fixed.press('Space');
  await expect(fixed).toHaveAttribute('data-motion-runs', '3');
  const select = navigation(page).getByRole('combobox');
  await select.selectOption('settings');
  const settings = navigation(page).getByRole('button', {name: 'Settings', exact: true});
  await expect(settings).toHaveAttribute('aria-pressed', 'true');
  await expect(fixed).toHaveAttribute('aria-pressed', 'false');
  await expect(settings).toHaveAttribute('data-motion-runs', '1');
  await select.selectOption('settings');
  await expect(settings).toHaveAttribute('data-motion-runs', '1');
  const custom = page.locator('[data-motion-path]').nth(1);
  await custom.getByRole('combobox').selectOption('star');
  await expect(custom.getByRole('button', {name: 'Star', exact: true})).toHaveAttribute('data-motion-runs', '1');
  await custom.getByRole('button', {name: 'Unavailable icon', exact: true}).click();
  await expect(custom.getByRole('button', {name: 'Unavailable icon', exact: true})).toHaveAttribute('aria-pressed', 'true');
  await expect(custom.getByRole('combobox')).toHaveValue('unavailable');
  await expect(custom.locator('[data-motion-static] .motion-state')).toHaveText('Static fallback');
});

test('preview reduced motion stops playback and cannot override the system preference', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.goto(path);
  const fixed = calendar(page);
  await expect(fixed).toHaveAttribute('data-motion-ready', 'true');
  const preview = page.getByRole('checkbox', {name: 'Preview reduced motion'});
  await fixed.click();
  await preview.check();
  await preview.uncheck();
  await fixed.click();
  await expect(fixed).toHaveAttribute('data-motion-runs', '0');
  await page.emulateMedia({reducedMotion: 'no-preference'});
  await expect(fixed).toHaveAttribute('data-motion-runs', '0');
  await fixed.click();
  await expect(fixed).toHaveAttribute('data-motion-runs', '1');
  await expect(fixed).toHaveAttribute('data-motion-state', 'playing');
  await preview.check();
  await expect(fixed).toHaveAttribute('data-motion-state', 'resting');
  await fixed.click();
  await preview.uncheck();
  await expect(fixed).toHaveAttribute('data-motion-runs', '1');
  await fixed.click();
  await expect(fixed).toHaveAttribute('data-motion-runs', '2');
});

test('delayed loading preserves static art and reduced motion clears queued activation', async ({page}) => {
  let release;
  const gate = new Promise(resolve => {release = resolve;});
  await page.route(/\/navigation-calendar[.-][^/]*\.json$/, async route => {await gate; await route.continue();});
  try {
    await page.goto(path, {waitUntil: 'domcontentloaded'});
    const fixed = calendar(page);
    await expect(fixed).toHaveAttribute('data-motion-state', 'loading');
    await expect(fixed.locator('.motion-fallback')).toBeVisible();
    await fixed.click();
    await page.getByRole('checkbox', {name: 'Preview reduced motion'}).check();
    release();
    await expect(fixed).toHaveAttribute('data-motion-ready', 'true');
    await expect(fixed).toHaveAttribute('data-motion-runs', '0');
    await page.getByRole('checkbox', {name: 'Preview reduced motion'}).uncheck();
    await expect(fixed).toHaveAttribute('data-motion-runs', '0');
    await fixed.click();
    await expect(fixed).toHaveAttribute('data-motion-runs', '1');
  } finally {release();}
});

test('failed timelines keep a static fallback and the guide remains reachable', async ({page}) => {
  await page.route(/\/navigation-calendar[.-][^/]*\.json$/, route => route.abort());
  await page.goto(path);
  const fixed = calendar(page);
  await expect(fixed).toHaveAttribute('data-motion-state', 'failed');
  await expect(fixed.locator('.motion-fallback')).toBeVisible();
  await expect(fixed.locator('.motion-state')).toHaveText('Static fallback');
  await fixed.click();
  await expect(fixed).toHaveAttribute('data-motion-runs', '0');
  await page.getByRole('link', {name: 'icon motion guide', exact: true}).click();
  await expect(page.getByRole('heading', {name: 'How Fable uses icon motion', exact: true})).toBeVisible();
  await expect(page.getByRole('heading', {name: 'Add or replace an animation', exact: true})).toBeVisible();
});
