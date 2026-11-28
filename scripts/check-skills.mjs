import assert from 'node:assert/strict';
import {readFile, readdir, realpath} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const library = path.join(root, 'skills');
const expected = ['primer-design', 'primer-notami', 'primer-tally'];
const names = (await readdir(library, {withFileTypes: true}))
  .filter(entry => entry.isDirectory()).map(entry => entry.name).sort();
assert.deepEqual(names, expected);
for (const name of names) {
  const entrypoint = await readFile(path.join(library, name, 'SKILL.md'), 'utf8');
  const frontmatter = entrypoint.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1];
  assert(frontmatter, `Missing frontmatter: ${name}`);
  assert.equal(frontmatter.match(/^name:\s*(.+)$/m)?.[1], name, `Skill name mismatch: ${name}`);
  assert.match(frontmatter, /^description:\s*\S/m, `Missing description: ${name}`);
  const discovered = await realpath(path.join(root, '.agents/skills', name));
  assert.equal(discovered, await realpath(path.join(library, name)), `Discovery link mismatch: ${name}`);
}
console.log(`Verified ${names.length} Primer skills.`);
