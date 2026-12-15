import assert from 'node:assert/strict';
import test from 'node:test';
import {registryTemplate, verifyRoutes} from '../scripts/registry/routes.mjs';

const base = 'https://example.invalid/primer/';
for (const [path, revision] of [['r/', 'react-rev'], ['r/web/', 'web-rev']]) {
  const registry = {path, manifest: {revision, hashes: {'registry.json': 'a', 'foundation.json': 'b'}}};
  const pinned = path + revision + '/';
  test(path + ' checks moving and pinned files against the same build', async () => {
    const checked = [];
    await verifyRoutes(registry, async route => { checked.push(route); });
    assert.deepEqual(checked.sort(), [path, pinned].flatMap(root =>
      ['manifest.json', 'registry.json', 'foundation.json'].map(name => root + name)).sort());
    assert.equal(registryTemplate(base, registry, true), base + pinned + '{name}.json');
    assert.equal(registryTemplate(base, registry, false), base + path + '{name}.json');
  });

  test(path + ' fails when just the pinned dependency is missing or the alias drifts', async () => {
    for (const broken of [pinned + 'foundation.json', pinned + 'manifest.json', path + 'registry.json']) {
      await assert.rejects(verifyRoutes(registry, async route => {
        if (route === broken) throw new Error('Deployment mismatch');
      }), /Deployment mismatch/);
    }
  });
}
