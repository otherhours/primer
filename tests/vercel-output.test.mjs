import test from 'node:test';
import assert from 'node:assert/strict';
import {access, mkdir, mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {packageVercelOutput} from '../scripts/vercel-output.mjs';
import {componentHeaderRules} from '../scripts/hosting.mjs';

test('repackaging publishes one complete static build and drops stale assets', async t => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'primer-vercel-'));
  t.after(() => rm(root, {recursive: true, force: true}));
  const site = path.join(root, 'site');
  const output = path.join(root, '.vercel/output');
  await mkdir(site);
  await writeFile(path.join(site, 'index.html'), '<h1>First build</h1>');
  await writeFile(path.join(site, 'old.css'), 'body {}');
  await writeFile(path.join(root, '.env.local'), 'PRIVATE_VALUE=excluded');
  await packageVercelOutput({site, output});
  await rm(path.join(site, 'old.css'));
  await writeFile(path.join(site, 'index.html'), '<h1>Second build</h1>');
  await packageVercelOutput({site, output});
  assert.equal(await readFile(path.join(output, 'static/index.html'), 'utf8'), '<h1>Second build</h1>');
  assert.equal(JSON.parse(await readFile(path.join(output, 'config.json'), 'utf8')).version, 3);
  await assert.rejects(access(path.join(output, 'static/old.css')));
  await assert.rejects(access(path.join(output, 'static/.env.local')));
});

test('normal and prebuilt deployment paths apply the same release caching policy', async t => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'primer-caching-'));
  t.after(() => rm(root, {recursive: true, force: true}));
  const site = path.join(root, 'site');
  const output = path.join(root, 'output');
  await mkdir(site);
  await writeFile(path.join(site, 'index.html'), '<h1>Primer</h1>');
  await packageVercelOutput({site, output});
  const {routes} = JSON.parse(await readFile(path.join(output, 'config.json'), 'utf8'));
  const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
  assert.deepEqual(config.headers, componentHeaderRules);
  for (const pathname of ['/channels/0.3/primer.js', '/releases/0.3.0/primer-elements.js', '/development/current/primer-components.css']) {
    const normal = config.headers.find(rule => new RegExp(`^${rule.source}$`).test(pathname));
    const prebuilt = routes.find(route => route.src && new RegExp(route.src).test(pathname));
    assert.deepEqual(prebuilt.headers, Object.fromEntries(normal.headers.map(({key, value}) => [key, value])));
    assert.equal(prebuilt.continue, true);
  }
  assert.equal(componentHeaderRules.find(rule => rule.source.startsWith('/channels')).headers[0].value, 'public, max-age=0, must-revalidate');
  assert.ok(componentHeaderRules.find(rule => rule.source.startsWith('/releases')).headers[0].value.includes('immutable'));
  assert.equal(routes.at(-1).handle, 'filesystem');
});

test('old manifesto bookmarks redirect directly to the personal site without capturing other pages', async t => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'primer-redirects-'));
  t.after(() => rm(root, {recursive: true, force: true}));
  const site = path.join(root, 'site');
  const output = path.join(root, 'output');
  await mkdir(site);
  await writeFile(path.join(site, 'index.html'), '<h1>Primer</h1>');
  await packageVercelOutput({site, output});
  const {routes} = JSON.parse(await readFile(path.join(output, 'config.json'), 'utf8'));
  const matchingRoute = pathname => routes.find(route => route.src && new RegExp(route.src).test(pathname));
  for (const [slug, destination] of [
    ['tally-manifesto', 'https://hyugin.com/manifestos/tasks/'],
    ['task-manifesto', 'https://hyugin.com/manifestos/tasks/'],
    ['notes-manifesto', 'https://hyugin.com/manifestos/notes/'],
  ]) {
    for (const suffix of ['', '/']) {
      const route = matchingRoute(`/${slug}${suffix}`);
      assert.equal(route.status, 301);
      assert.equal(route.headers.Location, destination);
    }
    assert.equal(matchingRoute(`/${slug}/other-page/`), undefined);
  }
  assert.equal(matchingRoute('/studies/'), undefined);
  assert.equal(routes.at(-1).handle, 'filesystem');
});

test('an absent site build leaves the previous package intact', async t => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'primer-vercel-'));
  t.after(() => rm(root, {recursive: true, force: true}));
  const output = path.join(root, '.vercel/output');
  await mkdir(output, {recursive: true});
  await writeFile(path.join(output, 'previous'), 'retain');
  await assert.rejects(packageVercelOutput({site: path.join(root, 'missing'), output}), {code: 'ENOENT'});
  assert.equal(await readFile(path.join(output, 'previous'), 'utf8'), 'retain');
});
