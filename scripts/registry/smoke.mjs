// Run against built Pages output and separate vanilla and React consumers.
import assert from 'node:assert/strict';
import {execFile} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdir, mkdtemp, readFile, readdir, rm, writeFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {tmpdir} from 'node:os';
import {basename, join} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
import {promisify} from 'node:util';
import {pathToFileURL} from 'node:url';
import {verifyEnterpriseTutorial} from '../../tests/enterprise-tutorial.mjs';
import {verifyTutorial} from '../../tests/registry-tutorial.mjs';
import {registryTemplate, verifyRoutes} from './routes.mjs';
import {cliVersion, installItems} from '../../catalog/src/lib/install.js';

const site = process.env.PRIMER_REGISTRY_SITE;
if (site !== undefined) {
  const url = new URL(site);
  assert.ok(url.protocol === 'https:' &&
    (url.hostname.endsWith('.github.io') || url.hostname.endsWith('.gitlab.io')) &&
    site === url.origin + url.pathname && site.endsWith('/'),
    'PRIMER_REGISTRY_SITE must be an HTTPS GitHub Pages or GitLab Pages base URL ending in /');
}

// Pages may still be serving a previous pipeline. Trust only the matching
// checks artifact, never a hash supplied by the deployment itself.
async function published(path) {
  const expected = await readFile(join('site', path));
  const url = new URL(path, site);
  for (let remaining = 12; remaining > 0; remaining--) {
    try {
      const response = await fetch(url, {redirect: 'error', signal: AbortSignal.timeout(10_000)});
      if (response.status !== 200) {
        await response.body?.cancel();
        throw new Error(`${url} returned ${response.status}`);
      }
      const bytes = Buffer.from(await response.arrayBuffer());
      assert.ok(bytes.equals(expected), `${url} differs from the checks artifact`);
      return bytes;
    } catch (error) {
      if (remaining === 1) throw error;
      console.warn('Waiting for Pages:', error.message);
      await delay(5_000);
    }
  }
}

const dir = await mkdtemp(join(tmpdir(), 'primer-consumer-'));
const cli = join(dir, 'cli');
const app = join(dir, 'react-vite');
const web = join(dir, 'vanilla');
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

const reactRegistry = {path: 'r/', manifest: await parse('site/r/manifest.json')};
const webRegistry = {path: 'r/web/', manifest: await parse('site/r/web/manifest.json')};
const registries = [reactRegistry, webRegistry];
const snapshots = new Set(registries.flatMap(({path, manifest}) =>
  Object.keys(manifest.hashes).map(name => '/' + path + manifest.revision + '/' + name)));
const server = createServer(async (request, response) => {
  const path = new URL(request.url, 'http://127.0.0.1').pathname;
  if (!snapshots.has(path)) {
    response.writeHead(404).end();
    return;
  }
  response.setHeader('Content-Type', 'application/json');
  response.end(await read('site' + path));
});

const shadcn = (cwd, ...args) => run(cwd, process.execPath, [join(cli, 'node_modules/shadcn/dist/index.js'), ...args]);
function registryUrl(registry, pinned = false) {
  const base = site || `http://127.0.0.1:${server.address().port}/`;
  return registryTemplate(base, registry, pinned || !site);
}

async function verifyFiles(items, installed, vanilla = false) {
  for (const {files} of items) {
    for (const file of files) {
      const name = basename(file.target);
      const path = join(installed, name);
      const local = (await read(path)).trim();
      // The CLI may drop the directive for non-RSC consumers.
      const expected = file.content.trim();
      assert.ok(local === expected || (file.type === 'registry:ui' &&
        local === expected.replace(/^"use client"\n\n/, '')), file.target);
      if (vanilla) {
        assert.equal(await read('site/web/' + name), file.content, name);
        if (site) await published('web/' + name);
        if (name.endsWith('.js')) await run(web, process.execPath, ['--check', path]);
      }
    }
  }
}

