import test from 'node:test';
import assert from 'node:assert/strict';
import {access, mkdir, mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {packageVercelOutput} from '../scripts/vercel-output.mjs';
import {buildOutputRoutes, componentHeaderRules} from '../scripts/hosting.mjs';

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
  assert.deepEqual(JSON.parse(await readFile(path.join(output, 'config.json'), 'utf8')), {version: 3, routes: buildOutputRoutes()});
  await assert.rejects(access(path.join(output, 'static/old.css')));
  await assert.rejects(access(path.join(output, 'static/.env.local')));
});

test('normal and prebuilt deployment paths apply the same release caching policy', async () => {
  const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
  assert.deepEqual(config.headers, componentHeaderRules);
  assert.equal(componentHeaderRules.find(rule => rule.source.startsWith('/channels')).headers[0].value, 'public, max-age=0, must-revalidate');
  assert.ok(componentHeaderRules.find(rule => rule.source.startsWith('/releases')).headers[0].value.includes('immutable'));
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
