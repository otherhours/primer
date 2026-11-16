import test, {before, after} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, mkdir, readFile, readdir, rm, stat, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {pathToFileURL, fileURLToPath} from 'node:url';
import {buildStudyAssets} from '../scripts/study-assets.mjs';
import {studies} from '../prototypes/studies.mjs';
import {createHash} from 'node:crypto';

const temporary = await mkdtemp(path.join(tmpdir(), 'primer-study-assets-'));
const target = path.join(temporary, 'studies');

before(async () => {
  await mkdir(target);
  await writeFile(path.join(target, 'old-private-export.json'), 'stale output');
  await buildStudyAssets(target);
});
after(() => rm(temporary, {recursive: true, force: true}));

async function files(directory = target) {
  return (await Promise.all((await readdir(directory, {withFileTypes: true})).map(entry => entry.isDirectory()
    ? files(path.join(directory, entry.name))
    : path.join(directory, entry.name)))).flat();
}

test('the deployed library retains every registered preview and its query route', async () => {
  for (const study of studies) {
    if (/^https?:\/\//.test(study.url)) continue;
    const destination = new URL(study.url, pathToFileURL(`${target}/`));
    assert.ok(destination.pathname.startsWith(`${target}/`), `Preview escaped library: ${study.id}`);
    assert.ok((await stat(fileURLToPath(destination))).isFile(), `Missing deployed preview: ${study.url}`);
  }
  const catalog = await readFile(path.join(target, 'prototypes/catalog.js'), 'utf8');
  for (const study of studies) assert.ok(catalog.includes(JSON.stringify(study.url)), `Route changed during packaging: ${study.url}`);
});

test('the published shell refreshes cached catalog, behavior and appearance assets', async () => {
  const html = await readFile(path.join(target, 'index.html'), 'utf8');
  const resources = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(match => match[1]);
  for (const asset of ['prototypes/catalog.js', 'prototypes/library.js', 'prototypes/library.css']) {
    const resource = resources.find(url => url.split('?')[0] === asset);
    const url = new URL(resource, 'https://primer.invalid/studies/');
    const revision = createHash('sha256').update(await readFile(path.join(target, asset))).digest('hex').slice(0, 12);
    assert.equal(url.searchParams.get('v'), revision, `A cached older ${asset} could override the current study`);
  }
});

test('deployment includes dynamic images, nested app assets, and foundation dependencies', async () => {
  for (const resource of [
    'prototypes/reading-room/assets/reading-desk.png',
    'prototypes/duet/dist/app.js',
    'prototypes/duet/dist/assets/fonts/outfit-latin-wght-normal.woff2',
    'prototypes/workbench/today-layouts.css',
    'prototypes/workshop/tally.js',
    'dist/tokens.css',
    'styles/type.css',
    'assets/fonts/outfit-latin-wght-normal.woff2',
    'packages/brand/assets/primer/mark.svg',
    'packages/brand/manifest.json',
  ]) assert.ok((await stat(path.join(target, resource))).isFile(), `Missing runtime dependency: ${resource}`);
});

test('packaging clears stale output and keeps authoring and private files out', async () => {
  const published = (await files()).map(file => path.relative(target, file).split(path.sep).join('/'));
  assert.ok(!published.includes('old-private-export.json'), 'Rebuild must remove stale published files');
  for (const file of published) {
    assert.doesNotMatch(file, /(?:^|\/)\.[^/]+(?:\/|$)/, `Hidden project metadata published: ${file}`);
    assert.doesNotMatch(file, /(?:^|\/)(?:\.git|\.vercel|\.agents|node_modules|_templates|collections|scripts)(?:\/|$)/, `Private or authored directory published: ${file}`);
    assert.doesNotMatch(file, /(?:^|\/)\.env(?:\.|$)|\.(?:mjs|fragment|zip)$/i, `Private or authored file published: ${file}`);
  }
});

test('hosted fallback inventory links to public previews and repository source', async () => {
  const html = await readFile(path.join(target, 'browse.html'), 'utf8');
  for (const study of studies) {
    // HTML escapes query separators while preserving each original route.
    assert.ok(html.includes(study.url.replaceAll('&', '&amp;')), `Fallback is missing preview: ${study.id}`);
  }
  assert.match(html, /https:\/\/gitlab\.com\/hyugin\/primer\/-\/(?:blob|tree)\/main\//);
  assert.doesNotMatch(html, /href=["'](?:prototypes\/collections\/|prototypes\/_templates\/)/, 'Source links must leave the static deployment');
});

test('Fable studies remain external and are not packaged', async () => {
  const html = await readFile(path.join(target, 'browse.html'), 'utf8');
  const published = (await files()).map(file => path.relative(target, file).split(path.sep).join('/'));
  for (const id of ['backlog', 'recurring', 'sidebar-board']) {
    const study = studies.find(item => item.id === (id === 'sidebar-board' ? 'fable-sidebar-board-baseline' : `fable-${id}-study`));
    assert.ok(study.url.startsWith(`https://tally-demo-hyugin1.vercel.app/studies/${id}/`));
    assert.ok(html.includes(`href="${study.source}"`), `Missing external source: ${id}`);
    assert.ok(!published.some(file => file.startsWith(`prototypes/fable-${id}/`)), `Packaged Fable output: ${id}`);
  }
});
