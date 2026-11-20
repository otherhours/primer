import {createHash, randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {cp, lstat, mkdir, readFile, readdir, realpath, rename, rm, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {renderHostedLoader} from './hosted-loader.mjs';

export const defaultRoot = fileURLToPath(new URL('../', import.meta.url));
export const requiredReleaseFiles = ['primer-elements.js', 'primer-components.css', 'primer-elements.d.ts', 'custom-elements.json'];
const sha256 = buffer => createHash('sha256').update(buffer).digest('hex');
const json = value => `${JSON.stringify(value, null, 2)}\n`;
const versionPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/;

export function parseReleaseVersion(version) {
  const match = typeof version === 'string' && version.match(versionPattern);
  if (!match || (match[4] ?? '').split('.').some(item => /^\d+$/.test(item) && item.length > 1 && item[0] === '0')) throw new Error(`Invalid release version: ${version}`);
  return {major: Number(match[1]), minor: Number(match[2]), patch: Number(match[3]), prerelease: match[4] ?? null};
}

export function validateChannel(channel, version) {
  const parsed = parseReleaseVersion(version);
  const expected = parsed.major === 0 ? `0.${parsed.minor}` : String(parsed.major);
  if (parsed.prerelease || channel !== expected) throw new Error(`Channel ${channel} cannot follow ${version}; use compatible stable ${expected} releases.`);
}

function safeRelative(file) {
  return typeof file === 'string' && file.length > 0 && !file.includes('\\') && !file.includes(':') && !path.isAbsolute(file) && file.split('/').every(part => part && part !== '.' && part !== '..');
}

function entries(manifest, offline) {
  if (!manifest.files || typeof manifest.files !== 'object' || Array.isArray(manifest.files)) throw new Error('Manifest needs a file inventory.');
  const hosted = manifest.hostedFiles ?? {};
  if (typeof hosted !== 'object' || Array.isArray(hosted)) throw new Error('Invalid hosted file inventory.');
  for (const file of requiredReleaseFiles) if (!Object.hasOwn(manifest.files, file)) throw new Error(`Manifest is missing ${file}.`);
  const combined = {...manifest.files};
  for (const [file, record] of Object.entries(hosted)) {
    if (Object.hasOwn(combined, file)) throw new Error(`Duplicate manifest path: ${file}`);
    if (!offline) combined[file] = record;
  }
  for (const [file, record] of Object.entries({...manifest.files, ...hosted})) {
    if (!safeRelative(file) || file === 'manifest.json' || !record || !Number.isSafeInteger(record.bytes) || record.bytes < 0 || !/^[a-f0-9]{64}$/.test(record.sha256)) throw new Error(`Invalid manifest file: ${file}`);
  }
  if (!offline && !Object.hasOwn(hosted, 'primer.js')) throw new Error('Archive is missing its immutable hosted loader.');
  return combined;
}

async function listFiles(directory, prefix = '') {
  const files = [];
  for (const entry of await readdir(directory, {withFileTypes: true})) {
    const relative = `${prefix}${entry.name}`;
    if (entry.isSymbolicLink()) throw new Error(`Release contains a symbolic link: ${relative}`);
    if (entry.isDirectory()) files.push(...await listFiles(path.join(directory, entry.name), `${relative}/`));
    else if (entry.isFile()) files.push(relative);
    else throw new Error(`Release contains an unsupported file: ${relative}`);
  }
  return files;
}

export async function verifyRelease(directory, {allowDevelopment = false, offline = false} = {}) {
  const actualDirectory = await realpath(directory);
  const manifest = JSON.parse(await readFile(path.join(actualDirectory, 'manifest.json'), 'utf8'));
  if (manifest.schemaVersion !== 1 || !['release', 'development'].includes(manifest.kind)) throw new Error('Unsupported Primer release manifest.');
  parseReleaseVersion(manifest.version);
  if (typeof manifest.buildId !== 'string' || !manifest.buildId || !manifest.source || !/^[a-f0-9]{40}$/.test(manifest.source.commit)) throw new Error('Manifest needs a build identity and source commit.');
  if (manifest.kind === 'development') {
    if (!allowDevelopment || manifest.source.development !== true) throw new Error('Development snapshots require explicit opt-in.');
  } else if (manifest.source.tag !== `v${manifest.version}` || manifest.source.dirty !== false || manifest.source.development !== false) {
    throw new Error('A release needs its exact clean source tag.');
  }
  const inventory = entries(manifest, offline);
  for (const [file, expected] of Object.entries(inventory)) {
    const target = path.join(actualDirectory, file);
    if ((await realpath(target)) !== target || !(await lstat(target)).isFile()) throw new Error(`Release file is not a regular local file: ${file}`);
    const buffer = await readFile(target);
    if (buffer.byteLength !== expected.bytes || sha256(buffer) !== expected.sha256) throw new Error(`Release checksum mismatch: ${file}`);
  }
  const allowed = new Set(['manifest.json', ...Object.keys(inventory)]);
  for (const file of await listFiles(actualDirectory)) if (!allowed.has(file)) throw new Error(`Uninventoried release file: ${file}`);
  return manifest;
}

function git(root, args) {
  return execFileSync('git', args, {cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']}).trim();
}

function developmentSource(root, environment) {
  let commit;
  try {
    commit = git(root, ['rev-parse', 'HEAD']);
  } catch (cause) {
    // Vercel exports source without .git. Its build metadata identifies that
    // snapshot, but cannot attest to the working tree's cleanliness.
    if (environment.VERCEL !== '1' || !/^[a-f0-9]{40}$/.test(environment.VERCEL_GIT_COMMIT_SHA ?? '')) {
      throw new Error('Development assembly needs a Git checkout or valid Vercel commit metadata.', {cause});
    }
    return {commit: environment.VERCEL_GIT_COMMIT_SHA, dirty: null, development: true};
  }
  return {commit, dirty: !!git(root, ['status', '--porcelain', '--untracked-files=all']), development: true};
}

async function readBuild(root) {
  const directory = path.join(root, 'dist/elements');
  const build = JSON.parse(await readFile(path.join(directory, 'build.json'), 'utf8'));
  parseReleaseVersion(build.version);
  if (typeof build.buildId !== 'string' || !build.buildId) throw new Error('Element build metadata is missing buildId.');
  const files = {};
  for (const file of requiredReleaseFiles) files[file] = await readFile(path.join(directory, file));
  return {build, files};
}

async function writeSnapshot(directory, {kind, version, buildId, source, files, releasePath}) {
  const staging = `${directory}.next-${randomUUID()}`;
  await mkdir(staging, {recursive: true});
  try {
    const inventory = {};
    for (const [file, buffer] of Object.entries(files)) {
      if (!safeRelative(file)) throw new Error(`Invalid output path: ${file}`);
      await mkdir(path.dirname(path.join(staging, file)), {recursive: true});
      await writeFile(path.join(staging, file), buffer);
      inventory[file] = {bytes: buffer.byteLength, sha256: sha256(buffer)};
    }
    const loader = Buffer.from(renderHostedLoader({version, buildId, releasePath}));
    await writeFile(path.join(staging, 'primer.js'), loader);
    const manifest = {
      schemaVersion: 1, kind, version, buildId, source, files: inventory,
      hostedFiles: {'primer.js': {bytes: loader.byteLength, sha256: sha256(loader)}},
    };
    await writeFile(path.join(staging, 'manifest.json'), json(manifest));
    await verifyRelease(staging, {allowDevelopment: kind === 'development'});
    return {staging, manifest};
  } catch (error) {
    await rm(staging, {recursive: true, force: true});
    throw error;
  }
}

async function assertArchive(root) {
  const directory = path.join(root, 'releases');
  const names = await readdir(directory, {withFileTypes: true}).catch(error => {
    if (error.code === 'ENOENT') return [];
    throw error;
  });
  for (const entry of names) {
    if (!entry.isDirectory()) throw new Error(`Unexpected release archive entry: ${entry.name}`);
    parseReleaseVersion(entry.name);
    const manifest = await verifyRelease(path.join(directory, entry.name));
    if (manifest.version !== entry.name) throw new Error(`Archive directory does not match ${manifest.version}.`);
  }
  return names.map(entry => entry.name);
}

async function assertManagedDestination(directory, {developmentOnly = false} = {}) {
  const existing = await lstat(directory).catch(error => {
    if (error.code === 'ENOENT') return null;
    throw error;
  });
  if (!existing) return;
  if (!existing.isDirectory() || existing.isSymbolicLink()) throw new Error(`Refusing to replace a non-directory destination: ${directory}`);
  if (!(await readdir(directory)).length) return;
  const manifest = await readFile(path.join(directory, 'manifest.json'), 'utf8').then(JSON.parse).catch(() => null);
  if (manifest?.schemaVersion !== 1 || !['development', 'release'].includes(manifest.kind) || !requiredReleaseFiles.every(file => Object.hasOwn(manifest.files ?? {}, file))) {
    throw new Error(`Refusing to replace a non-Primer directory: ${directory}`);
  }
  if (developmentOnly && manifest.kind !== 'development') throw new Error('Development output cannot replace an immutable release.');
  if (!developmentOnly) {
    for (const file of Object.keys(manifest.hostedFiles ?? {})) {
      if (!safeRelative(file)) throw new Error('Invalid existing hosted inventory.');
      if (await lstat(path.join(directory, file)).catch(error => { if (error.code === 'ENOENT') return null; throw error; })) {
        throw new Error('Offline delivery cannot replace a hosted archive.');
      }
    }
  }
}

export async function assembleDevelopment({root = defaultRoot, version, outputDirectory = path.join(root, 'dist/distribution/development/current'), environment = process.env} = {}) {
  const {build, files} = await readBuild(root);
  if (version && version !== build.version) throw new Error('Requested development version does not match the element build.');
  // The route and manifest, rather than a fabricated version/tag, identify previews.
  // A stable source checkout can still build a documentation preview here.
  await assertManagedDestination(outputDirectory, {developmentOnly: true});
  const source = developmentSource(root, environment);
  const {staging, manifest} = await writeSnapshot(outputDirectory, {kind: 'development', version: build.version, buildId: build.buildId, source, files, releasePath: '/development/current/'});
  await mkdir(path.dirname(outputDirectory), {recursive: true});
  await replaceDirectory(staging, outputDirectory);
  return {directory: outputDirectory, manifest};
}

export async function assembleRelease({root = defaultRoot, verifyBuild} = {}) {
  const packageVersion = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8')).version;
  parseReleaseVersion(packageVersion);
  const tag = git(root, ['describe', '--exact-match', '--tags', '--match', `v${packageVersion}`, 'HEAD']);
  if (tag !== `v${packageVersion}`) throw new Error('Release tag must exactly match the package version.');
  if (git(root, ['status', '--porcelain', '--untracked-files=all'])) throw new Error('Release assembly requires a clean source checkout, including untracked files.');
  if (verifyBuild) await verifyBuild();
  else execFileSync(process.execPath, ['scripts/build-elements.mjs', '--check'], {cwd: root, stdio: ['ignore', 'pipe', 'pipe']});
  if (git(root, ['status', '--porcelain', '--untracked-files=all'])) throw new Error('Build verification modified the source checkout.');
  const {build, files} = await readBuild(root);
  if (build.version !== packageVersion || build.development !== false) throw new Error('Release element build must match the package version and be marked non-development.');
  await assertArchive(root);
  const directory = path.join(root, 'releases', packageVersion);
  const source = {commit: git(root, ['rev-parse', 'HEAD']), tag, dirty: false, development: false};
  const {staging, manifest} = await writeSnapshot(directory, {kind: 'release', version: packageVersion, buildId: build.buildId, source, files, releasePath: `/releases/${packageVersion}/`});
  try {
    const existing = await readFile(path.join(directory, 'manifest.json'), 'utf8').catch(error => {
      if (error.code === 'ENOENT') return null;
      throw error;
    });
    if (existing !== null) {
      if (existing !== json(manifest)) throw new Error(`Immutable release ${packageVersion} already exists with different bytes or provenance.`);
      await verifyRelease(directory);
    } else {
      await mkdir(path.dirname(directory), {recursive: true});
      await rename(staging, directory);
    }
    return {directory, manifest};
  } finally {
    await rm(staging, {recursive: true, force: true});
  }
}

export async function renderChannelAssets({root = defaultRoot} = {}) {
  const mapping = JSON.parse(await readFile(path.join(root, 'release-channels.json'), 'utf8'));
  if (!mapping || typeof mapping !== 'object' || Array.isArray(mapping)) throw new Error('Channel mapping must be an object.');
  const assets = {};
  for (const [channel, version] of Object.entries(mapping)) {
    validateChannel(channel, version);
    const manifest = await verifyRelease(path.join(root, 'releases', version));
    if (manifest.version !== version) throw new Error(`Channel ${channel} archive does not match ${version}.`);
    assets[`channels/${channel}/primer.js`] = renderHostedLoader({version, buildId: manifest.buildId, releasePath: `/releases/${version}/`});
  }
  return assets;
}

export async function copyReleaseAssets({root = defaultRoot, outputDirectory, includeDevelopment = true} = {}) {
  if (!outputDirectory) throw new Error('A static outputDirectory is required.');
  const versions = await assertArchive(root);
  const channels = await renderChannelAssets({root});
  let development;
  const developmentDirectory = path.join(root, 'dist/distribution/development/current');
  if (includeDevelopment) {
    try { development = await verifyRelease(developmentDirectory, {allowDevelopment: true}); }
    catch (error) { if (error.code !== 'ENOENT') throw error; }
  }
  await mkdir(outputDirectory, {recursive: true});
  for (const version of versions) await cp(path.join(root, 'releases', version), path.join(outputDirectory, 'releases', version), {recursive: true, force: false, errorOnExist: true});
  for (const [relative, content] of Object.entries(channels)) {
    const target = path.join(outputDirectory, relative);
    await mkdir(path.dirname(target), {recursive: true});
    await writeFile(target, content);
  }
  if (development) await cp(developmentDirectory, path.join(outputDirectory, 'development/current'), {recursive: true});
  return {releases: versions, channels: Object.keys(channels), development: development?.version ?? null};
}

async function replaceDirectory(staging, destination) {
  const backup = `${destination}.previous-${randomUUID()}`;
  let backedUp = false;
  try {
    try { await rename(destination, backup); backedUp = true; }
    catch (error) { if (error.code !== 'ENOENT') throw error; }
    try { await rename(staging, destination); }
    catch (error) { if (backedUp) await rename(backup, destination); throw error; }
    if (backedUp) await rm(backup, {recursive: true, force: true});
  } finally {
    await rm(staging, {recursive: true, force: true});
  }
}

export async function deliverOfflineRelease({releaseDirectory, destination, allowDevelopment = false} = {}) {
  if (!releaseDirectory || !destination) throw new Error('Offline delivery needs a releaseDirectory and destination.');
  const manifest = await verifyRelease(releaseDirectory, {allowDevelopment});
  const source = await realpath(releaseDirectory);
  const target = path.resolve(destination);
  if (target === source || target.startsWith(`${source}${path.sep}`) || source.startsWith(`${target}${path.sep}`)) throw new Error('Offline destination must be separate from the source archive.');
  await assertManagedDestination(target);
  const staging = `${target}.next-${randomUUID()}`;
  await mkdir(staging, {recursive: true});
  try {
    for (const file of Object.keys(manifest.files)) {
      await mkdir(path.dirname(path.join(staging, file)), {recursive: true});
      await cp(path.join(source, file), path.join(staging, file));
    }
    await cp(path.join(source, 'manifest.json'), path.join(staging, 'manifest.json'));
    await verifyRelease(staging, {allowDevelopment, offline: true});
    await replaceDirectory(staging, target);
    return {directory: target, manifest};
  } finally {
    await rm(staging, {recursive: true, force: true});
  }
}
