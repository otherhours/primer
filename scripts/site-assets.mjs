import {cp, mkdir, readFile, readdir, rm, writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import {copyReleaseAssets} from './releases.mjs';
const root = fileURLToPath(new URL('../', import.meta.url));
const base = (process.env.PRIMER_SITE_BASE || '/').replace(/\/$/, '') + '/';
const target = path.join(root, 'catalog/public');
for (const mode of ['dark','light']) await cp(path.join(root,`assets/brand/primer-mark-${mode}.svg`),path.join(root,`catalog/src/assets/primer-mark-${mode}.svg`));
await rm(target, {recursive:true, force:true});
await mkdir(target, {recursive:true});
for (const item of ['dist','styles/type.css','styles/desktop.css','assets/fonts','assets/brand/primer-mark.svg','assets/brand/primer-mark-dark.svg','assets/brand/primer-mark-light.svg','assets/brand/favicon.svg']) {
  await mkdir(path.dirname(path.join(target,item)), {recursive:true});
  const options = item === 'dist'
    ? {recursive: true, filter: source => !['elements', 'distribution'].includes(path.relative(path.join(root, 'dist'), source).split(path.sep)[0])}
    : {recursive: true};
  await cp(path.join(root,item), path.join(target,item), options);
}
await cp(path.join(root,'assets/brand/favicon.svg'), path.join(target,'favicon.svg'));
const distribution = await copyReleaseAssets({root, outputDirectory: target});
await mkdir(path.join(target,'examples'), {recursive:true});
await cp(path.join(root, 'examples/news-reader'), path.join(target, 'examples/news-reader'), {recursive: true});
const example = (await readFile(path.join(root,'examples/basic-app.html'),'utf8')).replace('href="https://primer-opal.vercel.app/"', `href="${base}"`);
await writeFile(path.join(target,'examples/basic-app.html'),example);
for (const filename of ['elements.html', 'elements-offline.html']) {
  let source = await readFile(path.join(root, 'examples', filename), 'utf8');
  if (filename === 'elements-offline.html') source = source.replaceAll('../dist/distribution/development/current/', '../development/current/');
  await writeFile(path.join(target, 'examples', filename), source);
}
await cp(path.join(root,'examples/desktop-density.html'), path.join(target,'examples/desktop-density.html'));
await cp(path.join(root,'examples/desktop-open-canvas.html'), path.join(target,'examples/desktop-open-canvas.html'));
await cp(path.join(root,'examples/desktop-side-rail.html'), path.join(target,'examples/desktop-side-rail.html'));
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
    .replaceAll('](/examples/', `](${base}examples/`)
    .replaceAll('](design-screens/', `](${base}design-screens/`)
    .replace(/^# .+\n/, '')
    .replace(/\]\((?:\.\/)?([\w.-]+?)\.md(#[^)]*)?\)/g, (_,slug,anchor='') => `](${base}guides/${slugOf(slug)}/${anchor})`);
  await writeFile(path.join(guides,`${slugOf(name)}.md`), `---\ntitle: ${JSON.stringify(title)}\neditUrl: https://gitlab.com/hyugin/primer/-/edit/main/docs/${name}\n---\n${body}`);
}
console.log(`Synced guides, ${distribution.releases.length} releases, and ${distribution.development ? 'a development component distribution' : 'no development distribution'}.`);
