import {test, expect} from '@playwright/test';
import {fileURLToPath, pathToFileURL} from 'node:url';

const fixture = '/fixtures/react.html';
const background = badge => badge.evaluate(element => getComputedStyle(element.shadowRoot.querySelector('[part="label"]')).backgroundColor);
const waitForReact = page => expect(page.locator('main')).toHaveAttribute('data-primer-state', 'ready');

test('hosted development loader supplies one matching styled reactive badge', async ({page, request, browser}, testInfo) => {
  const requests = [];
  const errors = [];
  page.on('request', item => requests.push(item.url()));
  page.on('pageerror', error => errors.push(error.message));
  const manifestResponse = await request.get('/development/current/manifest.json');
  expect(manifestResponse.headers()['cache-control']).toBe('no-store');
  const manifest = await manifestResponse.json();
  const js = await request.get('/development/current/primer-elements.js');
  expect(js.headers()['content-type']).toContain('javascript');
  const css = await request.get('/development/current/primer-components.css');
  expect(css.headers()['content-type']).toContain('text/css');
  await page.goto('/examples/elements.html');
  await expect(page.locator('#load-state')).toContainText(`Primer ready ${manifest.version}`);
  const badge = page.locator('primer-badge');
  await expect(badge).toBeVisible();
  await expect(badge).toHaveText('Ready');
  const dark = await background(badge);
  expect(dark).not.toBe('rgba(0, 0, 0, 0)');
  await page.getByRole('combobox', {name: 'Theme', exact: true}).selectOption('light');
  await expect.poll(() => background(badge)).not.toBe(dark);
  await page.getByRole('combobox', {name: 'Tone', exact: true}).selectOption('accent');
  await expect(badge).toHaveAttribute('tone', 'accent');
  const accent = await background(badge);
  await page.getByRole('combobox', {name: 'Tone', exact: true}).selectOption('critical');
  await expect.poll(() => background(badge)).not.toBe(accent);
  const identity = await page.evaluate(() => ({version: window.PrimerRuntime.version, buildId: window.PrimerRuntime.buildId, status: window.Primer.status}));
  expect(identity).toEqual({version: manifest.version, buildId: manifest.buildId, status: 'ready'});
  expect(requests.some(url => url.endsWith('/primer-elements.js'))).toBe(true);
  expect(requests.some(url => url.endsWith('/primer-components.css'))).toBe(true);
  expect(errors).toEqual([]);
  testInfo.annotations.push({type: 'browser', description: `${testInfo.project.name} ${browser.version()}`});
  console.log(`Verified ${testInfo.project.name} ${browser.version()}`);
  await page.screenshot({path: testInfo.outputPath('hosted-badge.png')});
});

test('public example ignores an untrusted loader query and loads its own Primer', async ({page}) => {
  const externalRequests = [];
  page.on('request', request => { if (new URL(request.url()).hostname === 'untrusted.invalid') externalRequests.push(request.url()); });
  await page.route('http://untrusted.invalid/**', route => route.abort());
  await page.goto(`/examples/elements.html?loader=${encodeURIComponent('http://untrusted.invalid/primer.js')}`);
  await expect(page.locator('#load-state')).toContainText('Primer ready');
  await expect(page.locator('#badge')).toBeVisible();
  expect(await page.evaluate(() => window.Primer.status)).toBe('ready');
  expect(externalRequests).toEqual([]);
});

