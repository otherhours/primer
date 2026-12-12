import { expect, test, type Page } from '@playwright/test';

async function copySnippet(page: Page, language: string) {
  const block = page.locator(`main .expressive-code:has(pre[data-language="${language}"])`);
  const code = (await block.locator('pre .ec-line .code').allTextContents()).join('\n');
  await block.getByRole('button', { name: 'Copy to clipboard' }).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(code);
  return code;
}

test('copied native examples compose into a working form with only Primer CSS', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 320, height: 700 });
  const snippets: string[] = [];
  for (const slug of ['input', 'select', 'button']) {
    await page.goto(`./components/${slug}/`);
    await page.getByRole('link', { name: 'See the native HTML example' }).click();
    await expect(page).toHaveURL(/#native-html-example$/);
    await expect(page.locator('#native-html-example')).toBeInViewport();
    await expect(page.getByRole('main').getByRole('link', { name: 'Primer CSS', exact: true }))
      .toHaveAttribute('href', /guides\/web\/#use-the-foundations$/);
    snippets.push(await copySnippet(page, 'html'));
  }

  // A fresh document excludes the catalog's styles, listeners and registry code.
  await page.route('./native.html', route => route.fulfill({
    contentType: 'text/html',
    body: `<!doctype html><html lang="en" data-primer-theme="system">
      <link rel="stylesheet" href="./dist/tokens.css">
      <link rel="stylesheet" href="./styles/type.css">
      <link rel="stylesheet" href="./styles/controls.css">
      <body class="primer"><form class="primer-group">${snippets.join('\n')}</form></body></html>`,
  }));
  await page.goto('./native.html');
  const name = page.getByRole('textbox', { name: 'Document name (required)' });
  const range = page.getByRole('combobox', { name: 'Date range' });
  const pin = page.getByRole('button', { name: 'Pin item' });
  await expect(name).toHaveAccessibleDescription(/recognize in your document list/);
  await name.fill('   ');
  expect(await name.evaluate(node => node.matches(':invalid'))).toBe(true);
  await name.fill('Travel expenses');
  expect(await name.evaluate(node => node.matches(':valid'))).toBe(true);
  await expect(range).toHaveValue('month');
  await range.selectOption('year');
  await pin.press('Space');
  await expect(pin).toBeFocused();
  await expect(pin).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('Pinned', { exact: true })).toBeVisible();
  await pin.press('Enter');
  await expect(pin).toHaveAttribute('aria-pressed', 'false');
  expect(await page.locator('form').evaluate(form => Object.fromEntries(new FormData(form as HTMLFormElement))))
    .toEqual({ 'document-name': 'Travel expenses', range: 'year' });
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await expect(page.locator('html')).toHaveCSS('color-scheme', scheme);
    await expect(range).toHaveCSS('background-color', await name.evaluate(el => getComputedStyle(el).backgroundColor));
    for (const control of [pin, name, range]) {
      await expect(control).toHaveCSS('min-height', '44px');
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test('the Web guide registers every installed element including Dialog', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('./guides/web-components/#install-individual-controls-with-shadcn');
  const setup = await copySnippet(page, 'js');
  expect(setup).toContain("import './components/ui/primer-web/foundation.css'");
  // Plain HTML loads CSS through a link and the same modules from the static starter.
  const modules = setup.replace("import './components/ui/primer-web/foundation.css'", '')
    .replaceAll('./components/ui/primer-web/', './web/');
  await page.route('./web-host.html', route => route.fulfill({
    contentType: 'text/html',
    body: `<!doctype html><html lang="en" data-primer-theme="system">
      <link rel="stylesheet" href="./web/foundation.css">
      <script type="module">${modules}</script>
      <body class="primer"><primer-dialog>
        <button type="button">Open view</button>
        <dialog aria-label="Review view"><button type="button" data-primer-close>Done</button></dialog>
      </primer-dialog></body></html>`,
  }));
  await page.goto('./web-host.html');
  const trigger = page.getByRole('button', { name: 'Open view' });
  await trigger.press('Enter');
  await expect(page.getByRole('dialog', { name: 'Review view' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  for (const tag of ['primer-popover', 'primer-dropdown-menu']) {
    expect(await page.evaluate(tag => !!customElements.get(tag), tag)).toBe(true);
  }
});
