import {expect, test, type Page} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

const snapshots = JSON.parse(readFileSync('tests/fixtures/workspace-chromium.json', 'utf8'));

async function accessible(page: Page) {
  const {violations} = await new AxeBuilder({page})
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  expect(violations.map(v => [v.id, v.nodes.map(n => [n.target, n.failureSummary])])).toEqual([]);
}

for (const theme of ['light', 'dark']) {
  for (const width of [320, 1280]) {
    test(`records at ${width} in ${theme} with reduced motion`, async ({page}, info) => {
      await page.setViewportSize({width, height: 820});
      await page.emulateMedia({reducedMotion: 'reduce', colorScheme: theme as 'light' | 'dark'});
      await page.goto('./preview/?component=workspace&theme=system');
      const create = page.getByRole('button', {name: 'New record'});
      await expect(create).toBeVisible();
      await expect(page.locator('html')).toHaveCSS('color-scheme', theme);
      await expect(create).toHaveCSS('transition-duration', '0s');
      await expect(create).toHaveCSS('animation-name', 'none');
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      await expect(page.getByRole('table')).toHaveAccessibleName('All records');
      const menu = page.getByRole('button', {name: 'Menu', exact: true});
      await expect(menu).toBeVisible({visible: width === 320});
      const screenshot = await page.screenshot({
        path: info.outputPath(`workspace-${theme}-${width}.png`), fullPage: true, animations: 'disabled',
      });
      // Fonts and rasterization differ on developer machines. The GitLab image,
      // Playwright Chromium revision, timezone, and locale are pinned.
      if (process.env.GITLAB_CI) {
        expect(createHash('sha256').update(screenshot).digest('hex')).toBe(snapshots[theme][width]);
      }
      await info.attach('workspace', {body: screenshot, contentType: 'image/png'});
      await accessible(page);
      if (width === 320) {
        await menu.press('Enter');
        const drawer = page.getByRole('dialog', {name: 'Atlas'});
        await expect(drawer).toBeVisible();
        await drawer.getByRole('button', {name: 'Starred'}).click();
        await expect(menu).toBeFocused();
        await expect(page.getByRole('heading', {name: 'Starred'})).toBeVisible();
      }
      await create.press('Enter');
      const form = page.getByRole('dialog', {name: 'New record'});
      const name = form.getByLabel('Name');
      await expect(name).toBeFocused();
      await accessible(page);
      await form.getByRole('button', {name: 'Save record'}).click();
      await expect(name).toBeFocused();
      await name.fill('A long studio purchase ' + 'x'.repeat(70));
      await form.getByLabel('Amount (USD)').fill('-10.55');
      await form.getByRole('button', {name: 'Save record'}).click();
      await expect(create).toBeFocused();
      await expect(page.getByRole('status')).toContainText('Saved A long studio purchase');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    });
  }

  test(`React button matches the vanilla recipe pixel for pixel in ${theme}`, async ({page}) => {
    // Remove layout/subpixel positioning differences, retain the actual CSS and component.
    const capture = async (selector: string) => {
      const button = page.locator(selector).first();
      await button.evaluate((el, appearance) => {
        document.documentElement.dataset.primerTheme = appearance;
        el.textContent = 'Save view';
        // Give both antialiased edges the same paper backdrop.
        el.parentElement!.style.background = 'var(--primer-color-background-base)';
        Object.assign(el.style, {position: 'fixed', top: '100px', left: '480px', width: '180px', zIndex: '20'});
      }, theme);
      await page.evaluate(() => document.fonts.ready);
      return button.screenshot({animations: 'disabled'});
    };
    await page.goto('./examples/screens/inbox.html');
    const baseline = await capture('.primer-toolbar .primer-button');
    await page.goto('./preview/?component=button&theme=' + theme);
    const candidate = await capture('.primer-button');
    expect(candidate.equals(baseline)).toBe(true);
  });
}

