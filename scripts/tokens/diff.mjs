import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const tag = process.argv[2] || execFileSync('git', ['describe', '--tags', '--abbrev=0', '--match', 'v*'], {cwd: root, encoding: 'utf8'}).trim();
function at(file) {
  try { return execFileSync('git', ['show', `${tag}:${file}`], {cwd: root, encoding: 'utf8'}); }
  catch { return null; }
}
const previous = JSON.parse(at('dist/themes.json'));
const current = JSON.parse(readFileSync(path.join(root, 'dist/themes.json'), 'utf8'));
const before = new Set(Object.keys(previous.dark));
const after = new Set(Object.keys(current.dark));
const added = [...after].filter(key => !before.has(key));
const removed = [...before].filter(key => !after.has(key));
const changed = [...after].filter(key => before.has(key) && (JSON.stringify(previous.dark[key]) !== JSON.stringify(current.dark[key]) || JSON.stringify(previous.light?.[key]) !== JSON.stringify(current.light[key])));
console.log(`tokens:diff since ${tag}`);
console.log(`added ${added.length}, removed ${removed.length}, changed ${changed.length}`);
for (const key of added) console.log(`  add ${key}`);
for (const key of removed) console.log(`  remove ${key}`);
for (const key of changed) console.log(`  change ${key}: ${JSON.stringify(previous.dark[key])} -> ${JSON.stringify(current.dark[key])}`);
