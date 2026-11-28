import {test, expect} from '@playwright/test';

test('the adoption guide links to a downloadable design kit', async ({page, request}) => {
  await page.goto('/guides/agent-kit/');
  const url = await page.getByRole('link', {name: /Download the kit/}).getAttribute('href');
  const archive = await request.get(new URL(url, page.url()).href);
  expect(archive.ok()).toBeTruthy();
  expect((await archive.body()).subarray(0, 4)).toEqual(Buffer.from([0x50, 0x4b, 3, 4]));
});
