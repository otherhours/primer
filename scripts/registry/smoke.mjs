// Run against built Pages output and a disposable, independently installed app.
import assert from 'node:assert/strict';
import {execFile} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdtemp, readFile, readdir, rm, writeFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {promisify} from 'node:util';
import {pathToFileURL} from 'node:url';

const dir = await mkdtemp(join(tmpdir(), 'primer-consumer-'));
const cli = join(dir, 'cli');
const app = join(dir, 'react-vite');
const read = path => readFile(path, 'utf8');
const parse = async path => JSON.parse(await read(path));
async function run(cwd, command, args) {
  try {
    const {stdout} = await promisify(execFile)(command, args, {cwd, maxBuffer: 4 * 1024 * 1024});
    console.log(stdout.trim());
  } catch (error) {
    console.error(error.stdout, error.stderr);
    throw error;
  }
}

const manifest = await parse('site/r/manifest.json');
const server = createServer(async (request, response) => {
  const prefix = '/r/' + manifest.revision + '/';
  const path = new URL(request.url, 'http://127.0.0.1').pathname;
  const name = path.slice(prefix.length);
  if (!path.startsWith(prefix) || !Object.hasOwn(manifest.hashes, name)) {
    response.writeHead(404).end();
    return;
  }
  response.setHeader('Content-Type', 'application/json');
  response.end(await read('site' + path));
});
try {
  await run(dir, 'npm', ['install', '--prefix', cli, '--ignore-scripts', '--no-audit', '--no-fund', 'shadcn@4.21.1']);
  const {registrySchema, registryItemSchema} = await import(pathToFileURL(join(cli, 'node_modules/shadcn/dist/schema/index.js')));
  const index = registrySchema.parse(await parse('site/r/registry.json'));
  for (const [name, expected] of Object.entries(manifest.hashes)) {
    const item = await read('site/r/' + name);
    assert.equal(createHash('sha256').update(item).digest('hex'), expected, name);
    assert.equal(item, await read('site/r/' + manifest.revision + '/' + name));
    if (name !== 'registry.json') registryItemSchema.parse(JSON.parse(item));
  }
  console.log('Validated', index.items.length, 'items with shadcn.');
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const url = `http://127.0.0.1:${server.address().port}/r/${manifest.revision}/{name}.json`;
  await run(dir, 'python3', ['-m', 'zipfile', '-e', join(process.cwd(), 'site/examples/primer-react-vite.zip'), dir]);
  const config = await parse(join(app, 'components.json'));
  config.registries['@primer'] = url;
  await writeFile(join(app, 'components.json'), JSON.stringify(config, null, 2));
  await run(app, 'npm', ['install', '--no-audit', '--no-fund']);
  const shadcn = (...args) => run(app, process.execPath, [join(cli, 'node_modules/shadcn/dist/index.js'), ...args]);
  await shadcn('list', '@primer');
  const add = (...names) => shadcn('add', '-y', ...names);
  await add('@primer/button');
  const installed = join(app, 'src/components/ui/primer');
  await read(join(installed, 'button.tsx'));
  assert.ok(!Object.keys((await parse(join(app, 'package.json'))).dependencies).some(n => n.startsWith('@radix-ui/')));
  await add('@primer/workspace', '@primer/tailwind');
  for (const item of index.items) {
    for (const file of item.files) {
      const local = await read(join(installed, file.target.split('/').at(-1)));
      assert.ok(local.trim().length > 0, file.target);
      if (file.type === 'registry:file') {
        const original = await parse('site/r/' + item.name + '.json');
        assert.equal(local.trim(), original.files.find(f => f.target === file.target).content.trim());
      }
    }
  }
  await run(app, 'npm', ['run', 'build']);
  // Exercise the documented adapter separately so plain CSS remains sufficient.
  const version = (await parse('package.json')).devDependencies.tailwindcss;
  await run(app, 'npm', ['install', '-D', '--no-fund', '--no-audit', 'tailwindcss@' + version, '@tailwindcss/vite@' + version]);
  const configPath = join(app, 'vite.config.ts');
  const vite = await read(configPath);
  await writeFile(configPath, "import tailwindcss from '@tailwindcss/vite';\n" +
    vite.replace('defineConfig({', 'defineConfig({plugins: [tailwindcss()], '));
  await writeFile(join(app, 'src/index.css'), `
@layer theme, base, components, utilities;
@import "tailwindcss/theme.css" layer(theme);
@import "./components/ui/primer/foundation.css" layer(components);
@import "./components/ui/primer/tailwind.css";
@import "tailwindcss/utilities.css" layer(utilities);
@source inline("bg-primer-primary text-primer-primary-foreground gap-primer-control-gap");`);
  await run(app, 'npm', ['run', 'build']);
  const assets = join(app, 'dist/assets');
  const css = await read(join(assets, (await readdir(assets)).find(name => name.endsWith('.css'))));
  assert.match(css, /\.bg-primer-primary\{[^}]*var\(--primer-color-accent-fill\)/);
  assert.match(css, /\.gap-primer-control-gap\{[^}]*var\(--primer-control-gap\)/);
} finally {
  server.close();
  await rm(dir, {recursive: true, force: true});
}
