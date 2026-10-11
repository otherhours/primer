import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile, stat} from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL, fileURLToPath} from 'node:url';
import {buildLibrary, studyHandle, destination, workspace} from '../scripts/fractal-library.mjs';
import {studies} from '../prototypes/studies.mjs';

const decode = value => value.replace(/&#x3D;/g, '=').replace(/&amp;/g, '&');

test('Fractal exports every native alternative with working relative demo links', async () => {
  await buildLibrary();
  for (const study of studies) {
    const handle = studyHandle(study);
    const detail = path.join(destination, `components/detail/${handle}.html`);
    assert.ok((await stat(detail)).isFile(), `Missing Fractal route: ${handle}`);
    const preview = path.join(destination, `components/preview/${handle}.html`);
    const html = await readFile(preview, 'utf8');
    const source = decode(html.match(/<iframe src="([^"]+)"/)[1]);
    assert.ok(!source.startsWith('/'), `Nonportable demo URL: ${handle}`);
    const demo = new URL(source, pathToFileURL(preview));
    assert.equal(demo.search, new URL(study.url, 'https://example.test/').search);
    assert.ok((await stat(fileURLToPath(demo))).isFile(), `Missing demo: ${handle}`);
    assert.ok(html.includes('target="_blank"'), `Missing full-page link: ${handle}`);
    for (const match of html.matchAll(/<link[^>]+href="([^"]+)"/g)) {
      assert.ok((await stat(fileURLToPath(new URL(decode(match[1]), pathToFileURL(preview))))).isFile());
    }
    const config = JSON.parse(await readFile(path.join(workspace, 'components', handle.split('--')[0], `${handle.split('--')[0]}.config.json`), 'utf8'));
    assert.ok(config.variants.some(variant => variant.name === study.id));
    assert.ok(config.notes.includes(study.question));
  }
  const home = await readFile(path.join(destination, 'index.html'), 'utf8');
  assert.ok(home.includes('legacyRoutes'), 'Old study bookmarks should map to Fractal');
  await assert.rejects(stat(path.join(destination, 'demos/package-lock.json')));
  await assert.rejects(stat(path.join(destination, 'demos/.git')));
});
