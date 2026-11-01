import {readdir, readFile, stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root = fileURLToPath(new URL('../site/',import.meta.url));
const base = (process.env.PRIMER_SITE_BASE || '/').replace(/\/$/,'') + '/';
for (const directory of ['dist/elements', 'dist/distribution']) {
  if (await stat(path.join(root, directory)).catch(error => {
    if (error.code === 'ENOENT') return null;
    throw error;
  })) throw new Error(`Component assets must use canonical release/development routes, not ${directory}.`);
}
async function files(dir) {
  const entries = await readdir(dir,{withFileTypes:true});
  return (await Promise.all(entries.map(entry => entry.isDirectory() ? files(path.join(dir,entry.name)) : [path.join(dir,entry.name)]))).flat();
}
const broken = new Set();
let checked = 0;
for (const file of (await files(root)).filter(file=>file.endsWith('.html'))) {
  const html = await readFile(file,'utf8');
  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const value=match[1];
    if (/^(?:https?:|data:|mailto:|#)/.test(value)) continue;
    const url = new URL(value, `https://example.invalid${base}${path.relative(root,file)}`);
    if (!url.pathname.startsWith(base)) {broken.add(`${path.relative(root,file)} → outside base: ${url.pathname}`);continue;}
    const target=path.join(root,decodeURIComponent(url.pathname.slice(base.length)));
    try {await stat(target);checked++;} catch {broken.add(`${path.relative(root,file)} → ${url.pathname}`);}
  }
}
if (broken.size) throw new Error(`Broken site paths:\n${[...broken].join('\n')}`);
console.log(`Verified ${checked} internal links and asset paths under ${base}.`);
