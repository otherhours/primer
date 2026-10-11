import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile, readdir, stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import vm from 'node:vm';
import {catalogPath, catalogSource} from '../scripts/prototypes.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const {studies} = await import('../prototypes/studies.mjs');

async function htmlFiles(directory) {
  const entries = await readdir(path.join(root, directory), {withFileTypes: true});
  const files = await Promise.all(entries.map(entry => entry.isDirectory()
    ? htmlFiles(path.join(directory, entry.name))
    : entry.name.endsWith('.html') ? [path.join(directory, entry.name)] : []));
  return files.flat();
}

test('library covers every prototype page and each selectable direction', async () => {
  assert.equal(new Set(studies.map(study => study.id)).size, studies.length, 'Bookmark IDs must be unique');
  const destinations = new Set(studies.map(study => study.url.split(/[?#]/)[0]));
  for (const file of (await htmlFiles('prototypes')).filter(file => file !== 'prototypes/index.html')) {
    assert.ok(destinations.has(file), `Missing prototype: ${file}`);
  }
  for (const [file, collection, param] of [
    ['prototypes/workbench/workbench-sunsama.js', 'Daily workbench · Sunsama', 'feature']
  ]) {
    const source = await readFile(path.join(root, file), 'utf8');
    const declaration = source.match(/const (?:directions|features) = (\[[\s\S]*?\n\]);/)[1];
    const allDirections = vm.runInNewContext(declaration);
    const directions = allDirections.filter(direction => !direction.layout);
    const entries = studies.filter(study => study.group === collection);
    assert.equal(entries.length, directions.length);
    for (const direction of directions) {
      assert.ok(entries.some(study => {
        const url = new URL(study.url, pathToFileURL(path.join(root, 'index.html')));
        return (param ? url.searchParams.get(param) : url.hash.slice(1)) === direction.id;
      }), `Missing direction: ${file} / ${direction.id}`);
    }
    for (const direction of allDirections.filter(direction => direction.layout)) {
      const entry = studies.find(study => study.url === `prototypes/${direction.layout}.html`);
      assert.ok(entry, `Missing Today layout: ${direction.layout}`);
      const page = await readFile(path.join(root, entry.url), 'utf8');
      assert.ok(page.includes(`workbench-sunsama.html?feature=${direction.id}`), `Wrong shell route: ${entry.url}`);
    }
    assert.ok(!allDirections.some(direction => ['calendar', 'table'].includes(direction.id)), 'Removed features must not be selectable');
  }
  for (const page of ['index', 'original']) {
    for (const design of ['inline', 'traces', 'ledger']) {
      assert.ok(studies.some(study => study.url === `prototypes/commitments/${page}.html?design=${design}`));
    }
  }
});

test('all library pages and their local resources resolve from file URLs', async () => {
  const visited = new Set();
  async function check(url) {
    url.hash = '';
    url.search = '';
    const file = fileURLToPath(url);
    if (visited.has(file)) return;
    visited.add(file);
    assert.ok(file.startsWith(root), `Resource escapes repository: ${file}`);
    assert.ok((await stat(file)).isFile(), `Missing file: ${file}`);
    if (file === path.join(root, 'index.html') || file === path.join(root, 'prototypes/index.html')) return;
    if (!/\.(html|css|js)$/.test(file)) return;
    const text = await readFile(file, 'utf8');
    if (file.endsWith('.js')) new vm.Script(text, {filename: file});
    const resources = file.endsWith('.html')
      ? [...text.matchAll(/(?:href|src)="([^"]+)"/g)].map(match => match[1])
      : file.endsWith('.css')
        ? [...text.matchAll(/url\(["']?([^"')]+)["']?\)/g)].map(match => match[1])
        : [];
    for (const resource of resources) {
      if (/^(?:https?:|data:|mailto:|#)/.test(resource)) continue;
      assert.ok(!resource.startsWith('/'), `Server-only path in ${path.relative(root, file)}: ${resource}`);
      await check(new URL(resource, url));
    }
  }

  for (const study of studies) {
    await check(new URL(study.url, pathToFileURL(path.join(root, 'index.html'))));
  }
});

test('browser catalog matches the study registry', async () => {
  assert.equal(await readFile(catalogPath, 'utf8'), catalogSource());
  const shell = await readFile(path.join(root, 'index.html'), 'utf8');
  for (const resource of ['dist/tokens.css', 'styles/type.css', 'prototypes/library.css', 'prototypes/catalog.js', 'prototypes/library.js']) {
    assert.ok(shell.includes(`"${resource}"`), `Missing shell resource: ${resource}`);
    assert.ok((await stat(path.join(root, resource))).isFile());
  }
});

test('every study carries review and lifecycle context', () => {
  for (const study of studies) {
    assert.ok(study.question && study.stage && study.lifecycle, `Missing review context: ${study.id}`);
    assert.ok(['active', 'reference', 'archived'].includes(study.lifecycle), `Invalid lifecycle: ${study.id}`);
  }
});
