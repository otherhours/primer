import {cp, mkdir, readFile, rename, rm, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {buildOutputRoutes} from './hosting.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));

// Package only the verified static output, never the source checkout or env files.
export async function packageVercelOutput({site = path.join(root, 'site'), output = path.join(root, '.vercel/output')} = {}) {
  await readFile(path.join(site, 'index.html'));
  const staging = `${output}.next-${process.pid}`;
  await rm(staging, {recursive: true, force: true});
  await mkdir(staging, {recursive: true});
  try {
    await cp(site, path.join(staging, 'static'), {recursive: true});
    await writeFile(path.join(staging, 'config.json'), `${JSON.stringify({version: 3, routes: buildOutputRoutes()}, null, 2)}\n`);
    await rm(output, {recursive: true, force: true});
    await rename(staging, output);
  } finally {
    await rm(staging, {recursive: true, force: true});
  }
  return output;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  console.log(`Packaged static Vercel output: ${await packageVercelOutput()}`);
}
