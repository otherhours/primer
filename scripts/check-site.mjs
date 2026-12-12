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

function* attributes(html) {
  // Check generated markup only. Keep script src, skip inline JS and CSS.
  const markup = html.replace(/<!--[\s\S]*?-->|(<(script|style)\b[^>]*>)[\s\S]*?<\/\2>/gi, '$1');
  for (const [tag, name] of markup.matchAll(/<([a-z][\w-]*)\b[^>]*>/gi)) {
    for (const [, attr, , value] of tag.matchAll(/\s(id|href|src)=(["'])(.*?)\2/gs)) {
      yield {name, attr, value};
    }
  }
}

let checked = 0;
const ids = new Map();
const fragments = [];
const downloads = new Set();
for (const file of published) {
  if (!file.endsWith('.html')) continue;
  const html = await readFile(path.join(root, file), 'utf8');
  const pageIds = new Set();
  ids.set(file, pageIds);
  for (const {name, attr, value} of attributes(html)) {
    if (attr === 'id') {
      pageIds.add(value);
      continue;
    }
    if (/^(?:[a-z][\w+.-]*:|\/\/)/i.test(value)) continue;
    const url = new URL(value, `https://example.invalid${base}${file}`);
    if (!url.pathname.startsWith(base)) {
      broken.add(`${file} → outside base: ${url.pathname}`);
      continue;
    }
    const target = decodeURIComponent(url.pathname.slice(base.length));
    const output = published.has(target) ? target : path.join(target, 'index.html');
    if (!published.has(output)) {
      broken.add(`${file} → ${url.pathname}`);
      continue;
    }
    checked++;
    if (output.endsWith('.zip')) downloads.add(output);
    // Preview frames and standalone examples can create their targets at runtime.
    if (name === 'a' && url.hash && output.endsWith('.html') &&
        !/^(?:examples|preview|web-preview|web-react)\//.test(output)) {
      const id = decodeURIComponent(url.hash.slice(1).split(':~:')[0]);
      if (id && !/^top$/i.test(id)) fragments.push({file, output, id, value});
    }
  }
}
for (const {file, output, id, value} of fragments) {
  if (!ids.get(output).has(id)) broken.add(`${file} → ${value} (missing fragment in ${output})`);
}
for (const file of downloads) {
  if (!(await stat(path.join(root, file))).size) broken.add(`${file} → empty download`);
}
if (broken.size) throw new Error(`Broken site paths:\n${[...broken].join('\n')}`);
console.log(`Verified ${checked} internal links and asset paths, ${fragments.length} fragments, ${downloads.size} downloads and ${rules.length} redirects under ${base}.`);
