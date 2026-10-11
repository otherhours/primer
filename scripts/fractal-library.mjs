import {createRequire} from 'node:module';
import {cp, mkdir, readFile, rm, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {studies, questions} from '../prototypes/studies.mjs';

const require = createRequire(import.meta.url);
export const root = fileURLToPath(new URL('../', import.meta.url));
export const workspace = path.join(root, 'work/fractal');
export const destination = path.join(workspace, 'site');
export const familyHandle = group => group.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
export const studyHandle = study => studies.filter(s => s.group === study.group).length === 1
  ? familyHandle(study.group) : `${familyHandle(study.group)}--${study.id}`;

// Only authored public demo assets enter the Fractal server and static export.
const assets = ['prototypes', 'dist', 'styles', 'assets', 'packages/brand', 'examples'];
export async function prepareLibrary() {
  for (const dir of ['components', 'docs', 'public']) {
    await rm(path.join(workspace, dir), {recursive: true, force: true});
    await mkdir(path.join(workspace, dir), {recursive: true});
  }
  for (const asset of assets) {
    const target = path.join(workspace, 'public/demos', asset);
    await mkdir(path.dirname(target), {recursive: true});
    await cp(path.join(root, asset), target, {recursive: true});
  }
  await writeFile(path.join(workspace, 'public/demos/index.html'), '<!doctype html><html lang="en" data-primer-theme="light"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=../"><title>Prototype library</title></head><body><a href="../">Fractal library</a></body></html>');
  await writeFile(path.join(workspace, 'public/demos/prototypes/index.html'), '<!doctype html><html lang="en" data-primer-theme="light"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=../../"><title>Prototype library</title></head><body><a href="../../">Fractal library</a></body></html>');
  const groups = [...new Set(studies.map(s => s.group))];
  for (const [index, group] of groups.entries()) {
    const handle = familyHandle(group);
    const folder = path.join(workspace, 'components', handle);
    await mkdir(folder, {recursive: true});
    const members = studies.filter(s => s.group === group);
    await writeFile(path.join(workspace, 'docs', handle + '.md'), `---\ntitle: ${JSON.stringify(group)}\n---\n## ${questions[group].question}\n\n### Try this\n\n${questions[group].try}\n\n### Scope and limitations\n\n${questions[group].limit}\n`);
    await writeFile(path.join(folder, `${handle}.config.json`), JSON.stringify({
      label: group,
      title: questions[group].question,
      handle,
      order: index + 1,
      default: members[0].id,
      preview: null,
      status: 'exploration',
      notes: `## ${questions[group].question}\n\n### Try this\n\n${questions[group].try}\n\n### Scope and limitations\n\n${questions[group].limit}\n\nUse the link above the demo to open it full page. Reset saved tasks using the demo’s own Reset demo control. Some alternatives share saved tasks; reload a preview after changing tasks in another alternative.`,
      variants: members.map(s => ({
        name: s.id, label: s.name,
        status: s.stage === 'Original' ? 'original' : s.stage === 'Reference' || s.stage === 'Visual study' ? 'reference' : 'exploration',
        context: {name: s.name, note: s.note, url: '/demos/' + s.url}
      }))
    }, null, 2));
    await writeFile(path.join(folder, `${handle}.hbs`), `<!doctype html>
<html lang="en" data-primer-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{{name}}</title>
<link rel="stylesheet" href="{{path '/demos/dist/tokens.css'}}"><link rel="stylesheet" href="{{path '/demos/styles/type.css'}}">
<style>html,body{margin:0;height:100%;}body{display:flex;flex-direction:column;font:var(--primer-font-size-small)/1.5 var(--primer-font-body);background:var(--primer-color-canvas);color:var(--primer-color-text);}header{padding:8px 12px;background:var(--primer-color-raised);color:var(--primer-color-text);display:flex;gap:16px;align-items:center;flex-wrap:wrap;}a{color:inherit;text-underline-offset:3px;}iframe{width:100%;flex:1;min-height:0;border:0;}a:focus-visible{outline:2px solid var(--primer-color-focus);outline-offset:3px;}</style></head>
<body><header><a href="{{path url}}" target="_blank" rel="noopener">Open {{name}} full page ↗</a><span>{{note}}</span></header><iframe src="{{path url}}" title="{{name}}"></iframe></body></html>\n`);
  }
  const guide = await readFile(path.join(root, 'docs/prototypes.md'), 'utf8');
  await writeFile(path.join(workspace, 'docs/index.md'), `---\ntitle: Prototype library\n---\n${guide.split('## Run and share')[0].replace(/^# .+\n/, '')}`);
}

export function createLibrary({live = false} = {}) {
  const fractal = require('@frctl/fractal').create();
  fractal.set('project.title', 'Primer · Prototype library');
  fractal.components.set('label', 'Studies');
  fractal.components.set('path', path.join(workspace, 'components'));
  fractal.components.set('default.preview', null);
  fractal.components.set('default.status', 'exploration');
  fractal.components.set('statuses', {
    exploration: {label: 'Exploration', description: 'A direction to review; not an approved implementation.', color: '#976e4d'},
    original: {label: 'Original', description: 'Preserved earlier presentation.', color: '#6a6962'},
    reference: {label: 'Reference', description: 'Visual reference or specimen.', color: '#5c5a54'}
  });
  fractal.docs.set('path', path.join(workspace, 'docs'));
  fractal.docs.set('default.status', null);
  fractal.web.set('static', live
    ? [...assets.map(asset => ({path: path.join(root, asset), mount: '/demos/' + asset})), {path: path.join(workspace, 'public'), mount: '/'}]
    : {path: path.join(workspace, 'public'), mount: '/'});
  fractal.web.set('builder.dest', destination);
  fractal.web.theme(require('@frctl/mandelbrot')({
    skin: {name: 'white', accent: '#976e4d', complement: '#111110', links: '#815c40'},
    nav: ['search', 'components', 'docs'],
    panels: [],
    styles: ['default', '/demos/prototypes/fractal.css'],
    labels: {panels: {notes: 'Review notes', html: 'Embed HTML', context: 'Study details'}}
  }));
  return fractal;
}

export async function buildLibrary() {
  await prepareLibrary();
  const builder = createLibrary().web.builder();
  builder.on('error', error => { throw error; });
  await builder.build();
  // Translate old library selections to native Fractal variant routes.
  const routes = Object.fromEntries(studies.map(s => [s.id, `components/detail/${studyHandle(s)}.html`]));
  routes['board-index'] = 'index.html';
  const home = path.join(destination, 'index.html');
  const html = await readFile(home, 'utf8');
  const script = `<script>const legacyRoutes=${JSON.stringify(routes)};const legacyId=location.hash.slice(1).split('&')[0];if(legacyRoutes[legacyId]&&legacyId!=='board-index')location.replace(legacyRoutes[legacyId]);</script>`;
  await writeFile(home, html.replace('</body>', script + '</body>'));
  return destination;
}
