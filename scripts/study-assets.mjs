import {cp, mkdir, readFile, readdir, rm, stat, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {studies} from '../prototypes/studies.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const runtimeFile = /\.(?:html|css|js|json|svg|png|jpe?g|webp|gif|ico|woff2?|txt)$/i;
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

export function studyIndexHtml() {
  const projects = [...new Set(studies.map(study => study.project))];
  return `<!doctype html>
<html lang="en" data-primer-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Primer · All studies</title><link rel="stylesheet" href="dist/tokens.css"><link rel="stylesheet" href="styles/type.css"><style>body{margin:0;padding:var(--primer-space-5)}main{max-width:70rem;margin:auto}li{margin-bottom:var(--primer-space-4)}small{display:block;color:var(--primer-color-muted)}a{color:var(--primer-color-accent)}code{overflow-wrap:anywhere}</style></head>
<body class="primer"><main><p><a href="index.html">Open the interactive study library</a></p><h1>Prototypes and mockups</h1><p>${studies.length} studies across ${projects.length} projects. This index works without JavaScript.</p>
${projects.map(project => `<section><h2>${escape(project)}</h2><ul>${studies.filter(study => study.project === project).map(study => {
    const sourceUrl = /^https?:\/\//.test(study.source) ? study.source : `https://gitlab.com/hyugin/primer/-/${study.source.endsWith('/') ? 'tree' : 'blob'}/main/${study.source}`;
    return `<li><a href="${escape(study.url)}">${escape(study.name)}</a> · ${study.kind} · ${study.lifecycle}<small>${escape(study.note)}</small><small>Source: <a href="${escape(sourceUrl)}"><code>${escape(study.source)}</code></a></small></li>`;
  }).join('\n')}</ul></section>`).join('\n')}
</main></body></html>\n`;
}

// Mirror the local library beneath /studies/ so authored relative URLs and
// bookmark IDs work unchanged. Copy runtime assets, never the entire checkout.
export async function buildStudyAssets(target = path.join(root, 'catalog/public/studies')) {
  await rm(target, {recursive: true, force: true});
  const visited = new Set();
  async function copy(relative) {
    const file = path.resolve(root, relative);
    const safePath = path.relative(root, file);
    if (safePath.startsWith('..') || path.isAbsolute(safePath)) throw new Error(`Study asset escapes repository: ${relative}`);
    if (safePath.split(path.sep).some(part => part.startsWith('.') || part === 'node_modules')) throw new Error(`Study references a private asset: ${relative}`);
    if (visited.has(safePath)) return;
    visited.add(safePath);
    if (!(await stat(file)).isFile()) throw new Error(`Study asset must be a file: ${relative}`);
    await mkdir(path.dirname(path.join(target, safePath)), {recursive: true});
    await cp(file, path.join(target, safePath));
    if (!/\.(?:html|css|svg)$/.test(file)) return;
    let source = await readFile(file, 'utf8');
    if (safePath === 'index.html') {
      source = source.replace('href="prototypes/README.md"', 'href="browse.html"');
      // A refreshed preview must not combine new HTML with a cached old catalog.
      for (const asset of ['prototypes/catalog.js', 'prototypes/library.js', 'prototypes/library.css']) {
        const revision = createHash('sha256').update(await readFile(path.join(root, asset))).digest('hex').slice(0, 12);
        source = source.replaceAll(`"${asset}"`, `"${asset}?v=${revision}"`);
      }
      await writeFile(path.join(target, safePath), source);
    }
    source = source.replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/gi, '$1</script>');
    const resources = [
      ...[...source.matchAll(/(?:href|src)=["']([^"']+)["']/g)].map(match => match[1]),
      ...[...source.matchAll(/url\(["']?([^"')\s]+)["']?\)/g)].map(match => match[1]),
    ];
    for (let resource of resources) {
      resource = resource.replace(/&#(?:x([\da-f]+)|(\d+));/gi, (_, hex, decimal) => String.fromCodePoint(parseInt(hex || decimal, hex ? 16 : 10)))
        .replaceAll('&quot;', '"').replaceAll('&apos;', "'").replaceAll('&amp;', '&').replace(/^["']|["']$/g, '');
      if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(resource)) continue;
      if (resource.startsWith('/')) throw new Error(`Study requires a relative asset URL: ${safePath} → ${resource}`);
      const dependency = decodeURIComponent(resource.split(/[?#]/)[0]);
      if (dependency && !(safePath === 'index.html' && dependency === 'browse.html')) await copy(path.join(path.dirname(safePath), dependency));
    }
  }
  async function copyPrototypes(directory = 'prototypes') {
    for (const entry of await readdir(path.join(root, directory), {withFileTypes: true})) {
      if (entry.name.startsWith('.') || entry.name.startsWith('_') || ['collections', 'node_modules'].includes(entry.name)) continue;
      const relative = path.join(directory, entry.name);
      if (entry.isDirectory()) await copyPrototypes(relative);
      else if (runtimeFile.test(entry.name)) await copy(relative);
    }
  }
  await copy('index.html');
  await copyPrototypes();
  for (const study of studies) if (!/^https?:\/\//.test(study.url)) await copy(study.url.split(/[?#]/)[0]);
  await writeFile(path.join(target, 'browse.html'), studyIndexHtml());
  return visited.size;
}
