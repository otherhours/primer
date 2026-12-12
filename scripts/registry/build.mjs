import {createHash} from 'node:crypto';
import {cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import ts from 'typescript';
import {compile} from '../tokens/index.mjs';
import {css} from '../tokens/exporters/css.mjs';

const read = path => readFileSync(path, 'utf8');
const json = value => JSON.stringify(value, null, 2) + '\n';
const digest = text => createHash('sha256').update(text).digest('hex');
const homepage = 'https://otherhours-primer.pages.dev';
const schema = 'https://ui.shadcn.com/schema/';
const items = {
  button: 'atom', input: 'atom', select: 'molecule', popover: 'molecule',
  'dropdown-menu': 'molecule', dialog: 'organism', 'data-table': 'organism',
  'command-palette': 'organism', workspace: 'template',
};

function foundation() {
  // Keep the canonical recipe intact. Only opt-in hosts receive a document
  // theme or margin reset. Body portals inherit the same system/accent choices.
  const tokens = css(compile().model, {scoped: true});
  const font = readFileSync('assets/fonts/Geist-Variable.woff2').toString('base64');
  const type = read('styles/type.css').replace('../assets/fonts/Geist-Variable.woff2', 'data:font/woff2;base64,' + font);
  const controls = read('styles/controls.css')
    .replace('  min-height: 100vh;', '')
    .replace('body { margin: 0; }', 'body.primer { margin: 0; min-height: 100vh; }');
  return [tokens, type, controls, read('registry/ui/controls.css'), read('registry/ui/workspace.css')].join('\n');
}

function file(name, content, type = 'registry:file') {
  return {path: 'registry/ui/' + name, type, target: '@ui/primer/' + name, content};
}

// Resolve each item's direct imports once. Both the CLI graph and discovery
// metadata follow the actual source, including the exact tested Radix versions.
function imports(source, versions) {
  const registryDependencies = new Set();
  const dependencies = new Set();
  for (const {fileName} of ts.preProcessFile(source).importedFiles) {
    if (fileName === 'react') continue;
    if (fileName.startsWith('./') && Object.hasOwn(items, fileName.slice(2))) {
      registryDependencies.add('@primer/' + fileName.slice(2));
    } else if (fileName.startsWith('@radix-ui/') && versions[fileName]) {
      dependencies.add(fileName + '@' + versions[fileName]);
    } else throw new Error('Unregistered dependency: ' + fileName);
  }
  if (!registryDependencies.size) registryDependencies.add('@primer/foundation');
  return {registryDependencies: [...registryDependencies].sort(), dependencies: [...dependencies].sort()};
}

export function registry() {
  const {version, devDependencies} = JSON.parse(read('package.json'));
  const contract = JSON.parse(read('dist/contract.json'));
  const base = {
    name: 'foundation', type: 'registry:item', title: 'Primer foundations',
    description: 'Self-contained web roles, Geist, controls and license notices.',
    files: [
      file('foundation.css', foundation()),
      file('LICENSE.txt', read('LICENSE')),
      file('GEIST-LICENSE.txt', read('assets/fonts/GEIST-LICENSE.txt')),
    ],
  };
  const theme = {
    name: 'tailwind', type: 'registry:item', title: 'Tailwind v4',
    description: 'Optional semantic utilities and scoped shadcn variables.',
    registryDependencies: ['@primer/foundation'],
    files: [file('tailwind.css', read('dist/tailwind.css'))],
  };
  const components = Object.entries(items).map(([name, level]) => {
    const spec = contract.specs.find(s => s.name === (name === 'dropdown-menu' ? 'menu' : name));
    if (spec?.status !== 'guidance') throw new Error('Missing guidance for ' + name);
    const source = read('registry/ui/' + name + '.tsx');
    return {
      name, type: level === 'template' ? 'registry:block' : 'registry:ui',
      title: name.replaceAll('-', ' ').replace(/\b\w/g, c => c.toUpperCase()),
      description: spec.summary, categories: [level], ...imports(source, devDependencies),
      files: [file(name + '.tsx', source, 'registry:ui')],
      meta: {spec: spec.name, level, keyboard: spec.keyboard, states: spec.states,
        variants: Object.keys(spec.variants), sizes: spec.sizes, guidance: spec.composition,
        docs: homepage + '/components/' + name + '/'},
    };
  });
  const entries = [base, theme, ...components].map(item => ({
    $schema: schema + 'registry-item.json', ...item,
  }));
  const index = {
    $schema: schema + 'registry.json', name: 'primer', homepage,
    items: entries.map(({files, $schema, ...item}) => ({
      ...item, files: files.map(({content, ...description}) => description),
    })),
  };
  const files = new Map([['registry.json', json(index)]]);
  for (const item of entries) files.set(item.name + '.json', json(item));
  const hashes = Object.fromEntries([...files].map(([key, value]) => [key, digest(value)]));
  const revision = version + '-' + digest(json(hashes)).slice(0, 16);
  files.set('manifest.json', json({version, revision, hashes}));
  return {files, revision, entries, index};
}

export function writeRegistry(out) {
  const {files, revision, entries} = registry();
  const snapshots = 'registry/releases';
  const write = dir => {
    mkdirSync(dir, {recursive: true});
    for (const [key, content] of files) writeFileSync(join(dir, key), content);
  };
  if (process.argv.includes('--freeze')) {
    const target = join(snapshots, revision);
    if (existsSync(target)) throw new Error('Already frozen: ' + revision);
    write(target);
  }
  if (existsSync(snapshots)) {
    for (const name of readdirSync(snapshots)) {
      const dir = join(snapshots, name);
      const manifest = JSON.parse(read(join(dir, 'manifest.json')));
      if (name !== manifest.revision || name !== manifest.version + '-' + digest(json(manifest.hashes)).slice(0, 16)) {
        throw new Error('Invalid frozen revision: ' + name);
      }
      const expected = new Set(['manifest.json', ...Object.keys(manifest.hashes)]);
      for (const entry of readdirSync(dir, {withFileTypes: true})) {
        if (!entry.isFile() || !expected.has(entry.name)) throw new Error('Unexpected release file: ' + entry.name);
      }
      for (const [key, hash] of Object.entries(manifest.hashes)) {
        if (!/^[a-z-]+\.json$/.test(key) || digest(read(join(dir, key))) !== hash) {
          throw new Error('Invalid frozen file: ' + key);
        }
      }
      cpSync(dir, join(out, name), {recursive: true});
    }
  }
  write(out);
  write(join(out, revision));
  writeFileSync('registry/ui/foundation.css', entries[0].files[0].content);
  console.log(`Built ${entries.length} registry items at ${revision}.`);
}
