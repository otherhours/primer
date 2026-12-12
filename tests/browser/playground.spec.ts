import {expect, test} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('Button settings generate shareable JSX and a ready-to-render example', async ({page, context}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('./components/button/');
  const lab = page.locator('[data-lab="button"]');
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText());
  await lab.getByRole('combobox', {name: 'Variant'}).selectOption('destructive');
  await lab.getByRole('combobox', {name: 'Size'}).selectOption('large');
  await lab.getByRole('combobox', {name: 'State'}).selectOption('loading');
  await lab.getByRole('tab', {name: 'Preview'}).press('ArrowRight');
  const code = lab.getByRole('tab', {name: 'Usage'});
  await expect(code).toBeFocused();
  await expect(code).toHaveAttribute('aria-selected', 'true');
  await lab.getByRole('button', {name: 'Copy JSX'}).click();
  await expect.poll(clipboard).toBe('<Button variant="destructive" size="large" loading>Delete view</Button>');
  await lab.getByRole('button', {name: 'Copy example'}).click();
  await expect.poll(clipboard).toContain('return <Demo variant="destructive" size="large" loading />');
  const shared = page.url();
  expect(shared).toContain('variant=destructive');
  expect(shared).toContain('state=loading');
  expect(shared).toContain('#example');
  await lab.getByRole('button', {name: 'Copy link'}).click();
  await expect.poll(clipboard).toBe(shared);
  await page.reload();
  await expect(code).toHaveAttribute('aria-selected', 'true');
  await code.press('Home');
  const preview = lab.locator('iframe').contentFrame();
  const remove = preview.getByRole('button', {name: 'Delete view'});
  await expect(remove).toHaveAttribute('aria-busy', 'true');
  await expect(remove).toHaveClass(/primer-button-large/);
  await lab.getByRole('button', {name: 'Reset'}).click();
  await expect(page).toHaveURL(/\/components\/button\/$/);
  await expect(preview.getByRole('button', {name: 'Save view'})).toBeEnabled();
});

