import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {normalizeAnimation} from '../catalog/src/scripts/icon-motion.js';

const directory = new URL('../catalog/src/assets/icon-motion/', import.meta.url);
test('motion assets preserve local hashes and upstream provenance', async () => {
  const manifest = JSON.parse(await readFile(new URL('manifest.json', directory)));
  assert.equal(manifest.commit, '1cc0ad00af2cad7ca109cbafa621a7693f0654f7');
  assert.equal(manifest.assets.length, 6);
  for (const asset of manifest.assets) {
    const bytes = await readFile(new URL(`${asset.asset}.json`, directory));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.localSha256);
    assert.match(asset.upstreamSha256, /^[a-f0-9]{64}$/);
    assert.ok(asset.rest > 0);
  }
});
test('Fable reference assets match the inspected snapshot and playback boundaries', async () => {
  const folder = new URL('fable/', directory);
  const manifest = JSON.parse(await readFile(new URL('manifest.json', folder)));
  assert.equal(manifest.revision, '466f02cc003231be81c289f1a2bcf22cf4f0babb');
  assert.equal(manifest.assets.length, 4);
  for (const asset of manifest.assets) {
    const bytes = await readFile(new URL(asset.file, folder));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.sha256);
    const data = JSON.parse(bytes);
    if (asset.kind === 'fixed-navigation') {
      assert.equal(asset.end, data.op - data.ip);
      assert.equal(asset.rest, asset.end - 1);
      const preview = await readFile(new URL(asset.preview, folder));
      assert.equal(createHash('sha256').update(preview).digest('hex'), asset.previewSha256);
    } else {
      assert.equal(asset.rest, data.markers.find(marker => marker.cm === 'rest').tm);
      assert.equal(asset.end, asset.rest);
    }
  }
});
test('normalization adds only missing defaults and handles constant tracks', () => {
  const value = {masksProperties: [{}, {x: {a: 0, k: 3}}], track: {a: 1, k: [{s: [4]}]}, path: {a: 1, k: [{s: [1]}, {s: [2]}]}};
  normalizeAnimation(value);
  assert.deepEqual(value.masksProperties, [{x: {a: 0, k: 0}}, {x: {a: 0, k: 3}}]);
  assert.deepEqual(value.track, {a: 0, k: 4});
  assert.equal(value.path.a, 1);
});

import {mountMotion} from '../catalog/src/scripts/icon-motion.js';
const flush = async () => { for (let index = 0; index < 10; index++) await Promise.resolve(); };
function motionFixture({failOnRest = false, mediaReduced = false, runtime, data, end} = {}) {
  const fallback = {hidden: false}, container = {hidden: false};
  const button = new EventTarget();
  Object.assign(button, {dataset: {motion: 'document', rest: '21', url: '/document.json'}, isConnected: true, disabled: false});
  if (end !== undefined) button.dataset.end = String(end);
  button.querySelector = selector => selector === '.motion-fallback' ? fallback : container;
  const attributes = new Map();
  button.getAttribute = name => attributes.get(name) ?? null;
  button.matches = () => button.disabled;
  button.click = () => button.dispatchEvent(new Event('click'));
  const media = new EventTarget(); media.matches = mediaReduced;
  media.change = matches => { media.matches = matches; media.dispatchEvent(new Event('change')); };
  const listeners = new Map();
  const instance = {isLoaded: true, destroyed: false, segments: [],
    addEventListener: (name, callback) => listeners.set(name, callback),
    goToAndStop: frame => { if (failOnRest) listeners.get('error')?.({}); else instance.frame = frame; },
    playSegments: frames => { instance.segments.push(frames); instance.frame = 0; },
    destroy: () => { instance.destroyed = true; },
  };
  let loadCount = 0;
  const module = {default: {loadAnimation: options => { loadCount++; instance.data = options.animationData; return instance; }}};
  const cleanup = mountMotion(button, {media, scheduleFrame: callback => queueMicrotask(callback), observe: () => ({disconnect() {}}), loadRuntime: () => runtime ?? Promise.resolve(module), loadData: () => data ?? Promise.resolve({layers: []})});
  return {button, fallback, container, media, instance, cleanup, attributes, module, loadCount: () => loadCount, listeners};
}