test('app theme declared before delayed hosted CSS wins and instance overrides stay local', async ({page}) => {
  let releaseStyle;
  const gate = new Promise(resolve => { releaseStyle = resolve; });
  await page.route('**/primer-components.css', async route => { await gate; await route.continue(); });
  await page.route('**/examples/elements.html', async route => {
    const response = await route.fetch();
    const source = await response.text();
    const html = source
      .replace('</head>', '<style id="app-theme-override">.primer-components { --primer-color-background-strong: rgb(12, 34, 56); } #badge { --primer-color-background-strong: rgb(65, 43, 21); }</style></head>')
      .replace('</primer-badge>', '</primer-badge><primer-badge id="sibling">Sibling status</primer-badge>');
    await route.fulfill({response, body: html});
  });
  await page.goto('/examples/elements.html', {waitUntil: 'domcontentloaded'});
  await expect.poll(() => page.evaluate(() => Boolean(customElements.get('primer-badge')))).toBe(true);
  const badge = page.locator('#badge');
  const sibling = page.locator('#sibling');
  await expect.poll(() => background(badge)).toBe('rgb(65, 43, 21)');
  await expect.poll(() => background(sibling)).toBe('rgb(12, 34, 56)');
  expect(await page.evaluate(() => Boolean(document.querySelector('#app-theme-override').compareDocumentPosition(document.querySelector('link[href$="primer-components.css"]')) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
  releaseStyle();
  await expect(page.locator('#load-state')).toContainText('Primer ready');
  await expect.poll(() => background(badge)).toBe('rgb(65, 43, 21)');
  await expect.poll(() => background(sibling)).toBe('rgb(12, 34, 56)');
  await badge.evaluate(element => element.style.setProperty('--primer-color-background-strong', 'rgb(90, 70, 50)'));
  await expect.poll(() => background(badge)).toBe('rgb(90, 70, 50)');
  expect(await background(sibling)).toBe('rgb(12, 34, 56)');
});

test('React app remains usable while CSS is delayed and updates the badge after readiness', async ({page}) => {
  let releaseStyle;
  const gate = new Promise(resolve => { releaseStyle = resolve; });
  await page.route('**/primer-components.css', async route => { await gate; await route.continue(); });
  await page.goto(`${fixture}?timeout=5000`, {waitUntil: 'domcontentloaded'});
  await expect(page.getByTestId('native-fallback')).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.Primer?.status)).toBe('loading');
  await page.getByRole('button', {name: 'Keep using app'}).click();
  await expect(page.getByTestId('app-actions')).toHaveText('App actions: 1');
  await page.getByRole('combobox', {name: 'Badge tone', exact: true}).selectOption('accent');
  await expect(page.locator('primer-badge')).toHaveCount(0);
  releaseStyle();
  await waitForReact(page);
  const badge = page.getByTestId('react-badge');
  await expect(badge).toHaveAttribute('tone', 'accent');
  await expect(page.getByTestId('native-fallback')).toHaveCount(0);
  const accent = await background(badge);
  await page.getByRole('combobox', {name: 'Badge tone', exact: true}).selectOption('critical');
  await expect(badge).toHaveAttribute('tone', 'critical');
  await expect.poll(() => background(badge)).not.toBe(accent);
});

for (const [asset, message] of [['primer-components.css', 'stylesheet'], ['primer-elements.js', 'runtime']]) {
  test(`blocked ${asset} keeps the React native fallback and app usable`, async ({page}) => {
    await page.route(`**/${asset}`, route => route.abort());
    await page.goto(fixture);
    await expect(page.locator('main')).toHaveAttribute('data-primer-state', 'failed');
    await expect(page.getByTestId('native-fallback')).toBeVisible();
    await expect(page.locator('primer-badge')).toHaveCount(0);
    await page.getByRole('button', {name: 'Keep using app'}).click();
    await expect(page.getByTestId('app-actions')).toHaveText('App actions: 1');
    expect(await page.evaluate(() => window.Primer.error.message)).toContain(message);
  });
}

test('blocked initial loader never assumes a global and keeps the app usable', async ({page}) => {
  await page.route('**/primer.js', route => route.abort());
  await page.goto(fixture);
  await expect(page.locator('main')).toHaveAttribute('data-primer-state', 'failed');
  await expect(page.getByTestId('native-fallback')).toBeVisible();
  expect(await page.evaluate(() => window.Primer)).toBeUndefined();
  await page.getByRole('button', {name: 'Keep using app'}).click();
  await expect(page.getByTestId('app-actions')).toHaveText('App actions: 1');
});

test('a late successful runtime does not replace a fallback after the app deadline', async ({page}) => {
  await page.route('**/primer-components.css', async route => {
    await new Promise(resolve => setTimeout(resolve, 500));
    await route.continue();
  });
  await page.goto(`${fixture}?timeout=100`, {waitUntil: 'domcontentloaded'});
  await expect(page.locator('main')).toHaveAttribute('data-primer-state', 'failed');
  await expect.poll(() => page.evaluate(() => window.Primer?.status)).toBe('ready');
  await expect(page.getByTestId('native-fallback')).toBeVisible();
  await expect(page.locator('primer-badge')).toHaveCount(0);
  await page.getByRole('combobox', {name: 'Badge tone', exact: true}).selectOption('critical');
  await page.getByRole('button', {name: 'Keep using app'}).click();
  await expect(page.getByTestId('app-actions')).toHaveText('App actions: 1');
});

test('same runtime is safe twice and a genuinely rebuilt conflicting version is diagnosed', async ({page}) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(fixture);
  await waitForReact(page);
  await page.evaluate(() => { window.firstBadgeDefinition = customElements.get('primer-badge'); window.firstRuntime = window.PrimerRuntime; });
  await page.addScriptTag({url: '/development/current/primer-elements.js'});
  expect(errors).toEqual([]);
  await page.addScriptTag({url: '/fixtures/different-runtime.js'});
  await expect.poll(() => errors.length).toBe(1);
  expect(errors[0]).toMatch(/already loaded|different Primer build/);
  expect(await page.evaluate(() => customElements.get('primer-badge') === window.firstBadgeDefinition && window.PrimerRuntime === window.firstRuntime)).toBe(true);
  await expect(page.getByTestId('react-badge')).toHaveText('Working');
});

test('cross-origin subdirectory loader resolves CSS and runtime against its own host', async ({page}) => {
  const requests = [];
  page.on('request', request => requests.push(request.url()));
  const host = 'http://127.0.0.1:4392';
  const loader = `${host}/mounted/development/current/primer.js`;
  await page.goto(`${fixture}?loader=${encodeURIComponent(loader)}`);
  await waitForReact(page);
  expect(requests).toContain(`${host}/mounted/development/current/primer-components.css`);
  expect(requests).toContain(`${host}/mounted/development/current/primer-elements.js`);
  expect(requests.filter(url => /primer-(?:components\.css|elements\.js)$/.test(url)).every(url => url.startsWith(host))).toBe(true);
  expect(await background(page.getByTestId('react-badge'))).not.toBe('rgba(0, 0, 0, 0)');
});

test('actual file URL loads the classic runtime and theme without network access', async ({page}) => {
  const network = [];
  page.on('request', request => { if (/^https?:/.test(request.url())) network.push(request.url()); });
  const filename = fileURLToPath(new URL('../../examples/elements-offline.html', import.meta.url));
  await page.goto(pathToFileURL(filename).href);
  const badge = page.locator('primer-badge');
  await expect(badge).toHaveText('Available offline');
  await expect.poll(() => page.evaluate(() => Boolean(customElements.get('primer-badge')))).toBe(true);
  const accent = await background(badge);
  expect(accent).not.toBe('rgba(0, 0, 0, 0)');
  await page.getByRole('button', {name: 'Mark critical'}).click();
  await expect.poll(() => background(badge)).not.toBe(accent);
  expect(await page.evaluate(() => window.Primer)).toBeUndefined();
  expect(network).toEqual([]);
});
