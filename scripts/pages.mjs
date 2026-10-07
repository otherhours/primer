import {cp, mkdir, readFile, rm, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const site = path.join(root, 'site');
const files = [
  'dist/tokens.css',
  'dist/themes.json',
  'styles/type.css',
  'catalog/catalog.css',
  'catalog/catalog.mjs',
  'assets/fonts/outfit-latin-wght-normal.woff2',
  'assets/fonts/OFL.txt',
  'assets/brand/favicon.svg',
  'assets/brand/primer-mark.svg',
];

await rm(site, {recursive: true, force: true});
for (const file of files) {
  const target = path.join(site, file);
  await mkdir(path.dirname(target), {recursive: true});
  await cp(path.join(root, file), target);
}

const html = (await readFile(path.join(root, 'catalog/index.html'), 'utf8'))
  .replaceAll('href="/', 'href="')
  .replaceAll('src="/', 'src="');
if (/href="\/|src="\/|<<<<<<<|>>>>>>>/.test(html)) throw new Error('Catalog HTML is not ready to publish.');
await writeFile(path.join(site, 'index.html'), html);
await writeFile(path.join(site, '.nojekyll'), '');
console.log('Assembled GitHub Pages catalog in site/.');
