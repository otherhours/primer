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
const published = new Set((await files(root)).map(file => path.relative(root, file)));
const broken = new Set();

// GitLab Pages matches against the full request path, including a parallel
// deployment's prefix. Existing files take priority over redirect rules.
const rules = (await readFile(new URL('../catalog/redirects.txt', import.meta.url), 'utf8')).trim().split(/\r?\n/);
const redirects = (await readFile(path.join(root, '_redirects'), 'utf8')).trim().split(/\r?\n/);
if (rules.length !== redirects.length) broken.add('_redirects → unexpected rule count');
for (const [index, rule] of rules.entries()) {
  const [source] = rule.split(/\s+/);
  const expected = base + rule.slice(1);
  if (redirects[index] !== expected) broken.add(`_redirects line ${index + 1} → expected ${expected}`);
  const route = source.slice(1).replace(/\/$/, '');
  if ([route, route + '.html', route + '/index.html'].some(file => published.has(file))) {
    broken.add(`_redirects → a page shadows ${base}${route}`);
  }
}

let checked = 0;
for (const file of published) {
  if (!file.endsWith('.html')) continue;
  const html = await readFile(path.join(root, file), 'utf8');
  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const value=match[1];
    if (/^(?:https?:|data:|mailto:|#)/.test(value)) continue;
    const url = new URL(value, `https://example.invalid${base}${file}`);
    if (!url.pathname.startsWith(base)) {broken.add(`${file} → outside base: ${url.pathname}`);continue;}
    const target = decodeURIComponent(url.pathname.slice(base.length));
    if (published.has(target) || published.has(path.join(target, 'index.html'))) checked++;
    else broken.add(`${file} → ${url.pathname}`);
  }
}
if (broken.size) throw new Error(`Broken site paths:\n${[...broken].join('\n')}`);
console.log(`Verified ${checked} internal links and asset paths and ${rules.length} redirects under ${base}.`);
