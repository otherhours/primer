import {test, expect} from '@playwright/test';

test('the delivered guide downloads its kit and opens the independent reader', async ({page, request}) => {
  await page.goto('/guides/agent-kit/');
  const url = await page.getByRole('link', {name: /Download the kit/}).getAttribute('href');
  const archive = await request.get(new URL(url, page.url()).href);
  expect(archive.ok()).toBeTruthy();
  expect((await archive.body()).subarray(0, 4)).toEqual(Buffer.from([0x50, 0x4b, 3, 4]));
  await page.getByRole('link', {name: 'Open Fieldpost'}).click();
  await expect(page.getByRole('heading', {name: 'Inbox', exact: true})).toBeVisible();
});

for (const profile of [
  {name: 'desktop', width: 1440, height: 900, readingWidth: 660, colorScheme: 'dark'},
  {name: 'phone', width: 390, height: 844, readingWidth: 350, colorScheme: 'light'},
]) {
  test(`a reader can filter, save and return on ${profile.name}`, async ({page}) => {
    await page.setViewportSize({width: profile.width, height: profile.height});
    await page.emulateMedia({colorScheme: profile.colorScheme});
    await page.goto('/examples/news-reader/index.html');
    if (profile.name === 'desktop') {
      expect(Math.round((await page.locator('aside').boundingBox()).width)).toBe(272);
    }
    const search = page.getByRole('searchbox', {name: 'Search'});
    await search.fill('no match for this story');
    await expect(page.getByRole('heading', {name: 'No matching stories'})).toBeVisible();
    await page.getByRole('button', {name: 'Clear filters'}).click();
    await page.getByRole('combobox', {name: 'Section'}).selectOption('Waterfront');
    const story = page.getByRole('link', {name: /The tide board at Heron Steps/});
    await story.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', {name: 'The tide board at Heron Steps'})).toBeFocused();
    const prose = page.locator('#prose');
    expect(Math.round((await prose.boundingBox()).width)).toBe(profile.readingWidth);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(profile.width);
    const bookmark = page.getByRole('button', {name: 'Save “The tide board at Heron Steps”'});
    await bookmark.click();
    await expect(bookmark).toHaveAttribute('aria-pressed', 'true');
    await page.locator('#back').click();
    await expect(story).toBeFocused();
    await expect(page.getByRole('combobox', {name: 'Section'})).toHaveValue('Waterfront');
    await page.reload();
    await page.getByRole('link', {name: /^Saved/}).click();
    await expect(story).toBeVisible();
  });
}