try {
  const starter = 'examples/primer-react-vite.zip';
  let archive = join(process.cwd(), 'site', starter);
  if (site) {
    await Promise.all(registries.map(registry => verifyRoutes(registry, published)));
    await Promise.all([
      published('design/current.json'), published('design/primer-design.zip'), published('examples/primer-web.zip'),
    ]);
    archive = join(dir, 'starter.zip');
    await writeFile(archive, await published(starter));
    console.log('Verified deployed registries and starters at', site);
  }
  await run(dir, 'python3', ['-m', 'zipfile', '-e', archive, dir]);
  const config = await parse(join(app, 'components.json'));
  if (site) {
    assert.equal(config.registries['@primer'], registryUrl(reactRegistry));
    // shadcn invokes npm for transitive dependencies. Avoid implicit lifecycle
    // scripts during this external check. The explicit builds still run.
    process.env.npm_config_ignore_scripts = 'true';
  } else {
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    config.registries['@primer'] = registryUrl(reactRegistry);
    await writeFile(join(app, 'components.json'), JSON.stringify(config, null, 2));
  }
  await run(dir, 'npm', ['install', '--prefix', cli, '--ignore-scripts', '--no-audit', '--no-fund', 'shadcn@' + cliVersion]);
  const {registrySchema, registryItemSchema} = await import(pathToFileURL(join(cli, 'node_modules/shadcn/dist/schema/index.js')));
  async function validate({path, manifest}) {
    const index = registrySchema.parse(await parse('site/' + path + 'registry.json'));
    const items = [];
    for (const [name, expected] of Object.entries(manifest.hashes)) {
      const item = await read('site/' + path + name);
      assert.equal(createHash('sha256').update(item).digest('hex'), expected, name);
      assert.equal(item, await read('site/' + path + manifest.revision + '/' + name));
      if (name !== 'registry.json') items.push(registryItemSchema.parse(JSON.parse(item)));
    }
    assert.deepEqual(items.map(i => i.name).sort(), index.items.map(i => i.name).sort());
    console.log('Validated', items.length, index.name, 'items with shadcn.');
    return items;
  }
  const [reactItems, webItems] = await Promise.all(registries.map(validate));

  // A plain ES module project must work without installing a framework or build tools.
  const packageJson = {name: 'primer-vanilla', private: true, type: 'module'};
  await mkdir(join(web, 'src'), {recursive: true});
  await writeFile(join(web, 'src/index.css'), '');
  await writeFile(join(web, 'package.json'), JSON.stringify(packageJson));
  await writeFile(join(web, 'jsconfig.json'), JSON.stringify({compilerOptions: {paths: {'@/*': ['./src/*']}}}));
  const webConfig = {
    ...config, tsx: false, tailwind: {...config.tailwind, baseColor: ''},
    registries: {'@primer-web': registryUrl(webRegistry)},
  };
  await writeFile(join(web, 'components.json'), JSON.stringify(webConfig));
  await shadcn(web, 'list', '@primer-web');
  // Resolve dropdown-menu, floating and foundation through the same Web revision.
  if (site) {
    webConfig.registries['@primer-web'] = registryUrl(webRegistry, true);
    await writeFile(join(web, 'components.json'), JSON.stringify(webConfig));
  }
  await shadcn(web, 'add', '-y', '@primer-web/dropdown-menu');
  const webInstalled = join(web, 'src/components/ui/primer-web');
  assert.deepEqual((await readdir(webInstalled)).sort(), [
    'GEIST-LICENSE.txt', 'LICENSE.txt', 'dropdown-menu.js', 'elements.css', 'floating.js', 'foundation.css',
  ]);
  await shadcn(web, 'add', '-y', '@primer-web/dialog', '@primer-web/popover');
  await verifyFiles(webItems, webInstalled, true);
  assert.deepEqual(await parse(join(web, 'package.json')), packageJson);
  assert.equal(await read(join(web, 'src/index.css')), '');
  assert.ok(!(await readdir(web)).includes('node_modules'));
  console.log('Verified @primer-web in a dependency-free JavaScript project.');
  if (!site) await verifyTutorial(dir, shadcn, web);

  // Compile the exact guided install in an empty project. A full workspace
  // would mask missing Button or Input imports in the copyable dialog.
  const basic = join(dir, 'primer-dialog-vite');
  const dialogZip = 'examples/primer-dialog-vite.zip';
  if (site) await published(dialogZip);
  await run(dir, 'python3', ['-m', 'zipfile', '-e', join(process.cwd(), 'site', dialogZip), dir]);
  const basicConfig = await parse(join(basic, 'components.json'));
  if (site) assert.equal(basicConfig.registries['@primer'], registryUrl(reactRegistry));
  // Use the pinned React namespace here. The full workspace below still exercises the alias.
  basicConfig.registries['@primer'] = registryUrl(reactRegistry, true);
  await writeFile(join(basic, 'components.json'), JSON.stringify(basicConfig));
  await run(basic, 'npm', ['install', '--no-audit', '--no-fund']);
  await shadcn(basic, 'add', '-y', ...installItems('dialog', 'react', true));
  await run(basic, 'npm', ['run', 'build']);
  console.log('Verified the standalone dialog starter and its example command.');

  await run(app, 'npm', ['install', '--no-audit', '--no-fund']);
  await shadcn(app, 'list', '@primer');
  const add = (...names) => shadcn(app, 'add', '-y', ...names);
  await add('@primer/button');
  const installed = join(app, 'src/components/ui/primer');
  await read(join(installed, 'button.tsx'));
  assert.ok(!Object.keys((await parse(join(app, 'package.json'))).dependencies).some(n => n.startsWith('@radix-ui/')));
  await add('@primer/workspace', '@primer/tailwind');
  await verifyFiles(reactItems, installed);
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
  if (!site) await verifyEnterpriseTutorial(app, web, run);
} finally {
  if (server.listening) server.close();
  await rm(dir, {recursive: true, force: true});
}
