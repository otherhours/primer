import {randomUUID} from 'node:crypto';
import {cp, lstat, mkdir, readFile, rename, rm, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {buildOutputRoutes} from './hosting.mjs';
import {defaultRoot, requiredReleaseFiles, verifyRelease} from './releases.mjs';

async function linkedProject(root) {
  const contents = await readFile(path.join(root, '.vercel/project.json'), 'utf8').catch(error => {
    if (error.code === 'ENOENT') return null;
    throw error;
  });
  if (contents === null) return null;
  const project = JSON.parse(contents);
  const result = {};
  for (const key of ['projectId', 'orgId']) {
    if (typeof project[key] !== 'string' || !/^[A-Za-z0-9_-]+$/.test(project[key])) throw new Error(`Invalid Vercel project linkage: ${key}`);
    result[key] = project[key];
  }
  return result;
}

/** Package only the verified component development fixture. This never deploys. */
export async function packageComponentPreview({root = defaultRoot, output = path.join(root, 'work/component-preview/.vercel/output')} = {}) {
  root = path.resolve(root);
  output = path.resolve(output);
  const archive = path.join(root, 'dist/distribution/development/current');
  if (output === root || root.startsWith(`${output}${path.sep}`) || output === archive || archive.startsWith(`${output}${path.sep}`) || output.startsWith(`${archive}${path.sep}`)) {
    throw new Error('Component preview output must be separate from source inputs.');
  }
  if (path.basename(output) !== 'output' || path.basename(path.dirname(output)) !== '.vercel') throw new Error('Component preview output must use a generated .vercel/output directory.');
  const manifest = await verifyRelease(archive, {allowDevelopment: true});
  if (manifest.kind !== 'development') throw new Error('Component preview requires a development snapshot.');
  if (Object.keys(manifest.files).sort().join('\n') !== [...requiredReleaseFiles].sort().join('\n') || Object.keys(manifest.hostedFiles ?? {}).join('\n') !== 'primer.js') {
    throw new Error('Component preview accepts only the known browser runtime, theme, declarations, API metadata, and hosted loader.');
  }
  const index = await readFile(path.join(root, 'examples/elements.html'));
  const project = await linkedProject(root);
  const projectTarget = path.join(path.dirname(output), 'project.json');
  const projectSource = path.join(root, '.vercel/project.json');
  const staging = `${output}.next-${randomUUID()}`;
  const backup = `${output}.previous-${randomUUID()}`;
  const stagedProject = `${projectTarget}.next-${randomUUID()}`;
  let previousOutput = false;
  let installedOutput = false;
  try {
    const target = path.join(staging, 'static/development/current');
    await mkdir(target, {recursive: true});
    // No source-directory copy: the release manifest is the complete allowlist.
    for (const file of [...Object.keys(manifest.files), ...Object.keys(manifest.hostedFiles ?? {}), 'manifest.json']) {
      const destination = path.join(target, file);
      await mkdir(path.dirname(destination), {recursive: true});
      await cp(path.join(archive, file), destination);
    }
    await verifyRelease(target, {allowDevelopment: true});
    await writeFile(path.join(staging, 'static/index.html'), index);
    await writeFile(path.join(staging, 'config.json'), `${JSON.stringify({version: 3, routes: buildOutputRoutes()}, null, 2)}\n`);
    if (project && projectTarget !== projectSource) await writeFile(stagedProject, `${JSON.stringify(project, null, 2)}\n`);

    const existing = await lstat(output).catch(error => {
      if (error.code === 'ENOENT') return null;
      throw error;
    });
    if (existing && (!existing.isDirectory() || existing.isSymbolicLink())) throw new Error('Component preview output must be a directory.');
    if (existing) { await rename(output, backup); previousOutput = true; }
    await rename(staging, output);
    installedOutput = true;
    if (project && projectTarget !== projectSource) await rename(stagedProject, projectTarget);
    if (previousOutput) await rm(backup, {recursive: true, force: true});
    return output;
  } catch (error) {
    if (installedOutput) await rm(output, {recursive: true, force: true});
    if (previousOutput) await rename(backup, output);
    throw error;
  } finally {
    await rm(staging, {recursive: true, force: true});
    await rm(stagedProject, {force: true});
  }
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  console.log(`Packaged component preview without deployment: ${await packageComponentPreview()}`);
}
