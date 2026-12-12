import {writeRegistry} from './registry/build.mjs';
import {preview, webReactPreview} from './registry/preview.mjs';
import {cp, mkdir, readFile, readdir, rm, writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url));
const base = (process.env.PRIMER_SITE_BASE || '/').replace(/\/$/, '') + '/';
const canonical = 'https://otherhours.gitlab.io/primer/';
const site = process.env.PRIMER_SITE_URL ? new URL(base, process.env.PRIMER_SITE_URL).href : canonical;
const target = path.join(root, 'catalog/public');
await rm(target, {recursive:true, force:true});
await mkdir(target, {recursive:true});
for (const item of ['dist','styles/type.css','styles/desktop.css','styles/controls.css','styles/controls.js','assets/fonts']) {
  await mkdir(path.dirname(path.join(target,item)), {recursive:true});
  await cp(path.join(root,item), path.join(target,item), {recursive: true});
}
const redirects = await readFile(path.join(root, 'catalog/redirects.txt'), 'utf8');
await writeFile(path.join(target, '_redirects'), redirects.replace(/^\//gm, () => base));
const brandSource = path.join(root, 'assets/brand');
const publicBrand = path.join(target, 'assets/brand');
await mkdir(publicBrand, {recursive: true});
for (const name of ['primer-mark.svg', 'primer-mark-light.svg', 'primer-mark-dark.svg']) {
  await cp(path.join(brandSource, 'mark.svg'), path.join(publicBrand, name));
}
for (const directory of [target, publicBrand]) {
  await cp(path.join(brandSource, 'favicon.svg'), path.join(directory, 'favicon.svg'));
}
await mkdir(path.join(target,'examples'), {recursive:true});
await cp(path.join(root,'examples/basic-app.html'), path.join(target,'examples/basic-app.html'));
await cp(path.join(root,'examples/desktop-density.html'), path.join(target,'examples/desktop-density.html'));
await cp(path.join(root,'examples/desktop-open-canvas.html'), path.join(target,'examples/desktop-open-canvas.html'));
await cp(path.join(root,'examples/desktop-side-rail.html'), path.join(target,'examples/desktop-side-rail.html'));
await cp(path.join(root,'examples/screens'), path.join(target,'examples/screens'), {recursive:true});
writeRegistry(path.join(target, 'r'));
await cp(path.join(root, 'scripts/registry/diff.mjs'), path.join(target, 'r/diff.mjs'));
await preview(path.join(target, 'preview'));
await cp(path.join(root, 'catalog/web-preview'), path.join(target, 'web-preview'), {recursive: true});
await webReactPreview(path.join(target, 'web-react'));
execFileSync('python3', [path.join(root, 'scripts/pack-starter.py'), path.join(target, 'examples/primer-react-vite.zip'), site]);
execFileSync('python3', [path.join(root, 'scripts/pack-starter.py'), '--dialog', path.join(target, 'examples/primer-dialog-vite.zip'), site]);
execFileSync('python3', [path.join(root, 'scripts/pack-starter.py'), path.join(target, 'examples/primer-web.zip'), site, target]);
execFileSync('python3', [path.join(root, 'scripts/pack-starter.py'), '--registry', path.join(target, 'examples/acme-registry.zip')]);
const kitDirectory = path.join(target, 'design');
const kitArchive = execFileSync('python3', [
  path.join(root, 'scripts/pack-design.py'), '--output', kitDirectory,
], {encoding: 'utf8'}).trim();
await cp(kitArchive, path.join(kitDirectory, 'primer-design.zip'));
await cp(path.join(root, 'docs/design-screens'), path.join(target, 'design-screens'), {recursive: true});
const guides = path.join(root,'catalog/src/content/docs/guides');
await mkdir(guides,{recursive:true});
// Starlight drops dots from slugs, so migrating-to-1.0.md is published as guides/migrating-to-1-0/.
const slugOf = name => name.replace(/\.md$/, '').replace(/\./g, '-');
const documents = (await readdir(path.join(root,'docs'))).filter(name=>name.endsWith('.md'));
const published = documents.map(name => `${slugOf(name)}.md`);
for (const name of await readdir(guides)) if (!published.includes(name)) await rm(path.join(guides,name));
for (const name of documents) {
  const text = await readFile(path.join(root,'docs',name),'utf8');
  const title = text.match(/^# (.+)/)?.[1] || name;
  const body = text
    .replaceAll(canonical + 'r/', site + 'r/')
    // Treat site-relative guide links consistently on root and project Pages.
    .replace(/\]\(\/(?!\/)/g, '](' + base)
    .replaceAll('](design-screens/', `](${base}design-screens/`)
    .replaceAll('](screens/', `](${base}examples/screens/`)
    .replace(/^# .+\n/, '')
    .replace(/\]\((?:\.\/)?([\w.-]+?)\.md(#[^)]*)?\)/g, (_,slug,anchor='') => `](${base}guides/${slugOf(slug)}/${anchor})`);
  await writeFile(path.join(guides,`${slugOf(name)}.md`), `---\ntitle: ${JSON.stringify(title)}\neditUrl: https://gitlab.com/otherhours/primer/-/edit/main/docs/${name}\n---\n${body}`);
}
console.log(`Synced ${documents.length} guides.`);
