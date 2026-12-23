import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const REVIEW_DIR = fileURLToPath(new URL('../../work/review', import.meta.url));
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] as const;

const AXE_PAGES = [
  { name: 'home', route: './' },
  { name: 'learn-hub', route: './learn/' },
  { name: 'learn-quick-start', route: './learn/quick-start/' },
  { name: 'learn-thinking', route: './learn/thinking-in-primer/' },
  { name: 'learn-surfaces', route: './learn/surfaces-and-layout/' },
  { name: 'learn-keyboard', route: './learn/keyboard-and-focus/' },
  { name: 'learn-patterns', route: './learn/patterns/' },
  { name: 'learn-registry', route: './learn/owning-your-registry/' },
  { name: 'foundations-color', route: './foundations/color/' },
  { name: 'foundations-type', route: './foundations/type/' },
  { name: 'foundations-space', route: './foundations/space/' },
  { name: 'foundations-tokens', route: './foundations/tokens/' },
  { name: 'components-gallery', route: './components/' },
  { name: 'components-button', route: './components/button/' },
  { name: 'components-dialog', route: './components/dialog/' },
  { name: 'components-data-table', route: './components/data-table/' },
  { name: 'components-badge', route: './components/badge/' },
  { name: 'components-command-palette', route: './components/command-palette/' },
  { name: 'registry', route: './registry/' },
  { name: 'not-found', route: './404.html' },
] as const;

const INTENTIONAL_DONT_CONTRAST_EXCLUSIONS: Record<string, string> = {
  'foundations-color': '.compare-panel.is-dont .fnd-vivid-demo',
  'learn-thinking': '.compare-panel.is-dont .raw-demo-box',
};

const CAPTURES: Array<{
  file: string;
  route: string;
  theme: 'dark' | 'light';
  width: number;
  height: number;
  fullPage: boolean;
  openDrawer?: boolean;
  action?: 'dialog-open' | 'search-open' | 'button-focus';
}> = [
  { file: 'home-desktop-dark.png', route: './', theme: 'dark', width: 1440, height: 900, fullPage: true },
  { file: 'home-desktop-light.png', route: './', theme: 'light', width: 1440, height: 900, fullPage: true },
  { file: 'home-fold-1280.png', route: './', theme: 'dark', width: 1280, height: 800, fullPage: false },
  { file: 'home-mobile.png', route: './', theme: 'dark', width: 390, height: 844, fullPage: true },
  { file: 'learn-patterns-dark.png', route: './learn/patterns/', theme: 'dark', width: 1440, height: 900, fullPage: true },
  { file: 'learn-keyboard-dark.png', route: './learn/keyboard-and-focus/', theme: 'dark', width: 1440, height: 900, fullPage: true },
  { file: 'learn-quickstart-dark.png', route: './learn/quick-start/', theme: 'dark', width: 1440, height: 900, fullPage: true },
  { file: 'foundations-color-dark.png', route: './foundations/color/', theme: 'dark', width: 1440, height: 900, fullPage: true },
  { file: 'foundations-color-light.png', route: './foundations/color/', theme: 'light', width: 1440, height: 900, fullPage: true },
  { file: 'foundations-type-dark.png', route: './foundations/type/', theme: 'dark', width: 1440, height: 900, fullPage: true },
  { file: 'components-gallery-dark.png', route: './components/', theme: 'dark', width: 1440, height: 900, fullPage: true },
  { file: 'components-button-dark.png', route: './components/button/', theme: 'dark', width: 1440, height: 900, fullPage: true },
  { file: 'components-button-light.png', route: './components/button/', theme: 'light', width: 1440, height: 900, fullPage: true },
  { file: 'components-dialog-dark.png', route: './components/dialog/', theme: 'dark', width: 1440, height: 900, fullPage: true },
  { file: 'components-data-table-mobile.png', route: './components/data-table/', theme: 'dark', width: 390, height: 844, fullPage: true },
  { file: 'components-badge-dark.png', route: './components/badge/', theme: 'dark', width: 1440, height: 900, fullPage: true },
  { file: 'registry-dark.png', route: './registry/', theme: 'dark', width: 1440, height: 900, fullPage: true },
  {
    file: 'components-mobile-drawer.png',
    route: './components/',
    theme: 'dark',
    width: 390,
    height: 844,
    fullPage: false,
    openDrawer: true,
  },
  {
    file: 'dialog-open-dark.png',
    route: './components/dialog/',
    theme: 'dark',
    width: 1440,
    height: 900,
    fullPage: false,
    action: 'dialog-open',
  },
  {
    file: 'search-open-dark.png',
    route: './',
    theme: 'dark',
    width: 1440,
    height: 900,
    fullPage: false,
    action: 'search-open',
  },
  {
    file: 'button-focus-ring-dark.png',
    route: './components/button/',
    theme: 'dark',
    width: 1440,
    height: 900,
    fullPage: false,
    action: 'button-focus',
  },
  { file: 'learn-surfaces-dark.png', route: './learn/surfaces-and-layout/', theme: 'dark', width: 1440, height: 900, fullPage: true },
  { file: 'foundations-space-dark.png', route: './foundations/space/', theme: 'dark', width: 1440, height: 900, fullPage: true },
  { file: 'foundations-tokens-dark.png', route: './foundations/tokens/', theme: 'dark', width: 1440, height: 900, fullPage: true },
];