test('a renderer error during initial rest cannot hide the fallback or leave a callable destroyed player', async () => {
  const fixture = motionFixture({failOnRest: true});
  await flush();
  assert.equal(fixture.fallback.hidden, false);
  assert.equal(fixture.container.hidden, true);
  assert.equal(fixture.instance.destroyed, true);
  assert.equal(fixture.button.dataset.motionReady, 'false');
  assert.equal(fixture.button.dataset.motionState, 'failed');
  assert.doesNotThrow(() => fixture.button.click());
  assert.equal(fixture.instance.segments.length, 0);
  fixture.cleanup();
});

test('pending input coalesces, repeats restart, guards block, and live reduced motion cancels playback', async () => {
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  const fixture = motionFixture({data: gate});
  fixture.button.click(); fixture.button.click();
  assert.equal(fixture.fallback.hidden, false);
  release({layers: []}); await flush();
  assert.equal(fixture.instance.segments.length, 1);
  assert.deepEqual(fixture.instance.segments[0], [0, 21]);
  fixture.button.click();
  assert.equal(fixture.instance.segments.length, 2);
  fixture.attributes.set('aria-disabled', 'true'); fixture.button.click();
  fixture.attributes.delete('aria-disabled'); fixture.attributes.set('aria-busy', 'true'); fixture.button.click();
  fixture.attributes.delete('aria-busy'); fixture.button.dataset.loading = 'true'; fixture.button.click();
  fixture.button.dataset.loading = 'false'; fixture.button.disabled = true; fixture.button.click();
  assert.equal(fixture.instance.segments.length, 2);
  fixture.button.disabled = false;
  fixture.media.change(true);
  assert.equal(fixture.instance.frame, 21);
  fixture.button.click(); fixture.media.change(false);
  assert.equal(fixture.instance.segments.length, 2);
  fixture.cleanup(); fixture.button.click();
  assert.equal(fixture.instance.destroyed, true);
  assert.equal(fixture.instance.segments.length, 2);
});

test('cleanup invalidates loading and player import failures preserve static art', async () => {
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  const fixture = motionFixture({data: gate});
  fixture.button.click(); fixture.cleanup(); release({layers: []}); await flush();
  assert.equal(fixture.loadCount(), 0);
  assert.equal(fixture.fallback.hidden, false);
  const failed = motionFixture({runtime: Promise.reject(new Error('Player unavailable'))});
  await flush();
  assert.equal(failed.button.dataset.motionError, 'true');
  assert.equal(failed.fallback.hidden, false);
  failed.cleanup();
});

test('initial reduced motion never queues playback and timeline input is isolated per instance', async () => {
  const original = {layers: [], shared: {value: 1}};
  const first = motionFixture({mediaReduced: true, data: Promise.resolve(original)});
  const second = motionFixture({data: Promise.resolve(original)});
  first.button.click(); await flush();
  first.media.change(false);
  assert.equal(first.instance.segments.length, 0);
  first.instance.data.shared.value = 2;
  assert.equal(second.instance.data.shared.value, 1);
  assert.equal(original.shared.value, 1);
  first.cleanup(); second.cleanup();
});

test('catalog activation can play a fixed timeline through its endpoint once', async () => {
  const fixture = motionFixture({end: 90});
  await flush();
  fixture.button.dispatchEvent(new Event('motion-activate'));
  assert.deepEqual(fixture.instance.segments, [[0, 90]]);
  fixture.cleanup();
  fixture.button.dispatchEvent(new Event('motion-activate'));
  assert.equal(fixture.instance.segments.length, 1);
});
