import {createServer} from 'node:http';
import {mkdtemp, readFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {build} from 'vite';
import {componentHeaderRules} from '../../scripts/hosting.mjs';
import {buildElements} from '../../scripts/build-elements.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const fixture = path.join(root, 'tests/browser/fixtures');
const temporary = await mkdtemp(path.join(tmpdir(), 'primer-browser-'));
const pkg = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
const conflicting = await buildElements({version: `${pkg.version}-conflict`, directory: temporary});
const result = await build({
  root, configFile: false, logLevel: 'silent',
  define: {'process.env.NODE_ENV': JSON.stringify('production')},
  build: {
    write: false, target: 'es2022', minify: false,
    lib: {entry: path.join(fixture, 'react-app.mjs'), name: 'PrimerReactFixture', formats: ['iife']},
  },
});
const output = Array.isArray(result) ? result.flatMap(item => item.output) : result.output;
const reactScript = output.find(item => item.type === 'chunk').code;
const types = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2'};

function locationFor(urlPath) {
  const routes = [
    ['/development/', path.join(root, 'dist/distribution/development')],
    ['/mounted/development/', path.join(root, 'dist/distribution/development')],
    ['/dist/distribution/', path.join(root, 'dist/distribution')],
    ['/examples/', path.join(root, 'examples')],
    ['/fixtures/', fixture],
  ];
  for (const [prefix, directory] of routes) {
    if (!urlPath.startsWith(prefix)) continue;
    const filename = path.resolve(directory, decodeURIComponent(urlPath.slice(prefix.length)));
    if (filename.startsWith(directory + path.sep)) return filename;
  }
  const directory = path.join(root, 'site');
  const relative = decodeURIComponent(urlPath).replace(/^\/+/, '');
  const filename = path.resolve(directory, relative || 'index.html');
  if (filename.startsWith(directory + path.sep)) return path.extname(filename) ? filename : path.join(filename, 'index.html');
}

async function respond(request, response) {
  try {
    const pathname = new URL(request.url, 'http://127.0.0.1').pathname;
    if (pathname === '/health') { response.writeHead(200, {'Content-Type': 'text/plain'}); response.end('ready'); return; }
    const filename = locationFor(pathname);
    if (!filename && pathname !== '/fixtures/react-app.js') { response.writeHead(404); response.end('Not found'); return; }
    const bytes = pathname === '/fixtures/react-app.js' ? reactScript
      : pathname === '/fixtures/different-runtime.js' ? conflicting.files['primer-elements.js'] : await readFile(filename);
    const headers = {'Content-Type': types[path.extname(filename || pathname)] || 'text/plain; charset=utf-8', 'Access-Control-Allow-Origin': '*'};
    const rule = componentHeaderRules.find(item => new RegExp(`^${item.source}$`).test(pathname));
    for (const header of rule?.headers || []) headers[header.key] = header.value;
    response.writeHead(200, headers);
    response.end(bytes);
  } catch (error) {
    response.writeHead(error.code === 'ENOENT' ? 404 : 500);
    response.end(error.code === 'ENOENT' ? 'Not found' : 'Fixture request failed');
  }
}

const servers = [4391, 4392].map(port => createServer((request, response) => { void respond(request, response); }).listen(port, '127.0.0.1'));
for (const server of servers) server.on('error', error => { console.error(error); process.exitCode = 1; for (const active of servers) active.close(); });
function stop() { for (const server of servers) server.close(); void rm(temporary, {recursive: true, force: true}); }
process.on('SIGTERM', stop);
process.on('SIGINT', stop);
console.log('Primer browser fixtures: http://127.0.0.1:4391 and http://127.0.0.1:4392');
