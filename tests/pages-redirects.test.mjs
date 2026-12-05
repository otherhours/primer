import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';

test('legacy manifesto bookmarks have exact permanent Pages redirects', async () => {
  const rules = await readFile(new URL('../catalog/redirects.txt', import.meta.url), 'utf8');
  const expected = new Set();
  for (const [slug, destination] of [
    ['tally-manifesto', 'tasks'], ['task-manifesto', 'tasks'], ['notes-manifesto', 'notes'],
  ]) {
    for (const suffix of ['', '/']) {
      expected.add(`/${slug}${suffix} https://hyugin.com/manifestos/${destination}/ 301`);
    }
  }
  assert.deepEqual(new Set(rules.trim().split('\n')), expected);
});
