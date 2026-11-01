import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {access, mkdir, mkdtemp, readFile, readdir, rm, writeFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {packageComponentPreview} from '../scripts/component-preview.mjs';
import {renderHostedLoader} from '../scripts/hosted-loader.mjs';
import {buildOutputRoutes} from '../scripts/hosting.mjs';
import {verifyRelease} from '../scripts/releases.mjs';

async function filesUnder(directory, prefix = '') {
  const files = [];
  for (const entry of await readdir(directory, {withFileTypes: true})) {
    const relative = `${prefix}${entry.name}`;
    if (entry.isDirectory()) files.push(...await filesUnder(path.join(directory, entry.name), `${relative}/`));
    else files.push(relative);
  }
  return files.sort();
}

async function fixture(t) {
  const root = await mkdtemp(path.join(os.tmpdir(), 'primer-component-preview-'));
  t.after(() => rm(root, {recursive: true, force: true}));
  const archive = path.join(root, 'dist/distribution/development/current');
  await mkdir(archive, {recursive: true});
  const version = '0.3.0-dev.0';
  const buildId = 'fixture-build';
  const contents = {
    'primer-elements.js': `window.PrimerRuntime={version:${JSON.stringify(version)},buildId:${JSON.stringify(buildId)}};\n`,
    'primer-components.css': '.primer-components{--primer-color-text-base:#fff}\n',
    'primer-elements.d.ts': 'export interface PrimerBadgeElement extends HTMLElement {}\n',
    'custom-elements.json': '{"schemaVersion":"1.0.0","modules":[]}\n',
  };
  const loader = renderHostedLoader({version, buildId, releasePath: '/development/current/'});
  const record = text => ({bytes: Buffer.byteLength(text), sha256: createHash('sha256').update(text).digest('hex')});
  for (const [file, text] of Object.entries({...contents, 'primer.js': loader})) await writeFile(path.join(archive, file), text);
  const manifest = {
    schemaVersion: 1, kind: 'development', version, buildId,
    source: {commit: 'a'.repeat(40), dirty: true, development: true},
    files: Object.fromEntries(Object.entries(contents).map(([file, text]) => [file, record(text)])),
    hostedFiles: {'primer.js': record(loader)},
  };
  await writeFile(path.join(archive, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  await mkdir(path.join(root, 'examples'));
  await writeFile(path.join(root, 'examples/elements.html'), '<!doctype html><title>Only component fixture</title><script src="../development/current/primer.js" async></script>\n');
  return {root, archive, manifest};
}

test('component preview contains exactly verified artifacts, one fixture and header configuration', async t => {
  const {root, archive, manifest} = await fixture(t);
  for (const directory of ['docs', 'prototypes', 'assets/brand', 'src/app', 'node_modules/private-package', '.vercel']) await mkdir(path.join(root, directory), {recursive: true});
  for (const file of ['.env', '.env.production', 'docs/private.md', 'prototypes/customer.html', 'assets/brand/private.svg', 'src/app/private.ts', 'node_modules/private-package/index.js', '.vercel/.env.preview.local']) {
    await writeFile(path.join(root, file), `SHOULD_NEVER_BE_PACKAGED ${file}`);
  }
  await writeFile(path.join(root, '.vercel/project.json'), JSON.stringify({projectId: 'prj_existing', orgId: 'team_existing', projectName: 'omit', settings: {env: {PRIVATE: 'never copy'}}}));
  const output = await packageComponentPreview({root});
  assert.equal(output, path.join(root, 'work/component-preview/.vercel/output'));
  const inventory = [...Object.keys(manifest.files), ...Object.keys(manifest.hostedFiles), 'manifest.json'];
  assert.deepEqual(await filesUnder(output), ['config.json', 'static/index.html', ...inventory.map(file => `static/development/current/${file}`)].sort());
  for (const file of inventory) assert.deepEqual(await readFile(path.join(output, 'static/development/current', file)), await readFile(path.join(archive, file)));
  await verifyRelease(path.join(output, 'static/development/current'), {allowDevelopment: true});
  assert.deepEqual(await readFile(path.join(output, 'static/index.html')), await readFile(path.join(root, 'examples/elements.html')));
  assert.deepEqual(JSON.parse(await readFile(path.join(output, 'config.json'), 'utf8')), {version: 3, routes: buildOutputRoutes()});
  const project = JSON.parse(await readFile(path.join(path.dirname(output), 'project.json'), 'utf8'));
  assert.deepEqual(project, {projectId: 'prj_existing', orgId: 'team_existing'});
  for (const file of await filesUnder(path.join(root, 'work/component-preview'))) assert(!String(await readFile(path.join(root, 'work/component-preview', file))).includes('SHOULD_NEVER_BE_PACKAGED'));
});

test('missing project linkage is optional and custom output is supported', async t => {
  const {root} = await fixture(t);
  const output = path.join(root, 'work/alternative/.vercel/output');
  assert.equal(await packageComponentPreview({root, output}), output);
  await assert.rejects(access(path.join(path.dirname(output), 'project.json')), {code: 'ENOENT'});
  await access(path.join(output, 'static/index.html'));
});

test('corrupt or uninventoried release files preserve the last complete preview', async t => {
  const {root, archive} = await fixture(t);
  const output = await packageComponentPreview({root});
  const oldIndex = await readFile(path.join(output, 'static/index.html'));
  const oldRuntime = await readFile(path.join(output, 'static/development/current/primer-elements.js'));
  await writeFile(path.join(root, 'examples/elements.html'), '<h1>Unverified replacement</h1>');
  await writeFile(path.join(archive, 'primer-elements.js'), 'corrupt');
  await assert.rejects(packageComponentPreview({root}), /checksum mismatch/);
  assert.deepEqual(await readFile(path.join(output, 'static/index.html')), oldIndex);
  assert.deepEqual(await readFile(path.join(output, 'static/development/current/primer-elements.js')), oldRuntime);
  await writeFile(path.join(archive, 'primer-elements.js'), oldRuntime);
  await writeFile(path.join(archive, '.env'), 'excluded even inside archive');
  await assert.rejects(packageComponentPreview({root}), /Uninventoried release file/);
  assert.deepEqual(await readFile(path.join(output, 'static/index.html')), oldIndex);
  assert.equal((await readdir(path.dirname(output))).some(name => name.includes('.next-') || name.includes('.previous-')), false);
});

test('a new verified preview replaces its complete output without stale files', async t => {
  const {root} = await fixture(t);
  const output = await packageComponentPreview({root});
  await writeFile(path.join(output, 'stale.txt'), 'old package artifact');
  await writeFile(path.join(root, 'examples/elements.html'), '<h1>Next verified preview</h1>');
  await packageComponentPreview({root});
  assert.equal(await readFile(path.join(output, 'static/index.html'), 'utf8'), '<h1>Next verified preview</h1>');
  await assert.rejects(access(path.join(output, 'stale.txt')), {code: 'ENOENT'});
});

test('missing fixture or invalid project linkage cannot replace a previous preview', async t => {
  const {root} = await fixture(t);
  const output = await packageComponentPreview({root});
  const index = await readFile(path.join(output, 'static/index.html'));
  await rm(path.join(root, 'examples/elements.html'));
  await assert.rejects(packageComponentPreview({root}), {code: 'ENOENT'});
  assert.deepEqual(await readFile(path.join(output, 'static/index.html')), index);
  await writeFile(path.join(root, 'examples/elements.html'), '<h1>Not published</h1>');
  await mkdir(path.join(root, '.vercel'));
  await writeFile(path.join(root, '.vercel/project.json'), '{"projectId":"prj_existing","orgId":"not an ID"}');
  await assert.rejects(packageComponentPreview({root}), /Invalid Vercel project linkage/);
  assert.deepEqual(await readFile(path.join(output, 'static/index.html')), index);
});

test('even an inventoried secret or source file is outside the component preview allowlist', async t => {
  const {root, archive, manifest} = await fixture(t);
  const output = await packageComponentPreview({root});
  const index = await readFile(path.join(output, 'static/index.html'));
  const bytes = Buffer.from('MUST_NOT_BE_UPLOADED');
  await writeFile(path.join(archive, '.env'), bytes);
  manifest.files['.env'] = {bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex')};
  await writeFile(path.join(archive, 'manifest.json'), JSON.stringify(manifest));
  await verifyRelease(archive, {allowDevelopment: true});
  await assert.rejects(packageComponentPreview({root}), /only the known browser/);
  assert.deepEqual(await readFile(path.join(output, 'static/index.html')), index);
  await assert.rejects(access(path.join(output, 'static/development/current/.env')), {code: 'ENOENT'});
});

test('preview packaging refuses an authored source directory as its output', async t => {
  const {root} = await fixture(t);
  const output = path.join(root, 'src');
  await mkdir(output);
  await writeFile(path.join(output, 'application.ts'), 'retain');
  await assert.rejects(packageComponentPreview({root, output}), /generated \.vercel\/output/);
  assert.equal(await readFile(path.join(output, 'application.ts'), 'utf8'), 'retain');
});
