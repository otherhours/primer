import { expect, test } from '@playwright/test';

test('a phone shows the component before the guides, with the gallery and all three journeys reachable', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('./');
  const main = page.getByRole('main');
  await expect(main.getByRole('link', { name: 'Browse components' })).toHaveAttribute('href', /\/components\/$/);
  const playground = main.getByRole('region', { name: 'Component playground' });
  const journeys = main.getByRole('region', { name: 'Ways to use Primer' });
  const frame = playground.locator('iframe');
  await expect(frame.contentFrame().getByRole('button', { name: 'Rename view' })).toBeInViewport();
  await page.evaluate(() => document.fonts.ready);
  expect(await playground.evaluate(el => el.getBoundingClientRect().bottom))
    .toBeLessThanOrEqual(await journeys.evaluate(el => el.getBoundingClientRect().top));
  for (const [name, path] of [
    ['Use Primer', 'guides/'],
    ['Build your own registry', 'guides/registry/'],
    ['Build an application', 'components/workspace/'],
  ]) {
    await expect(journeys.getByRole('link', { name, exact: true })).toHaveAttribute('href', new URL(path, page.url()).pathname);
  }
});

test('homepage example links restore the implementation and open its matching code', async ({ page }) => {
  await page.goto('./?component=dropdown-menu&implementation=web');
  const demo = page.getByRole('region', { name: 'Component playground' });
  const picker = demo.getByRole('combobox', { name: 'Example component' });
  const source = demo.getByRole('link', { name: 'View source' });
  await expect(picker).toHaveValue('dropdown-menu');
  await expect(demo.getByRole('button', { name: 'Web Components' })).toHaveAttribute('aria-pressed', 'true');
  await expect(demo.locator('iframe').contentFrame().getByRole('button', { name: 'Record actions' })).toBeVisible();
  await expect(source).toHaveAttribute('href', /\/components\/dropdown-menu\/\?implementation=web#example$/);
  await demo.getByRole('button', { name: 'React' }).click();
  await picker.selectOption('popover');
  await page.reload();
  await expect(picker).toHaveValue('popover');
  await expect(demo.getByRole('button', { name: 'React' })).toHaveAttribute('aria-pressed', 'true');
  await expect(source).toHaveAttribute('href', /\/components\/popover\/\?implementation=react#example$/);
  await source.click();
  await expect(page.getByRole('tab', { name: 'Code', exact: true })).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('combobox', { name: 'Implementation' }).selectOption('web');
  await expect.poll(() => page.frames().some(frame => new URL(frame.url()).pathname.endsWith('/web-preview/'))).toBe(true);
  await page.goBack();
  await expect(picker).toHaveValue('popover');
  await expect(demo.getByRole('button', { name: 'React' })).toHaveAttribute('aria-pressed', 'true');
});
