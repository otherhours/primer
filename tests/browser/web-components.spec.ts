import {expect, test} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

for (const host of ['web-preview', 'web-react']) {
  test.describe(host, () => {
    test.beforeEach(async ({page}) => {
      await page.goto(`./${host}/`);
    });

    test('the modal retains focus, supports cancellation and returns to its trigger', async ({page}) => {
      const trigger = page.locator('primer-dialog > button');
      const dialog = page.locator('primer-dialog > dialog');
      const field = dialog.getByRole('textbox');
      const cancel = dialog.getByRole('button', {name: 'Cancel'});
      await expect(dialog).toBeHidden();
      await trigger.press('Enter');
      await expect(page.locator('dialog:modal')).toHaveAccessibleName(/\S/);
      await expect(field).toBeFocused();
      await page.keyboard.press('Shift+Tab');
      await expect(cancel).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(field).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await expect(trigger).toBeFocused();
      await trigger.click();
      await cancel.click();
      await expect(dialog).toBeHidden();
      await expect(trigger).toBeFocused();
      await trigger.click();
      await field.fill('Expenses');
      await dialog.getByRole('button', {name: 'Save name'}).click();
      await expect(dialog).toBeHidden();
      await expect(trigger).toBeFocused();
    });

    test('the native field contributes one enabled value and supports reset', async ({page}) => {
      await page.locator('primer-dialog > button').click();
      const form = page.locator('primer-dialog form');
      const field = form.getByRole('textbox', {name: 'View name'});
      const names = () => form.evaluate(el => new FormData(el as HTMLFormElement).getAll('name'));
      await field.fill('April travel');
      expect(await names()).toEqual(['April travel']);
      await field.evaluate(el => (el as HTMLInputElement).disabled = true);
      expect(await names()).toEqual([]);
      await field.evaluate(el => (el as HTMLInputElement).disabled = false);
      await form.evaluate(el => (el as HTMLFormElement).reset());
      await expect(field).toHaveValue('Project expenses');
    });

    test('details dismiss on Escape, explicit close or an outside interaction', async ({page}) => {
      const trigger = page.locator('primer-popover > button');
      const panel = page.locator('primer-popover > [popover]');
      const done = panel.getByRole('button', {name: 'Done'});
      await trigger.press('Space');
      await expect(trigger).toHaveAttribute('aria-expanded', 'true');
      await expect(panel).toHaveRole('dialog');
      await expect(panel).toHaveAccessibleName(/\S/);
      await expect(done).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await trigger.click();
      await done.click();
      await expect(panel).toBeHidden();
      await page.evaluate(() => {
        const next = document.createElement('button');
        next.textContent = 'Outside action';
        Object.assign(next.style, {position: 'fixed', right: '0', bottom: '0'});
        document.body.append(next);
      });
      const next = page.getByRole('button', {name: 'Outside action'});
      await trigger.click();
      await expect(panel).toBeVisible();
      await next.click();
      await expect(panel).toBeHidden();
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await expect(next).toBeFocused();
    });

    test('the menu skips disabled items and delivers actions to the host', async ({page}) => {
      const trigger = page.locator('primer-dropdown-menu > button');
      const menu = page.getByRole('menu');
      const item = (name: string) => menu.getByRole('menuitem', {name, exact: true});
      await trigger.press('ArrowDown');
      await expect(trigger).toHaveAttribute('aria-expanded', 'true');
      await expect(menu).toHaveAccessibleName(/\S/);
      await expect(item('Pin')).toBeFocused();
      await expect(item('Share')).toBeDisabled();
      await page.keyboard.press('ArrowDown');
      await expect(item('Duplicate')).toBeFocused();
      await page.keyboard.press('End');
      await expect(item('Archive')).toBeFocused();
      await page.keyboard.press('Home');
      await expect(item('Pin')).toBeFocused();
      await page.keyboard.press('a');
      await expect(item('Archive')).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await trigger.press('ArrowUp');
      await expect(item('Archive')).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(menu).toBeHidden();
      await expect(page.getByRole('status').filter({hasText: 'Archived'})).toBeVisible();
      await trigger.click();
      await item('Pin').click();
      await expect(menu).toBeHidden();
      await expect(page.getByRole('status').filter({hasText: 'Pinned'})).toBeVisible();
    });
  });
}

test('reconnecting the same menu retains one keyboard handler and a normal Tab exit', async ({page}) => {
  await page.goto('./web-preview/');
  const host = page.locator('primer-dropdown-menu');
  await host.evaluate(element => {
    const parent = element.parentElement!;
    const next = document.createElement('button');
    next.textContent = 'Next control';
    element.remove();
    parent.append(element, next);
  });
  await host.locator(':scope > button').press('ArrowDown');
  await expect(page.getByRole('menuitem', {name: 'Pin'})).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('menuitem', {name: 'Duplicate'})).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('menu')).toBeHidden();
  await expect(page.getByRole('button', {name: 'Next control'})).toBeFocused();
});