async function preparePage(page: Page, route: string, theme: 'dark' | 'light', width: number, height: number) {
  await page.addInitScript(mode => {
    localStorage.setItem('primer:theme', mode);
  }, theme);
  await page.setViewportSize({ width, height });
  await page.goto(route, { waitUntil: 'load' });
  await expect(page.locator('html')).toHaveAttribute('data-primer-theme', theme);
  await page.evaluate(() => document.fonts.ready);

  // Wait for same-origin iframes (if any) to complete loading.
  for (const frame of page.frames()) {
    if (frame === page.mainFrame()) continue;
    await frame.waitForLoadState('load').catch(() => {});
  }
}

function formatViolations(
  violations: Awaited<ReturnType<AxeBuilder['analyze']>>['violations'],
): string {
  return violations
    .map(v => {
      const nodes = v.nodes.slice(0, 5).map(n => `  - ${n.target.join(' ')}: ${n.failureSummary ?? ''}`).join('\n');
      return `[${v.impact ?? 'unknown'}] ${v.id}: ${v.help}\n${nodes}`;
    })
    .join('\n\n');
}

for (const theme of ['dark', 'light'] as const) {
  for (const entry of AXE_PAGES) {
    test(`axe-core (${theme}): ${entry.name}`, async ({ page }) => {
      await preparePage(page, entry.route, theme, 1440, 900);
      const contrastExclude = INTENTIONAL_DONT_CONTRAST_EXCLUSIONS[entry.name];
      if (contrastExclude) {
        const nonContrastResults = await new AxeBuilder({ page })
          .withTags([...AXE_TAGS])
          .disableRules(['color-contrast'])
          .analyze();
        const contrastResults = await new AxeBuilder({ page })
          .withRules(['color-contrast'])
          .exclude(contrastExclude)
          .analyze();
        const violations = [...nonContrastResults.violations, ...contrastResults.violations];
        expect(violations, formatViolations(violations)).toEqual([]);
      } else {
        const results = await new AxeBuilder({ page }).withTags([...AXE_TAGS]).analyze();
        expect(results.violations, formatViolations(results.violations)).toEqual([]);
      }
    });
  }
}

test('prefers-reduced-motion disables shell transitions and triggers SpaceMotionStudio reduced mode', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./foundations/space/', { waitUntil: 'load' });

  await expect(page.locator('.site-nav a').first()).toHaveCSS('transition-property', 'none');
  await expect(page.getByText(/System.*prefers-reduced-motion: reduce.*is active/)).toBeVisible();
  await expect(page.locator('.fnd-track-puck').first()).toHaveCSS('transition-duration', '0s');
});

for (const shot of CAPTURES) {
  test(`capture review screenshot: ${shot.file}`, async ({ page }) => {
    mkdirSync(REVIEW_DIR, { recursive: true });
    await preparePage(page, shot.route, shot.theme, shot.width, shot.height);

    if (shot.openDrawer) {
      await page.getByRole('button', { name: 'Open navigation' }).click();
      await expect(page.locator('#site-sidebar')).toBeVisible();
    }

    if (shot.action === 'dialog-open') {
      await page.locator('astro-island[component-export="DialogFocusDemo"]:not([ssr])').waitFor({ state: 'attached' });
      const dProbe = page.getByRole('region', { name: 'Dialog focus trap probe' });
      await dProbe.getByRole('button', { name: 'Rename view' }).click();
      await expect(dProbe.getByRole('dialog', { name: 'Rename view' })).toBeVisible();
    } else if (shot.action === 'search-open') {
      const indexPromise = page.waitForResponse(
        res => res.url().endsWith('/search-index.json') && res.status() === 200,
      );
      await page.locator('astro-island[component-export="HeaderControls"]:not([ssr])').waitFor({ state: 'attached' });
      await page.keyboard.press('ControlOrMeta+k');
      await indexPromise;
      const dialog = page.getByRole('dialog', { name: 'Search Primer' });
      await expect(dialog).toBeVisible();
      const input = dialog.getByRole('searchbox', { name: 'Search query' });
      await input.fill('dialog');
      await expect(dialog.getByRole('listbox', { name: 'Search results' }).getByRole('option').first()).toBeVisible();
    } else if (shot.action === 'button-focus') {
      await page.locator('astro-island[component-export="ButtonFocusDemo"]:not([ssr])').waitFor({ state: 'attached' });
      const probe = page.getByRole('region', { name: 'Button focus probe' });
      const saveBtn = probe.getByRole('button', { name: 'Save view' });
      await saveBtn.scrollIntoViewIfNeeded();
      await saveBtn.focus();
      await page.keyboard.press('Tab');
      await page.keyboard.press('Shift+Tab');
      await expect(saveBtn).toBeFocused();
      await expect.poll(() => saveBtn.evaluate(el => el.matches(':focus-visible'))).toBe(true);
    }

    await page.screenshot({
      path: path.join(REVIEW_DIR, shot.file),
      fullPage: shot.fullPage,
    });
  });
}
