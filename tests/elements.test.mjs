import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import {buildElements, componentStyles, root} from '../scripts/build-elements.mjs';
import {compile} from '../scripts/tokens/index.mjs';

test('browser release artifacts are self-contained, reproducible, and carry a real API inventory', async t => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'primer-elements-'));
  t.after(() => rm(directory, {recursive: true, force: true}));
  const first = await buildElements({directory, version: '0.3.0-dev.test'});
  new vm.Script(first.files['primer-elements.js']);
  assert.match(first.files['primer-elements.js'], /BSD 3-Clause License/);
  assert.match(first.files['primer-elements.js'], /Copyright \(c\) 2017 Google LLC/);
  assert.doesNotMatch(first.files['primer-elements.js'], /\bimport\s*\(|\bfrom\s*['"]lit/);
  assert.deepEqual((await buildElements({directory, version: '0.3.0-dev.test', check: true})).files, first.files);
  const metadata = JSON.parse(first.files['custom-elements.json']);
  assert.equal(metadata.modules[0].declarations[0].tagName, 'primer-badge');
  assert.equal(JSON.parse(first.files['build.json']).development, true);
  await writeFile(path.join(directory, 'primer-components.css'), 'stale');
  await assert.rejects(buildElements({directory, version: '0.3.0-dev.test', check: true}), /Stale component artifact/);
});

test('scoped themes resolve canonical semantic values without global resets or private palette aliases', () => {
  const model = compile().model;
  const css = componentStyles(model);
  assert.doesNotMatch(css, /(?:^|\n)\s*(?::root|body)(?:\s|,|\{)|--primer-palette-|\[object Object\]|undefined/);
  assert.match(css, /--primer-motion-easing-base: cubic-bezier\(/);
  assert.match(css, /\.primer-components\[data-primer-theme="light"\]/);
  assert.match(css, /:where\(\.primer-components/);
  const text = model.emitted.themed.find(token => token.path === 'color.text.base');
  assert.ok(css.includes(`--primer-color-text-base: ${text.json.light};`));
  assert.ok(css.includes(`--primer-color-text-base: ${text.json.dark};`));
});

test('release candidate metadata is distinct from mutable development snapshots', async t => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'primer-rc-elements-'));
  t.after(() => rm(directory, {recursive: true, force: true}));
  const result = await buildElements({directory, version: '0.3.0-rc.1'});
  assert.equal(JSON.parse(result.files['build.json']).development, false);
});

test('consumer declarations typecheck in isolation without Lit or a Primer install', async t => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'primer-consumer-'));
  t.after(() => rm(directory, {recursive: true, force: true}));
  await writeFile(path.join(directory, 'primer-elements.d.ts'), await readFile(path.join(root, 'src/elements/public.d.ts')));
  const source = path.join(directory, 'consumer.ts');
  await writeFile(source, `import type {PrimerBadgeElement} from './primer-elements';
const badge: PrimerBadgeElement = document.createElement('primer-badge');
badge.tone = 'accent';
// @ts-expect-error Unknown public tone must be rejected.
badge.tone = 'random';
window.Primer?.ready.then(({version, buildId}) => console.log(version, buildId));
const state: 'loading' | 'ready' | 'failed' | undefined = window.Primer?.status;
console.log(state, window.Primer?.error);
`);
  execFileSync(process.execPath, [path.join(root, 'node_modules/typescript/bin/tsc'), '--noEmit', '--strict', '--skipLibCheck', 'false', '--lib', 'es2022,dom', '--module', 'esnext', '--moduleResolution', 'bundler', source], {stdio: 'pipe'});
});