test('sort, filter, clear, edit, and recover focus when archiving the row', async ({page}) => {
  await page.goto('./preview/?component=workspace&theme=light');
  const header = page.getByRole('columnheader', {name: /Amount/});
  await header.getByRole('button').press('Space');
  await expect(header).toHaveAttribute('aria-sort', 'ascending');
  await expect(page.getByRole('row').nth(1)).toContainText('Harbor Audio');
  await header.getByRole('button').press('Enter');
  await expect(header).toHaveAttribute('aria-sort', 'descending');
  await expect(page.getByRole('row').nth(1)).toContainText('Northline Studio');
  await page.getByLabel('Category', {exact: true}).selectOption('Income');
  await expect(page.getByRole('status')).toHaveText('2 records');
  const search = page.getByRole('searchbox');
  await search.fill('unknown');
  await expect(page.getByText('No matching records')).toBeVisible();
  await page.getByRole('button', {name: 'Clear filters'}).click();
  await expect(search).toBeFocused();
  await expect(page.getByRole('status')).toHaveText('7 records');
  await page.getByRole('button', {name: 'Lantern Hosting', exact: true}).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Name').fill('Hosting renewal');
  await dialog.getByRole('button', {name: 'Save record'}).click();
  await expect(page.getByRole('button', {name: 'Hosting renewal', exact: true})).toBeFocused();
  await page.getByRole('button', {name: 'Actions for Hosting renewal'}).click();
  await page.getByRole('menuitem', {name: 'Archive'}).click();
  await expect(search).toBeFocused();
  await expect(page.getByRole('status')).toContainText('6 records');
  await page.getByRole('button', {name: 'Commands'}).focus();
  await page.keyboard.press('Control+k');
  const command = page.getByRole('combobox', {name: 'Find a command'});
  await command.fill('Archived');
  await command.press('Enter');
  await expect(page.getByRole('table', {name: 'Archived'})).toContainText('Hosting renewal');
});

test('the table specimen preserves empty content and sorts only on user request', async ({page}) => {
  await page.goto('./preview/?component=data-table');
  await expect(page.getByRole('row').nth(1)).toContainText('North Loop');
  await page.getByRole('button', {name: /USD/}).click();
  await expect(page.getByRole('row').nth(1)).toContainText('Ridge Printing');
  await page.goto('./preview/?component=data-table&state=empty');
  await expect(page.getByText('No invoices this month.')).toBeVisible();
});

test('runtime theme and accent changes reach an open portal', async ({page}) => {
  await page.goto('./preview/?component=dialog&theme=light');
  await page.getByRole('button', {name: 'Rename view'}).click();
  const panel = page.getByRole('dialog');
  const background = () => panel.evaluate(el => getComputedStyle(el).backgroundColor);
  const accent = () => panel.locator('[type=submit]').evaluate(el => getComputedStyle(el).backgroundColor);
  const paper = await background();
  const orange = await accent();
  await page.evaluate(() => { document.documentElement.dataset.primerTheme = 'dark' });
  expect(await background()).not.toBe(paper);
  await page.evaluate(() => { document.documentElement.dataset.primerAccent = 'violet' });
  expect(await accent()).not.toBe(orange);
  await accessible(page);
});

test('standalone review copy works without any network assets', async ({page}) => {
  const requests: string[] = [];
  await page.route('**/*', route => {
    if (route.request().isNavigationRequest()) return route.continue();
    requests.push(route.request().url());
    return route.abort();
  });
  await page.goto('./examples/Primer-Workspace.html');
  await page.getByRole('searchbox').fill('lantern');
  await expect(page.getByRole('status')).toHaveText('1 record');
  await page.getByRole('button', {name: 'Lantern Hosting', exact: true}).click();
  await expect(page.getByRole('dialog')).toHaveAccessibleName('Edit record');
  expect(requests).toEqual([]);
});

test('closed Web overlays let the workspace own the shortcut, open overlays keep it', async ({page}) => {
  await page.goto('./preview/?component=workspace');
  const commands = page.getByRole('button', {name: 'Commands'});
  await commands.focus();
  // Match the Web wrappers after binding. Their roles remain present before and after toggle.
  await page.evaluate(() => {
    for (const role of ['menu', 'dialog']) {
      const panel = document.createElement('div');
      panel.popover = 'auto';
      panel.role = role;
      panel.textContent = 'Test overlay';
      panel.tabIndex = -1;
      panel.id = 'overlay-' + role;
      document.body.append(panel);
    }
  });
  const palette = page.getByRole('combobox', {name: 'Find a command'});
  for (const role of ['menu', 'dialog']) {
    const panel = page.locator('#overlay-' + role);
    await panel.evaluate(node => { (node as HTMLElement).showPopover(); (node as HTMLElement).focus(); });
    await expect(panel).toBeVisible();
    await page.keyboard.press('Control+k');
    await expect(palette).toHaveCount(0);
    await expect(panel).toBeFocused();
    await panel.evaluate(node => (node as HTMLElement).hidePopover());
    await commands.focus();
    await page.keyboard.press('Control+k');
    await expect(palette).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(palette).toHaveCount(0);
  }
  await page.getByRole('searchbox').focus();
  await page.keyboard.press('Control+k');
  await expect(palette).toHaveCount(0);
});
