import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, mkdir, readFile, readdir, rm, writeFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {renderTemplate, templateRoot, pageOutputPath} from '../scripts/prototype-templates.mjs';

test('nested includes compose shared markup relative to each source file', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'primer-includes-'));
  try {
    await mkdir(path.join(root, 'pieces'));
    await writeFile(path.join(root, 'page.html'), '<main><!-- include: pieces/list.html --></main>');
    await writeFile(path.join(root, 'pieces/list.html'), '<ul><!-- include: row.html --></ul>');
    await writeFile(path.join(root, 'pieces/row.html'), '<li>Shared task</li>');
    assert.equal(await renderTemplate('page.html', root), '<main><ul><li>Shared task</li></ul></main>');
    await writeFile(path.join(root, 'pieces/row.html'), '<li>Updated task</li>');
    assert.match(await renderTemplate('page.html', root), /Updated task/);
  } finally {
    await rm(root, {recursive: true, force: true});
  }
});

test('broken includes fail clearly rather than silently producing incomplete pages', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'primer-includes-'));
  try {
    for (const [source, message] of [
      ['<!-- include: page.html -->', /Circular include/],
      ['<!-- include: ../outside.html -->', /escapes template directory/],
      ['<!-- include: missing.html -->', /ENOENT/],
      ['<!-- include: two words.html -->', /Malformed include/]
    ]) {
      await writeFile(path.join(root, 'page.html'), source);
      await assert.rejects(renderTemplate('page.html', root), message);
    }
  } finally {
    await rm(root, {recursive: true, force: true});
  }
});

test('committed workshop pages match authored templates', async () => {
  for (const name of (await readdir(path.join(templateRoot, 'pages'))).filter(name => name.endsWith('.html'))) {
    const expected = `<!-- Generated from prototypes/_templates/pages/${name}; edit the template. -->\n${await renderTemplate(`pages/${name}`)}`;
    assert.equal(await readFile(pageOutputPath(name), 'utf8'), expected, `Rebuild ${name} with npm run prototypes:build`);
  }
});