test('Web links keep the API, code, installer and related components together', async ({page}) => {
  await page.setViewportSize({width: 375, height: 812});
  await page.goto('./components/dialog/?implementation=react');
  const lab = page.locator('[data-lab="dialog"]');
  const implementation = lab.getByRole('combobox', {name: 'Implementation type'});
  const command = lab.locator('.install:visible code');
  await expect(page.getByRole('heading', {name: 'React API'})).toBeVisible();
  await expect(command).toHaveText('npx shadcn@4.21.1 add @primer/dialog @primer/button @primer/input');
  await lab.getByRole('combobox', {name: 'Install scope'}).selectOption('component');
  await expect(command).toHaveText('npx shadcn@4.21.1 add @primer/dialog');
  await implementation.selectOption('web');
  await lab.getByRole('combobox', {name: 'Theme'}).selectOption('dark');
  await lab.getByRole('tab', {name: 'Usage'}).click();
  await page.reload();
  await expect(implementation).toHaveValue('web');
  await expect(lab.getByRole('region', {name: 'HTML usage'})).toContainText('data-primer-theme="dark"');
  await expect(command).toHaveText('npx shadcn@4.21.1 add @primer-web/dialog');
  await expect(lab.getByRole('link', {name: /Web Component pilot/})).toHaveAttribute('href', /guides\/web-component-tradeoffs\/$/);
  await expect(page.getByRole('heading', {name: 'Web Component API'})).toBeVisible();
  await expect(page.getByRole('heading', {name: 'React API'})).toBeHidden();
  await expect(page.getByRole('main').getByRole('link', {name: 'popover', exact: true}))
    .toHaveAttribute('href', /popover\/\?implementation=web$/);
  await lab.getByRole('tab', {name: 'Usage'}).press('End');
  await expect(lab.getByRole('tabpanel', {name: 'Accessibility'})).toContainText('Shift+Tab');
  await lab.getByRole('tab', {name: 'Tokens'}).click();
  await expect(lab.getByRole('link', {name: 'space.base'})).toHaveAttribute('href', /tokens\/explorer\/\?token=space.base$/);
  await page.goto('./components/dialog/#web-component-api');
  await expect(implementation).toHaveValue('web');
  await expect(page.locator('#web-component-api')).toBeVisible();
  await implementation.selectOption('react');
  await expect(page).toHaveURL(/\/components\/dialog\/$/);
  await page.goto('./components/dialog/?implementation=web#react-api');
  await expect(implementation).toHaveValue('react');
  await expect(page.locator('#react-api')).toBeVisible();
  await expect(page).toHaveURL(/\/components\/dialog\/#react-api$/);
});

test('desktop controls start centered on phones before focus can reveal them', async ({page}) => {
  const lab = page.locator('[data-lab="button"]');
  const viewport = lab.getByRole('region', {name: 'Interactive example'});
  const button = lab.locator('iframe').contentFrame().getByRole('button', {name: 'Save view'});
  for (const width of [320, 375]) {
    await page.setViewportSize({width, height: 812});
    await page.goto('./components/button/' + (width === 320 ? '?width=desktop' : ''));
    if (width === 375) await lab.getByRole('combobox', {name: 'Width'}).selectOption('desktop');
    // Measure before interacting with the iframe. A click or fill scrolls its
    // target into view and would hide an initially empty stage.
    await expect(button).toBeEnabled();
    await expect.poll(async () => {
      const view = (await viewport.boundingBox())!;
      const action = (await button.boundingBox())!;
      return Math.abs(action.x + action.width / 2 - view.x - view.width / 2);
    }).toBeLessThan(2);
    expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const offset = () => viewport.evaluate(el => el.scrollLeft);
    const centered = await offset();
    expect(centered).toBeGreaterThan(0);
    await lab.getByRole('button', {name: 'Pan left'}).click();
    await expect.poll(offset).toBeLessThan(centered);
    await lab.getByRole('button', {name: 'Center'}).click();
    await expect.poll(offset).toBe(centered);
    await lab.getByRole('combobox', {name: 'Zoom'}).selectOption('fit');
    await expect(lab.getByRole('button', {name: 'Pan left'})).toBeHidden();
  }
});

test('a workspace opens at the leading edge and keeps a deliberate pan', async ({page}) => {
  await page.setViewportSize({width: 375, height: 812});
  await page.goto('./components/workspace/?width=desktop');
  const lab = page.locator('[data-lab="workspace"]');
  const viewport = lab.getByRole('region', {name: 'Interactive example'});
  const offset = () => viewport.evaluate(el => el.scrollLeft);
  await expect(lab.getByRole('button', {name: 'Pan left'})).toBeDisabled();
  expect(await offset()).toBe(0);
  await lab.getByRole('button', {name: 'Pan right'}).press('Enter');
  await expect.poll(offset).toBeGreaterThan(0);
  const panned = await offset();
  await lab.getByRole('combobox', {name: 'Theme'}).selectOption('dark');
  await lab.getByRole('tab', {name: 'Implementation'}).click();
  await expect(page).toHaveURL(/#source$/);
  await lab.getByRole('tab', {name: 'Preview'}).click();
  await expect.poll(offset).toBe(panned);
  await lab.getByRole('button', {name: 'Start'}).click();
  await expect.poll(offset).toBe(0);
});

test('a desktop table exposes its first sort control on a phone', async ({page}) => {
  await page.setViewportSize({width: 320, height: 700});
  await page.goto('./components/data-table/?width=desktop');
  const lab = page.locator('[data-lab="data-table"]');
  const sort = lab.locator('iframe').contentFrame().getByRole('button', {name: 'Vendor'});
  await expect(sort).toBeEnabled();
  const column = (await sort.boundingBox())!;
  const view = (await lab.getByRole('region', {name: 'Interactive example'}).boundingBox())!;
  expect(column.x).toBeGreaterThanOrEqual(view.x);
  expect(column.x + column.width).toBeLessThanOrEqual(view.x + view.width);
});

test('small screens keep full-size controls and offer an explicit zoom choice', async ({page}) => {
  await page.setViewportSize({width: 320, height: 700});
  await page.goto('./components/input/?width=desktop&state=invalid');
  const lab = page.locator('[data-lab="input"]');
  const frame = lab.locator('iframe');
  const field = frame.contentFrame().getByRole('textbox', {name: /View name/});
  await expect(field).toHaveAttribute('aria-invalid', 'true');
  await expect.poll(() => lab.locator('.viewport').evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
  await field.fill('Travel');
  await expect(lab.getByRole('combobox', {name: 'Zoom'})).toHaveValue('100');
  const ratio = () => frame.evaluate(el => el.getBoundingClientRect().width / el.clientWidth);
  await expect.poll(ratio).toBeCloseTo(1);
  await lab.getByRole('combobox', {name: 'Zoom'}).selectOption('fit');
  await expect.poll(ratio).toBeLessThan(0.5);
  await expect(field).toHaveValue('Travel');
  await expect(page).toHaveURL(/zoom=fit/);
  await page.reload();
  await expect(lab.getByRole('combobox', {name: 'Zoom'})).toHaveValue('fit');
  await lab.getByRole('combobox', {name: 'Width'}).selectOption('auto');
  await expect.poll(ratio).toBeCloseTo(1);
  for (const name of ['Usage', 'Implementation', 'Tokens', 'Accessibility', 'Preview']) {
    await lab.getByRole('tab', {name}).click();
    expect(await lab.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
  const {violations} = await new AxeBuilder({page}).include('[data-lab="input"]')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  expect(violations.map(v => [v.id, v.nodes.map(n => n.failureSummary)])).toEqual([]);
});
