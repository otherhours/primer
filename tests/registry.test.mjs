import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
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