for (const theme of ['dark', 'light'] as const) {
  test(`open Web Components are accessible and fit a narrow viewport in ${theme}`, async ({page}) => {
    await page.setViewportSize({width: 320, height: 640});
    await page.emulateMedia({colorScheme: theme, reducedMotion: 'reduce'});
    await page.goto('./web-preview/?theme=system');
    await page.evaluate(() => document.fonts.ready);
    for (const name of ['dialog', 'popover', 'dropdown-menu']) {
      const host = page.locator('primer-' + name);
      const trigger = host.locator(':scope > button');
      const panel = host.locator(name === 'dialog' ? 'dialog' : '[popover]');
      if (name === 'dropdown-menu') {
        // Exercise the upper placement and horizontal correction at the bottom corner.
        await trigger.evaluate(el => {
          Object.assign(el.style, {position: 'fixed', bottom: '0', right: '0'});
        });
        await panel.locator('button').first().evaluate(el => { el.textContent = 'LongName'.repeat(10) });
      }
      await trigger.click();
      await expect(panel).toBeVisible();
      await expect(panel).toHaveCSS('color-scheme', theme);
      await expect.poll(() => panel.evaluate(el => {
        const rect = el.getBoundingClientRect();
        return rect.left >= 0 && rect.top >= 0 && rect.right <= window.innerWidth &&
          rect.bottom <= window.innerHeight && el.scrollWidth <= el.clientWidth;
      })).toBe(true);
      const {violations} = await new AxeBuilder({page}).include('primer-' + name)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      expect(violations.map(v => [v.id, v.nodes.map(n => n.failureSummary)])).toEqual([]);
      await page.keyboard.press('Escape');
      await expect(panel).toBeHidden();
    }
  });
}

test('the catalog switches the example and installer together while keeping the theme', async ({page}) => {
  await page.goto('./components/dialog/');
  const lab = page.locator('[data-lab="dialog"]');
  const implementation = lab.getByRole('combobox', {name: 'Implementation'});
  const frame = lab.locator('iframe').contentFrame();
  // Hold navigation until the second control changes, without relying on network latency.
  let resume!: () => void;
  const gate = new Promise<void>(resolve => { resume = resolve });
  await page.route('**/web-preview/?*', async route => {
    await gate;
    await route.continue();
  });
  await implementation.selectOption('web');
  await lab.getByRole('combobox', {name: 'Theme'}).selectOption('dark');
  resume();
  await expect(lab.getByText('npx shadcn@4.21.1 add @primer-web/dialog', {exact: true})).toBeVisible();
  await frame.locator('primer-dialog > button').press('Enter');
  await expect(frame.locator('dialog:modal')).toHaveCSS('color-scheme', 'dark');
  await implementation.selectOption('react');
  await expect(lab.getByText('npx shadcn@4.21.1 add @primer/dialog @primer/button @primer/input', {exact: true})).toBeVisible();
  await expect(frame.getByRole('button', {name: 'Rename view'})).toBeVisible();
  await expect(frame.locator('primer-dialog')).toHaveCount(0);
  await expect(frame.locator('html')).toHaveAttribute('data-primer-theme', 'dark');
});

test('the host owns validation, guarded cancellation and the saved view name', async ({page}) => {
  await page.goto('./web-preview/');
  const opener = page.locator('primer-dialog > button');
  const dialog = page.locator('primer-dialog > dialog');
  const input = dialog.getByLabel('View name');
  await opener.click();
  await input.fill('');
  await dialog.getByRole('button', {name: 'Save name'}).click();
  await expect(dialog).toBeVisible();
  await input.fill('Draft');
  await dialog.evaluate(node => node.addEventListener('cancel', event => event.preventDefault(), {once: true}));
  await dialog.getByRole('button', {name: 'Cancel'}).click();
  await expect(input).toHaveValue('Draft');
  await expect(dialog).toBeVisible();
  await page.mouse.click(1, 1);
  await expect(opener).toBeFocused();
  await opener.click();
  await expect(input).toHaveValue('Project expenses');
  await input.fill('April travel');
  await input.press('Enter');
  await expect(opener).toBeFocused();
  await expect(page.getByRole('heading', {name: 'April travel'})).toBeVisible();
  await page.locator('primer-popover > button').click();
  await expect(page.locator('primer-popover [popover]')).toContainText('April travel');
});

test('Escape dismisses the topmost panel inside a modal first', async ({page}) => {
  await page.goto('./web-preview/');
  await page.evaluate(() => document.querySelector('primer-dialog > dialog')!.append(document.querySelector('primer-popover')!));
  const dialog = page.locator('primer-dialog > dialog');
  const detail = page.locator('primer-popover > button');
  await page.locator('primer-dialog > button').click();
  await detail.click();
  await expect(dialog.getByRole('button', {name: 'Done'})).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(detail).toBeFocused();
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('menu updates keep hidden actions out of view and preserve keyboard navigation', async ({page}) => {
  await page.goto('./web-preview/');
  const trigger = page.locator('primer-dropdown-menu > button');
  const panel = page.locator('primer-dropdown-menu > [popover]');
  const pin = panel.getByText('Pin', {exact: true});
  const duplicate = panel.getByText('Duplicate', {exact: true});
  await pin.evaluate(item => item.setAttribute('hidden', ''));
  await trigger.click();
  await expect(pin).toBeHidden();
  await expect(duplicate).toBeFocused();
  await duplicate.evaluate(item => item.setAttribute('disabled', ''));
  const archive = panel.getByRole('menuitem', {name: 'Archive'});
  await expect(archive).toBeFocused();
  await archive.evaluate(item => item.remove());
  await expect(panel).toBeFocused();
  await pin.evaluate(item => item.removeAttribute('hidden'));
  await expect(pin).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
});
