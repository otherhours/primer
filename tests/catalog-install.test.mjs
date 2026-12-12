import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { basename } from 'node:path';
import test from 'node:test';
import { cliVersion, installCommand, installItems } from '../catalog/src/lib/install.js';

test('each React example command covers exactly the controls imported by its source', () => {
  const path = 'catalog/preview/examples';
  for (const file of readdirSync(path).filter(name => name.endsWith('.tsx'))) {
    const name = basename(file, '.tsx');
    const source = readFileSync(`${path}/${file}`, 'utf8');
    const controls = [...source.matchAll(/from ['"]\.\.\/\.\.\/\.\.\/registry\/ui\/([\w-]+)['"]/g)]
      .map(match => '@primer/' + match[1]);
    assert.deepEqual(installItems(name, 'react', true).sort(), [...new Set(controls)].sort(), name);
    assert.deepEqual(installItems(name, 'react'), ['@primer/' + name]);
  }
  for (const name of ['dialog', 'popover', 'dropdown-menu']) {
    assert.deepEqual(installItems(name, 'web', true), ['@primer-web/' + name]);
  }
});

test('guides use the tested CLI and the full example command', () => {
  for (const guide of readdirSync('docs').filter(file => file.endsWith('.md'))) {
    const text = readFileSync('docs/' + guide, 'utf8');
    for (const [, version] of text.matchAll(/\bshadcn@([\w.-]+)/g)) {
      assert.equal(version, cliVersion, guide);
    }
  }
  const start = readFileSync('docs/getting-started.md', 'utf8');
  for (const implementation of ['react', 'web']) {
    assert.ok(start.includes(installCommand('dialog', implementation, true)));
  }
});
