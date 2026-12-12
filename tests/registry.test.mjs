import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import ts from 'typescript';
import {registry} from '../scripts/registry/build.mjs';

const {revision, files, entries} = registry();
const byName = new Map(entries.map(item => [item.name, item]));
function closure(name, stack = []) {
  assert.ok(!stack.includes(name), 'dependency cycle: ' + name);
  const item = byName.get(name);
  assert.ok(item, 'missing registry item: ' + name);
  return new Set([name, ...(item.registryDependencies ?? []).flatMap(dep => {
    assert.match(dep, /^@primer\/[a-z-]+$/);
    return [...closure(dep.slice(8), [...stack, name])];
  })]);
}

test('registry contents, graph and safe destinations are deterministic', () => {
  assert.equal(registry().revision, revision);
  assert.deepEqual(registry().files, files);
  assert.deepEqual([...closure('button')].sort(), ['button', 'foundation']);
  assert.deepEqual(closure('workspace'), new Set([...byName.keys()].filter(n => n !== 'tailwind')));
  const targets = new Set();
  for (const {name, files: sources, ...item} of entries) {
    assert.ok(closure(name).has('foundation'));
    for (const {target, content} of sources) {
      assert.match(target, /^@ui\/primer\/[a-zA-Z-]+\.(css|tsx|txt)$/);
      assert.ok(content && !targets.has(target));
      targets.add(target);
    }
    if (item.type === 'registry:item') continue;
    assert.ok(item.meta.guidance['core-responsive'] && item.meta.keyboard);
    for (const dep of item.dependencies) assert.match(dep, /^@radix-ui\/react-[a-z-]+@\d+\.\d+\.\d+$/);
  }
});

test('registry CSS explicitly opts into appearance and retains notices', () => {
  const [style, mit, geist] = byName.get('foundation').files;
  assert.doesNotMatch(style.content, /:root|^body\s*\{|@import|url\(["']?\.\./m);
  assert.match(style.content, /data:font\/woff2;base64,/);
  assert.match(style.content, /prefers-color-scheme: light/);
  assert.match(style.content, /prefers-reduced-motion: reduce/);
  assert.equal(mit.content, readFileSync('LICENSE', 'utf8'));
  assert.equal(geist.content, readFileSync('assets/fonts/GEIST-LICENSE.txt', 'utf8'));
});

test('component checks reject stale names, raw lengths, palette utilities and token redefinition', async () => {
  const {check, checkUtilities} = await import('../scripts/registry/check.mjs');
  for (const value of ['var(--primer-no-such-role)', 'border-radius: 5px', 'bg-orange-400', 'text-white', 'bg-black', 'p-[3rem]', '--primer-color-focus: red', 'color: #ccc']) {
    assert.throws(() => check(value, 'fixture'), /fixture/);
  }
  check('color: var(--primer-color-text-base)', 'fixture');
  await checkUtilities('bg-primer-primary p-primer-base');
  await assert.rejects(checkUtilities('bg-primer-ghost-token'), /Unknown Primer utility/);
});

test('Web Components use the same specs and a closed, dependency-free ES module graph', () => {
  const web = registry('primer-web');
  assert.equal(registry('primer-web').revision, web.revision);
  assert.notEqual(web.revision, revision);
  const names = new Map(web.entries.map(entry => [entry.name, entry]));
  const targets = new Set();
  assert.deepEqual([...names.keys()], ['foundation', 'floating', 'dialog', 'popover', 'dropdown-menu']);
  for (const item of web.entries) {
    assert.equal(item.type, 'registry:item');
    assert.equal(item.dependencies, undefined);
    for (const {target, content, type} of item.files) {
      assert.equal(type, 'registry:file');
      assert.match(target, /^@ui\/primer-web\/[a-zA-Z-]+\.(js|css|txt)$/);
      assert.ok(content && !targets.has(target));
      targets.add(target);
    }
    if (item.name === 'foundation') continue;
    const source = item.files[0].content;
    assert.equal(source, readFileSync('registry/web/' + item.name + '.js', 'utf8'));
    const imports = ts.preProcessFile(source).importedFiles.map(dep => dep.fileName);
    const floating = ['popover', 'dropdown-menu'].includes(item.name);
    assert.deepEqual(imports, floating ? ['./floating.js'] : []);
    assert.deepEqual(item.registryDependencies, [floating ? '@primer-web/floating' : '@primer-web/foundation']);
    if (item.name === 'floating') continue;
    const {element, runtime, guide, ...metadata} = item.meta;
    assert.equal(element, 'primer-' + item.name);
    assert.equal(runtime, 'web');
    assert.deepEqual(metadata, byName.get(item.name).meta);
    assert.ok(guide.endsWith('/guides/web-components/'));
  }
  const [style, elements, mit, geist] = names.get('foundation').files;
  assert.match(style.content, /^@import "\.\/elements.css";/);
  assert.doesNotMatch(style.content, /:root|^body\s*\{/m);
  assert.equal(elements.content, readFileSync('registry/web/elements.css', 'utf8'));
  assert.equal(mit.content, readFileSync('LICENSE', 'utf8'));
  assert.equal(geist.content, readFileSync('assets/fonts/GEIST-LICENSE.txt', 'utf8'));
});
