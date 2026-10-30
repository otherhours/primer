import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile, readdir, realpath} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const library = path.join(root, 'skills');
const manifest = JSON.parse(await readFile(path.join(library, 'bradfrost-source.json'), 'utf8'));
assert.match(manifest.commit, /^[a-f0-9]{40}$/, 'The upstream commit must be pinned.');
assert.equal(manifest.license, 'MIT');
const recorded = new Set();
for (const file of manifest.files) {
  assert(!recorded.has(file.path), `Duplicate imported path: ${file.path}`);
  recorded.add(file.path);
  const bytes = await readFile(path.join(library, file.path));
  const digest = createHash('sha256').update(bytes).digest('hex');
  assert.equal(digest, file.sha256, `Imported file changed: ${file.path}`);
}
assert(recorded.has('LICENSE.bradfrost'), 'The upstream license must be retained.');

const local = new Set(['primer-design', 'primer-tally', 'primer-notami']);
const names = (await readdir(library, {withFileTypes: true}))
  .filter(entry => entry.isDirectory()).map(entry => entry.name).sort();
assert.equal(names.length, 6 + local.size, `Expected six imported skills and ${[...local].join(', ')}.`);
for (const name of names) {
  const entrypoint = await readFile(path.join(library, name, 'SKILL.md'), 'utf8');
  const frontmatter = entrypoint.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1];
  assert(frontmatter, `Missing frontmatter: ${name}`);
  assert.equal(frontmatter.match(/^name:\s*(.+)$/m)?.[1], name, `Skill name mismatch: ${name}`);
  assert.match(frontmatter, /^description:\s*\S/m, `Missing description: ${name}`);
  if (!local.has(name)) assert(recorded.has(`${name}/SKILL.md`), `Unrecorded import: ${name}`);
  const discovered = await realpath(path.join(root, '.agents/skills', name));
  assert.equal(discovered, await realpath(path.join(library, name)), `Discovery link mismatch: ${name}`);
}
console.log(`Verified ${manifest.files.length} imported files from ${manifest.commit.slice(0, 12)} and ${names.length} project skills.`);
