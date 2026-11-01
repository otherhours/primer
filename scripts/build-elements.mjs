import {createHash} from 'node:crypto';
import {mkdir, readFile, readdir, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {build} from 'vite';
import {compile, repoRoot} from './tokens/index.mjs';
import {cssName} from './tokens/css-name.mjs';
import {cssText} from './tokens/format.mjs';

export const root = repoRoot;

async function sourceFiles(directory, prefix = '') {
  const files = [];
  for (const entry of (await readdir(directory, {withFileTypes: true})).sort((a, b) => a.name.localeCompare(b.name))) {
    const relative = `${prefix}${entry.name}`;
    if (entry.isDirectory()) files.push(...await sourceFiles(path.join(directory, entry.name), `${relative}/`));
    else if (entry.name.endsWith('.ts')) files.push([relative, await readFile(path.join(directory, entry.name), 'utf8')]);
  }
  return files;
}

export function componentStyles(model) {
  const publicTokens = [...model.emitted.unthemed, ...model.emitted.themed]
    .filter(token => token.visibility === 'public' && !token.deprecated && !token.path.startsWith('terminal.'));
  const values = theme => publicTokens.map(token => {
    const resolved = token.resolved[theme];
    return `  ${cssName(token.path, model.prefix)}: ${cssText(resolved.type, resolved.value)};`;
  }).join('\n');
  let css = '/* Generated component themes. No global reset or page-wide selectors. */\n';
  css += `:where(.primer-components) {\n${values(model.defaultTheme)}\n}\n`;
  for (const theme of model.themes) {
    css += `:where(.primer-components[data-primer-theme="${theme}"]) {\n${values(theme)}\n}\n`;
  }
  return css;
}

export async function buildElements({version, directory = path.join(root, 'dist/elements'), check = false} = {}) {
  const pkg = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
  version ??= pkg.version;
  if (!/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(version)) throw new Error('Invalid component version.');
  const sources = await sourceFiles(path.join(root, 'src/elements'));
  const stylesheet = componentStyles(compile().model);
  const licenses = await Promise.all(['lit', 'lit-element', 'lit-html', '@lit/reactive-element'].map(async name => [
    name, await readFile(path.join(root, 'node_modules', name, 'LICENSE'), 'utf8'),
  ]));
  const notices = new Map();
  for (const [name, license] of licenses) notices.set(license, [...(notices.get(license) ?? []), name]);
  const banner = [...notices].map(([license, names]) => `/*!\nBundled dependencies: ${names.join(', ')}\n${license.replaceAll('*/', '* /').trim()}\n*/\n`).join('');
  const buildId = createHash('sha256').update(JSON.stringify({version, sources, stylesheet,
    dependencies: pkg.dependencies, tools: pkg.devDependencies,
    licenses,
    builder: await readFile(new URL('./build-elements.mjs', import.meta.url), 'utf8'),
    lock: await readFile(path.join(root, 'package-lock.json'), 'utf8'),
  })).digest('hex');
  const result = await build({
    root, configFile: false, logLevel: 'silent',
    define: {__PRIMER_VERSION__: JSON.stringify(version), __PRIMER_BUILD_ID__: JSON.stringify(buildId)},
    build: {
      write: false, target: 'es2022', sourcemap: false, minify: 'esbuild',
      lib: {entry: path.join(root, 'src/elements/browser.ts'), name: 'PrimerElements', formats: ['iife'], fileName: () => 'primer-elements.js'},
    },
  });
  const output = Array.isArray(result) ? result.flatMap(item => item.output) : result.output;
  const chunks = output.filter(item => item.type === 'chunk');
  if (chunks.length !== 1 || chunks[0].imports.length || chunks[0].dynamicImports.length) throw new Error('The browser runtime must be one self-contained script.');
  const metadata = {
    schemaVersion: '1.0.0',
    modules: [{kind: 'javascript-module', path: 'primer-elements.js', declarations: [{
      kind: 'class', name: 'PrimerBadge', tagName: 'primer-badge', customElement: true,
      description: 'A short non-interactive status label. Text communicates the status.',
      attributes: [{name: 'tone', type: {text: "'neutral' | 'accent' | 'critical'"}, default: "'neutral'"}],
      members: [{kind: 'field', name: 'tone', attribute: 'tone', type: {text: "'neutral' | 'accent' | 'critical'"}, default: "'neutral'"}],
      slots: [{name: '', description: 'The status text.'}], cssParts: [{name: 'label', description: 'The visible label container.'}],
    }]}],
  };
  const files = {
    'primer-elements.js': banner + chunks[0].code,
    'primer-components.css': stylesheet,
    'primer-elements.d.ts': await readFile(path.join(root, 'src/elements/public.d.ts'), 'utf8'),
    'custom-elements.json': JSON.stringify(metadata, null, 2) + '\n',
    'build.json': JSON.stringify({version, buildId, development: /-(?:dev|development)(?:\.|$)/.test(version)}, null, 2) + '\n',
  };
  if (!check) await mkdir(directory, {recursive: true});
  for (const [name, contents] of Object.entries(files)) {
    const filename = path.join(directory, name);
    if (check) {
      if (await readFile(filename, 'utf8').catch(() => null) !== contents) throw new Error(`Stale component artifact: ${name}. Run npm run build:elements.`);
    } else await writeFile(filename, contents);
  }
  return {version, buildId, files, directory};
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  const index = process.argv.indexOf('--version');
  const result = await buildElements({version: index < 0 ? undefined : process.argv[index + 1], check: process.argv.includes('--check')});
  console.log(`${process.argv.includes('--check') ? 'Verified' : 'Built'} Primer browser artifacts ${result.version}.`);
}
