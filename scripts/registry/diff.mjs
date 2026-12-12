import {readFileSync} from 'node:fs';

const [before, after] = process.argv.slice(2).map(path => JSON.parse(readFileSync(path, 'utf8')));
if (!before?.hashes || !after?.hashes) throw new Error('Expected old and new registry manifests');
console.log(before.revision, '→', after.revision);
const names = new Set([...Object.keys(before.hashes), ...Object.keys(after.hashes)]);
for (const name of [...names].sort()) {
  if (before.hashes[name] === after.hashes[name]) continue;
  const change = !before.hashes[name] ? 'added' : !after.hashes[name] ? 'removed' : 'changed';
  console.log(change, name);
}
