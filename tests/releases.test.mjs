import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {access, mkdir, mkdtemp, readFile, rm, symlink, writeFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import {renderHostedLoader} from '../scripts/hosted-loader.mjs';
import {assembleDevelopment, assembleRelease, copyReleaseAssets, deliverOfflineRelease, parseReleaseVersion, renderChannelAssets, requiredReleaseFiles, validateChannel, verifyRelease} from '../scripts/releases.mjs';

function git(root, args) {
  return execFileSync('git', args, {cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']}).trim();
}

async function fixture(t, {version = '0.3.0-dev.0', development = true} = {}) {
  const root = await mkdtemp(path.join(os.tmpdir(), 'primer-release-'));
  t.after(() => rm(root, {recursive: true, force: true}));
  await mkdir(path.join(root, 'dist/elements'), {recursive: true});
  const buildId = createHash('sha256').update(version).digest('hex');
  await writeFile(path.join(root, 'package.json'), JSON.stringify({version}));
  await writeFile(path.join(root, 'release-channels.json'), '{}\n');
  await writeFile(path.join(root, '.gitignore'), 'dist/\nreleases/\n');
  await writeFile(path.join(root, 'dist/elements/build.json'), JSON.stringify({version, development, buildId}));
  for (const file of requiredReleaseFiles) await writeFile(path.join(root, 'dist/elements', file), file === 'custom-elements.json' ? '{}' : `fixture ${file}\n`);
  git(root, ['init', '--quiet']);
  git(root, ['config', 'user.name', 'Primer release test']);
  git(root, ['config', 'user.email', 'primer-tests@example.invalid']);
  git(root, ['add', '.']);
  git(root, ['commit', '--quiet', '-m', 'Source fixture']);
  return {root, version, buildId};
}

function browser({customElements = {}, runtime, timeoutMs = 100, loaderURL = 'https://preview.primer.test/channels/0.3/primer.js', releasePath = '/releases/0.3.0/'} = {}) {
  const nodes = [];
  const document = {
    currentScript: {src: loaderURL},
    baseURI: 'https://consumer.test/page',
    createElement(tagName) { return {tagName, removed: false, remove() { this.removed = true; }}; },
    head: {appendChild(node) { nodes.push(node); }},
  };
  const window = {customElements, ...(runtime ? {PrimerRuntime: runtime} : {})};
  const context = vm.createContext({window, document, URL, Promise, Error, setTimeout, clearTimeout});
  const configuration = {version: '0.3.0', buildId: 'test-build', releasePath, timeoutMs};
  const run = changes => vm.runInContext(renderHostedLoader({...configuration, ...changes}), context);
  run();
  return {window, nodes, context, run};
}

test('hosted readiness waits for matching runtime and stylesheet on loader origin', async () => {
  const {window, nodes} = browser();
  assert.equal(window.Primer.status, 'loading');
  const [style, script] = nodes;
  assert.equal(style.href, 'https://preview.primer.test/releases/0.3.0/primer-components.css');
  assert.equal(script.src, 'https://preview.primer.test/releases/0.3.0/primer-elements.js');
  window.PrimerRuntime = {version: '0.3.0', buildId: 'test-build'};
  script.onload();
  assert.equal(window.Primer.status, 'loading');
  style.onload();
  const result = await window.Primer.ready;
  assert.equal(result.version, '0.3.0');
  assert.equal(result.buildId, 'test-build');
  assert.equal(window.Primer.status, 'ready');
});

test('hosted loader keeps subdirectory mounts on its own origin', async t => {
  for (const {loaderURL, releasePath, expected} of [
    {loaderURL: 'https://cdn.test/base/channels/0.3/primer.js?build=2', releasePath: '/releases/0.3.0/', expected: 'https://cdn.test/base/releases/0.3.0/'},
    {loaderURL: 'https://preview.test/base/release-preview/releases/0.3.0/primer.js', releasePath: '/releases/0.3.0/', expected: 'https://preview.test/base/release-preview/releases/0.3.0/'},
    {loaderURL: 'https://cdn.test/base/development/current/primer.js', releasePath: '/development/current/', expected: 'https://cdn.test/base/development/current/'},
  ]) await t.test(loaderURL, async () => {
    const {window, nodes} = browser({loaderURL, releasePath});
    assert.equal(nodes[0].href, `${expected}primer-components.css`);
    assert.equal(nodes[1].src, `${expected}primer-elements.js`);
    window.PrimerRuntime = {version: '0.3.0', buildId: 'test-build'};
    nodes[0].onload();
    nodes[1].onload();
    await window.Primer.ready;
  });
});

test('hosted request failure and timeout reject readiness permanently', async t => {
  for (const failure of ['style', 'script', 'timeout']) await t.test(failure, async () => {
    const {window, nodes} = browser({timeoutMs: 10});
    const failurePromise = assert.rejects(window.Primer.ready, /failed to load|timed out/);
    if (failure !== 'timeout') nodes[failure === 'style' ? 0 : 1].onerror();
    await failurePromise;
    window.PrimerRuntime = {version: '0.3.0', buildId: 'test-build'};
    nodes[0].onload();
    nodes[1].onload();
    assert.equal(window.Primer.status, 'failed');
    assert(nodes.every(node => node.removed));
  });
});

test('duplicate loaders reuse one promise; conflicting versions cannot replace it', async () => {
  const {window, nodes, run} = browser();
  const original = window.Primer;
  run();
  assert.equal(window.Primer, original);
  assert.equal(nodes.length, 2);
  assert.throws(() => run({version: '0.3.1', releasePath: '/releases/0.3.1/'}), /different runtime/);
  assert.equal(window.Primer, original);
  window.PrimerRuntime = {version: '0.3.0', buildId: 'test-build'};
  nodes[0].onload();
  nodes[1].onload();
  await original.ready;
});

test('mismatched runtime, preloaded conflicts and unsupported browsers reject safely', async () => {
  const mismatched = browser();
  mismatched.window.PrimerRuntime = {version: '0.3.0', buildId: 'wrong-build'};
  mismatched.nodes[0].onload();
  mismatched.nodes[1].onload();
  await assert.rejects(mismatched.window.Primer.ready, /did not register/);
  const conflicting = browser({runtime: {version: '0.2.0', buildId: 'old-build'}});
  await assert.rejects(conflicting.window.Primer.ready, /conflicting runtime/);
  assert.equal(conflicting.nodes.length, 0);
  const unsupported = browser({customElements: null});
  await assert.rejects(unsupported.window.Primer.ready, /Custom Elements/);
  assert.equal(unsupported.nodes.length, 0);
});

test('release versions and channels reject traversal, prereleases and breaking lines', () => {
  assert.equal(parseReleaseVersion('0.3.0-rc.1').prerelease, 'rc.1');
  for (const version of ['../0.3.0', '0.03.0', '0.3.0-01', null]) assert.throws(() => parseReleaseVersion(version), /Invalid release/);
  validateChannel('0.3', '0.3.5');
  validateChannel('1', '1.4.2');
  for (const pair of [['0', '0.3.0'], ['0.3', '0.4.0'], ['0.3', '0.3.0-rc.1'], ['../0.3', '0.3.0'], ['1', '2.0.0']]) assert.throws(() => validateChannel(...pair), /cannot follow/);
});

test('development assembly is explicit, deterministic and never creates release channels', async t => {
  const {root, version} = await fixture(t);
  const first = await assembleDevelopment({root});
  assert.equal(first.manifest.kind, 'development');
  assert.equal(first.manifest.version, version);
  assert.equal(first.manifest.source.development, true);
  assert.equal(first.manifest.source.dirty, false);
  const snapshot = await readFile(path.join(first.directory, 'manifest.json'), 'utf8');
  const second = await assembleDevelopment({root});
  assert.equal(await readFile(path.join(second.directory, 'manifest.json'), 'utf8'), snapshot);
  await assert.rejects(verifyRelease(first.directory), /explicit opt-in/);
  await verifyRelease(first.directory, {allowDevelopment: true});
  await assert.rejects(access(path.join(root, 'releases')));
  assert.deepEqual(await renderChannelAssets({root}), {});
});

test('stable source builds can preview without creating a stable release', async t => {
  const {root} = await fixture(t, {version: '0.3.0', development: false});
  const result = await assembleDevelopment({root});
  assert.equal(result.manifest.version, '0.3.0');
  assert.equal(result.manifest.kind, 'development');
  assert.equal(result.manifest.source.development, true);
  assert.equal(result.manifest.source.tag, undefined);
  await assert.rejects(access(path.join(root, 'releases')));
});

test('Vercel source snapshots retain commit identity without claiming a clean checkout', async t => {
  const {root} = await fixture(t);
  const commit = git(root, ['rev-parse', 'HEAD']);
  await rm(path.join(root, '.git'), {recursive: true});
  const environment = {VERCEL: '1', VERCEL_GIT_COMMIT_SHA: commit};
  const result = await assembleDevelopment({root, environment});
  assert.deepEqual(result.manifest.source, {commit, dirty: null, development: true});
  await verifyRelease(result.directory, {allowDevelopment: true});
  await assert.rejects(verifyRelease(result.directory), /explicit opt-in/);
  await assert.rejects(assembleRelease({root, verifyBuild: async () => {}}));
  await assert.rejects(access(path.join(root, 'releases')));
});

test('source snapshots require valid Vercel commit metadata', async t => {
  const {root} = await fixture(t);
  await rm(path.join(root, '.git'), {recursive: true});
  for (const environment of [{}, {VERCEL_GIT_COMMIT_SHA: 'a'.repeat(40)}, {VERCEL: '1'}, {VERCEL: '1', VERCEL_GIT_COMMIT_SHA: 'main'}]) {
    await assert.rejects(assembleDevelopment({root, environment}), /Git checkout or valid Vercel commit metadata/);
  }
});

test('local Git provenance takes precedence over Vercel metadata', async t => {
  const {root} = await fixture(t);
  const commit = git(root, ['rev-parse', 'HEAD']);
  await writeFile(path.join(root, 'draft.txt'), 'local change');
  const result = await assembleDevelopment({root, environment: {VERCEL: '1', VERCEL_GIT_COMMIT_SHA: 'a'.repeat(40)}});
  assert.deepEqual(result.manifest.source, {commit, dirty: true, development: true});
});

test('release assembly requires a clean exact tag, package agreement and checked build', async t => {
  const {root} = await fixture(t, {version: '0.3.0', development: false});
  await assert.rejects(assembleRelease({root, verifyBuild: async () => {}}));
  git(root, ['tag', 'v0.2.0']);
  await assert.rejects(assembleRelease({root, verifyBuild: async () => {}}));
  git(root, ['tag', 'v0.3.0']);
  await writeFile(path.join(root, 'untracked-source.ts'), 'draft');
  await assert.rejects(assembleRelease({root, verifyBuild: async () => {}}), /clean source/);
  await rm(path.join(root, 'untracked-source.ts'));
  await assert.rejects(assembleRelease({root, verifyBuild: async () => { throw new Error('stale build'); }}), /stale build/);
  let checked = false;
  const result = await assembleRelease({root, verifyBuild: async () => { checked = true; }});
  assert(checked);
  assert.equal(result.manifest.source.tag, 'v0.3.0');
  assert.equal(result.manifest.kind, 'release');
  await verifyRelease(result.directory);
  const second = await assembleRelease({root, verifyBuild: async () => {}});
  assert.deepEqual(second.manifest, result.manifest);
});

test('immutable archives reject corruption and different replacement bytes', async t => {
  const {root} = await fixture(t, {version: '0.3.0', development: false});
  git(root, ['tag', 'v0.3.0']);
  const result = await assembleRelease({root, verifyBuild: async () => {}});
  const original = await readFile(path.join(result.directory, 'primer-elements.js'), 'utf8');
  await writeFile(path.join(root, 'dist/elements/primer-elements.js'), 'changed build');
  await assert.rejects(assembleRelease({root, verifyBuild: async () => {}}), /already exists/);
  assert.equal(await readFile(path.join(result.directory, 'primer-elements.js'), 'utf8'), original);
  await writeFile(path.join(result.directory, 'primer-elements.js'), 'corruption');
  await assert.rejects(verifyRelease(result.directory), /checksum mismatch/);
  await assert.rejects(copyReleaseAssets({root, outputDirectory: path.join(root, 'site')}), /checksum mismatch/);
});

test('offline copy verifies bytes, excludes hosted loader, and replaces complete bundles', async t => {
  const {root} = await fixture(t);
  const result = await assembleDevelopment({root});
  const destination = path.join(root, 'consumer/vendor/primer');
  await assert.rejects(deliverOfflineRelease({releaseDirectory: result.directory, destination}), /explicit opt-in/);
  await deliverOfflineRelease({releaseDirectory: result.directory, destination, allowDevelopment: true});
  for (const file of requiredReleaseFiles) assert.deepEqual(await readFile(path.join(destination, file)), await readFile(path.join(result.directory, file)));
  await assert.rejects(access(path.join(destination, 'primer.js')));
  await verifyRelease(destination, {allowDevelopment: true, offline: true});
  await writeFile(path.join(destination, 'stale.js'), 'old chunk');
  await deliverOfflineRelease({releaseDirectory: result.directory, destination, allowDevelopment: true});
  await assert.rejects(access(path.join(destination, 'stale.js')));
  await writeFile(path.join(result.directory, 'primer-components.css'), 'broken source');
  await assert.rejects(deliverOfflineRelease({releaseDirectory: result.directory, destination, allowDevelopment: true}), /checksum mismatch/);
  await verifyRelease(destination, {allowDevelopment: true, offline: true});
});

test('managed snapshot writes cannot replace application source or hosted archives', async t => {
  const {root} = await fixture(t);
  const result = await assembleDevelopment({root});
  const authored = path.join(root, 'consumer/source');
  await mkdir(authored, {recursive: true});
  await writeFile(path.join(authored, 'App.tsx'), 'preserve authored source');
  await assert.rejects(deliverOfflineRelease({releaseDirectory: result.directory, destination: authored, allowDevelopment: true}), /non-Primer directory/);
  await assert.rejects(assembleDevelopment({root, outputDirectory: authored}), /non-Primer directory/);
  assert.equal(await readFile(path.join(authored, 'App.tsx'), 'utf8'), 'preserve authored source');
  const other = await fixture(t);
  const otherResult = await assembleDevelopment({root: other.root});
  await assert.rejects(deliverOfflineRelease({releaseDirectory: result.directory, destination: otherResult.directory, allowDevelopment: true}), /hosted archive/);
});

test('verification rejects inventory traversal, missing files and symlink escapes', async t => {
  const {root} = await fixture(t);
  const result = await assembleDevelopment({root});
  const manifestPath = path.join(result.directory, 'manifest.json');
  const manifestText = await readFile(manifestPath, 'utf8');
  const manifest = JSON.parse(manifestText);
  manifest.files['../outside.js'] = {bytes: 0, sha256: '0'.repeat(64)};
  await writeFile(manifestPath, JSON.stringify(manifest));
  await assert.rejects(verifyRelease(result.directory, {allowDevelopment: true}), /Invalid manifest file/);
  await writeFile(manifestPath, manifestText);
  const file = path.join(result.directory, 'primer-elements.js');
  await rm(file);
  await assert.rejects(verifyRelease(result.directory, {allowDevelopment: true}), {code: 'ENOENT'});
  await symlink(path.join(root, 'dist/elements/primer-elements.js'), file);
  await assert.rejects(verifyRelease(result.directory, {allowDevelopment: true}), /not a regular local file/);
});

test('static assembly preserves immutable loader bytes and generates channels from one release', async t => {
  const {root} = await fixture(t, {version: '0.3.0', development: false});
  git(root, ['tag', 'v0.3.0']);
  const result = await assembleRelease({root, verifyBuild: async () => {}});
  await writeFile(path.join(root, 'release-channels.json'), '{"0.3":"0.3.0"}\n');
  const outputDirectory = path.join(root, 'site');
  const summary = await copyReleaseAssets({root, outputDirectory});
  assert.deepEqual(summary.releases, ['0.3.0']);
  assert.deepEqual(summary.channels, ['channels/0.3/primer.js']);
  assert.equal(summary.development, null);
  assert.deepEqual(await readFile(path.join(outputDirectory, 'releases/0.3.0/primer.js')), await readFile(path.join(result.directory, 'primer.js')));
  const loader = await readFile(path.join(outputDirectory, 'channels/0.3/primer.js'), 'utf8');
  assert(loader.includes('"releasePath":"/releases/0.3.0/"'));
  assert(loader.includes(result.manifest.buildId));
  await writeFile(path.join(root, 'release-channels.json'), '{"0.3":"0.4.0"}\n');
  await assert.rejects(renderChannelAssets({root}), /cannot follow/);
});
