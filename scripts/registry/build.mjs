import {createHash} from 'node:crypto';
import {cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {gzipSync} from 'node:zlib';
import ts from 'typescript';
import {compile} from '../tokens/index.mjs';
import {css} from '../tokens/exporters/css.mjs';

const read = path => readFileSync(path, 'utf8');
const json = value => JSON.stringify(value, null, 2) + '\n';
const digest = text => createHash('sha256').update(text).digest('hex');
const homepage = 'https://otherhours.gitlab.io/primer';
const schema = 'https://ui.shadcn.com/schema/';
const items = {
  button: 'atom', input: 'atom', select: 'molecule', popover: 'molecule',
  'dropdown-menu': 'molecule', dialog: 'organism', 'data-table': 'organism',
  'command-palette': 'organism', workspace: 'template',
};

function foundation(web) {
  // Keep the canonical recipe intact. Only opt-in hosts receive a document
  // theme or margin reset. Body portals inherit the same system/accent choices.
  const tokens = css(compile().model, {scoped: true});
  const font = readFileSync('assets/fonts/Geist-Variable.woff2').toString('base64');
  const type = read('styles/type.css').replace('../assets/fonts/Geist-Variable.woff2', 'data:font/woff2;base64,' + font);
  const controls = read('styles/controls.css')
    .replace('  min-height: 100vh;', '')
    .replace('body { margin: 0; }', 'body.primer { margin: 0; min-height: 100vh; }');
  const shared = [tokens, type, controls, read('registry/ui/controls.css')];
  return (web ? ['@import "./elements.css";', ...shared] : [...shared, read('registry/ui/workspace.css')]).join('\n');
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

// Use the same guidance, token compiler and snapshot format in both namespaces.
// A Web install contains ordinary files. No JSX transform or React alias is needed.
export function registry(namespace = 'primer') {
  const web = namespace === 'primer-web';
  if (!web && namespace !== 'primer') throw new Error('Unknown registry: ' + namespace);
  const directory = web ? 'registry/web/' : 'registry/ui/';
  function file(name, content = read(directory + name), type = name.endsWith('.tsx') ? 'registry:ui' : 'registry:file') {
    return {path: directory + name, type, target: '@ui/' + namespace + '/' + name, content};
  }
  const {version, devDependencies} = JSON.parse(read('package.json'));
  const contract = JSON.parse(read('dist/contract.json'));
  const base = {
    name: 'foundation', type: 'registry:item', title: 'Primer foundations',
    description: 'Self-contained web roles, Geist, controls and license notices.',
    files: [
      file('foundation.css', foundation(web)),
      ...(web ? [file('elements.css')] : []),
      file('LICENSE.txt', read('LICENSE')),
      file('GEIST-LICENSE.txt', read('assets/fonts/GEIST-LICENSE.txt')),
    ],
  };
  const support = web ? {
    name: 'floating', type: 'registry:item', title: 'Floating panel behavior',
    description: 'Shared placement, focus and dismissal for native popovers and menus.',
    registryDependencies: ['@primer-web/foundation'],
    files: [file('floating.js')],
  } : {
    name: 'tailwind', type: 'registry:item', title: 'Tailwind v4',
    description: 'Optional semantic utilities and scoped shadcn variables.',
    registryDependencies: ['@primer/foundation'],
    files: [file('tailwind.css', read('dist/tailwind.css'))],
  };
  const names = web ? ['dialog', 'popover', 'dropdown-menu'] : Object.keys(items);
  const components = names.map(name => {
    const level = items[name];
    const spec = contract.specs.find(s => s.name === (name === 'dropdown-menu' ? 'menu' : name));
    if (spec?.status !== 'guidance') throw new Error('Missing guidance for ' + name);
    const source = file(name + (web ? '.js' : '.tsx'));
    const dependencies = web
      ? {registryDependencies: [name === 'dialog' ? '@primer-web/foundation' : '@primer-web/floating']}
      : imports(source.content, devDependencies);
    return {
      name, type: web ? 'registry:item' : level === 'template' ? 'registry:block' : 'registry:ui',
      title: name.replaceAll('-', ' ').replace(/\b\w/g, c => c.toUpperCase()),
      description: spec.summary, categories: [level], ...dependencies,
      files: [source],
      meta: {spec: spec.name, level, keyboard: spec.keyboard, states: spec.states,
        variants: Object.keys(spec.variants), sizes: spec.sizes, guidance: spec.composition,
        ...(web ? {element: 'primer-' + name, runtime: 'web', guide: homepage + '/guides/web-components/'} : {}),
        docs: homepage + '/components/' + name + '/'},
    };
  });
  const entries = [base, support, ...components].map(item => ({
    $schema: schema + 'registry-item.json', ...item,
  }));
  const index = {
    $schema: schema + 'registry.json', name: namespace, homepage,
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

function writeSnapshots(out, snapshots, {files, revision, entries, index}) {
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
  console.log(`Built ${entries.length} @${index.name} items at ${revision}.`);
}

export function writeRegistry(out) {
  const react = registry();
  const web = registry('primer-web');
  writeSnapshots(out, 'registry/releases', react);
  writeSnapshots(join(out, 'web'), 'registry/web-releases', web);
  writeFileSync('registry/ui/foundation.css', react.entries[0].files[0].content);

  // Serve precisely the same files to browsers and to consumers using the CLI.
  const dir = join(out, '../web');
  mkdirSync(dir, {recursive: true});
  let bytes = 0;
  for (const {files} of web.entries) {
    for (const {path, content} of files) {
      if (path.endsWith('.js')) bytes += gzipSync(content).length;
      writeFileSync(join(dir, path.split('/').at(-1)), content);
    }
  }
  console.log('Compressed Web Component modules in bytes', bytes);
  if (!bytes || bytes > 8000) throw new Error('Review the Web Component JavaScript budget.');
}
