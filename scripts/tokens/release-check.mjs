import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const version = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8')).version;
// Compare a tagged pipeline to its predecessor, never to itself.
const tags = execFileSync('git', ['tag', '--merged', 'HEAD', '--list', 'v*'],
  {cwd: root, encoding: 'utf8'}).trim().split('\n').filter(tag => tag && tag !== process.env.CI_COMMIT_TAG);
if (!tags.length) {
  console.log('release:check: no earlier version tag. Establishing the initial contract.');
  process.exit(0);
}
const exclude = process.env.CI_COMMIT_TAG ? ['--exclude', process.env.CI_COMMIT_TAG] : [];
const tag = execFileSync('git', ['describe', '--tags', '--abbrev=0', '--match', 'v*', ...exclude],
  {cwd: root, encoding: 'utf8'}).trim();
const tagVersion = tag.replace(/^v/, '');
function at(file) {
  try { return JSON.parse(execFileSync('git', ['show', `${tag}:${file}`], {cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']})); }
  catch { return null; }
}
const previousContract = at('dist/contract.json');
const previousThemes = at('dist/themes.json');
const current = JSON.parse(readFileSync(path.join(root, 'dist/contract.json'), 'utf8'));
const before = new Map((previousContract?.tokens ?? Object.keys(previousThemes.dark).map(name => ({name}))).map(token => [token.name, token]));
const after = new Map(current.tokens.map(token => [token.name, token]));
const removed = [...before.keys()].filter(name => !after.has(name));
const typeChanges = previousContract ? [...after.keys()].filter(name => before.has(name) && before.get(name).type !== after.get(name).type) : [];
const added = [...after.keys()].filter(name => !before.has(name));
const [major, minor] = version.split('.').map(Number);
const [tagMajor, tagMinor] = tagVersion.split('.').map(Number);
const breaking = removed.length > 0 || typeChanges.length > 0;
let required = 'none';
if (breaking) required = major < 1 ? 'minor' : 'major';
else if (added.length) required = 'minor';
const bumped = major > tagMajor || (major === tagMajor && minor > tagMinor);
if (required === 'major' && major <= tagMajor) {
  console.error(`release:check: ${removed.length} removals and ${typeChanges.length} type changes need a major bump above ${tag}.`);
  process.exit(1);
}
if (required === 'minor' && !bumped) {
  console.error(`release:check: token additions need a minor bump above ${tag}. Current version is ${version}.`);
  process.exit(1);
}
console.log(`release:check: ${version} is a valid ${required} change from ${tag}.`);
