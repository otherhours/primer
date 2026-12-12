// Exercise the download and the exact components.json readers copy from the guide.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {once} from 'node:events';
import {readFile, readdir, writeFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {join} from 'node:path';

export async function verifyTutorial(dir, shadcn, web) {
  execFileSync('python3', ['-m', 'zipfile', '-e', 'site/examples/acme-registry.zip', dir]);
  const root = join(dir, 'registry');
  await shadcn(root, 'build');
  const files = new Map();
  for (const name of ['registry.json', 'expense-status.json', 'expense-labels.json']) {
    files.set('/r/' + name, await readFile(join(root, 'public/r', name)));
  }

  const guide = await readFile('docs/registry.md', 'utf8');
  const config = [...guide.matchAll(/^```json\n([\s\S]*?)^```$/gm)].map(match => JSON.parse(match[1]))
    .find(item => item.$schema === 'https://ui.shadcn.com/schema.json');
  assert.deepEqual(config.registries, {'@acme': 'http://127.0.0.1:8000/r/{name}.json'});
  const server = createServer((request, response) => {
    const file = files.get(new URL(request.url, 'http://127.0.0.1').pathname);
    if (!file) return response.writeHead(404).end();
    response.writeHead(200, {'Content-Type': 'application/json'}).end(file);
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  try {
    config.registries['@acme'] = config.registries['@acme'].replace(':8000', ':' + server.address().port);
    await writeFile(join(web, 'components.json'), JSON.stringify(config));
    const application = await readFile(join(web, 'package.json'), 'utf8');
    await shadcn(web, 'list', '@acme');
    await shadcn(web, 'add', '@acme/expense-status', '--dry-run');
    await shadcn(web, 'add', '-y', '@acme/expense-status');
    const installed = join(web, 'src/components/ui/acme');
    const names = ['LICENSE.txt', 'expense-labels.js', 'expense-status.js'];
    assert.deepEqual((await readdir(installed)).sort(), names);
    for (const name of names) {
      const original = join('examples/registry', name === 'LICENSE.txt' ? 'LICENSE' : name);
      assert.equal(await readFile(join(installed, name), 'utf8'), await readFile(original, 'utf8'), name);
    }
    assert.equal(await readFile(join(web, 'package.json'), 'utf8'), application);
    console.log('Verified the downloadable registry, its dependency and the guide’s consumer config.');
  } finally {
    server.close();
  }
}
