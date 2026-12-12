import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {copyFile, mkdir, mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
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

test('Pages checks verify the published deployment prefix and reject shadowed redirects', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'primer-pages-'));
  t.after(() => rm(dir, {recursive: true, force: true}));
  for (const subdir of ['catalog', 'scripts', 'site']) await mkdir(join(dir, subdir));
  for (const file of ['catalog/redirects.txt', 'scripts/check-site.mjs']) {
    await copyFile(new URL('../' + file, import.meta.url), join(dir, file));
  }
  const check = base => spawnSync(process.execPath, ['scripts/check-site.mjs'], {
    cwd: dir, env: {...process.env, PRIMER_SITE_BASE: base}, encoding: 'utf8',
  });
  const rules = await readFile(join(dir, 'catalog/redirects.txt'), 'utf8');
  const published = join(dir, 'site/_redirects');
  await writeFile(join(dir, 'site/index.html'), '<a href="./">Home</a>');
  await writeFile(published, rules);
  const root = check('/');
  assert.equal(root.status, 0, root.stderr);
  assert.match(check('/primer/').stderr, /expected \/primer\/tally-manifesto/);

  await writeFile(published, rules.replace(/^\//gm, '/primer/'));
  const production = check('/primer/');
  assert.equal(production.status, 0, production.stderr);
  assert.match(check('/primer/mr-33/').stderr, /expected \/primer\/mr-33\/tally-manifesto/);

  await writeFile(published, rules.replace(/^\//gm, '/primer/mr-33/'));
  const preview = check('/primer/mr-33');
  assert.equal(preview.status, 0, preview.stderr);
  await writeFile(join(dir, 'site/index.html'), '<a href="/">Home</a>');
  assert.match(check('/primer/mr-33/').stderr, /outside base/);
  await writeFile(join(dir, 'site/task-manifesto.html'), 'Outdated page');
  assert.match(check('/primer/mr-33/').stderr, /shadows \/primer\/mr-33\/task-manifesto/);
});
