#!/usr/bin/env node
/** Copy a release bundle into an app. Run from a v* tag with no tracked edits, and only when the app's owner asks for adoption. */
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {parse} from 'yaml';
import {compile, repoRoot} from './tokens/index.mjs';

const app = process.argv[2];
if (!app) {
  console.error('Usage: npm run deliver -- <app>');
  process.exit(1);
}
const destinations = parse(readFileSync(path.join(repoRoot, 'tokens/destinations.yaml'), 'utf8'));
const destination = destinations[app];
if (!destination?.paths?.length) {
  console.error(`Unknown destination: ${app}`);
  process.exit(1);
}
const tracked = execFileSync('git', ['status', '--porcelain', '--untracked-files=no'], {cwd: repoRoot, encoding: 'utf8'}).trim();
if (tracked) {
  console.error('deliver: commit or stash tracked changes first.');
  process.exit(1);
}
let tag = '';
try { tag = execFileSync('git', ['describe', '--exact-match', '--tags', 'HEAD'], {cwd: repoRoot, encoding: 'utf8'}).trim(); }
catch { /* not a tag */ }
if (!/^v\d+\.\d+\.\d+$/.test(tag)) {
  console.error('deliver: HEAD must be a v* release tag. Protect those tags in GitLab so they cannot move.');
  process.exit(1);
}
const commit = execFileSync('git', ['rev-parse', 'HEAD'], {cwd: repoRoot, encoding: 'utf8'}).trim();
const version = JSON.parse(readFileSync(path.join(repoRoot, 'package.json'), 'utf8')).version;
const {files} = compile();
const adapter = files[`dist/adapters/${destination.profile}.css`];
if (!adapter) {
  console.error(`Unknown profile: ${destination.profile}`);
  process.exit(1);
}
const delivered = {
  'tokens.css': files['dist/tokens.css'],
  'contract.json': files['dist/contract.json'],
  'check.mjs': readFileSync(new URL('./tokens/check.mjs', import.meta.url), 'utf8'),
  [destination.adapter]: adapter,
};
const lock = {
  name: '@hyugin/primer',
  version,
  tag,
  commit,
  profile: destination.profile,
  adapter: destination.adapter,
  files: Object.fromEntries(Object.entries(delivered).map(([name, text]) => [name, createHash('sha256').update(text).digest('hex')])),
};
delivered['primer.lock.json'] = JSON.stringify(lock, null, 2) + '\n';
for (const relative of destination.paths) {
  const directory = path.resolve(repoRoot, relative);
  mkdirSync(directory, {recursive: true});
  for (const [name, text] of Object.entries(delivered)) writeFileSync(path.join(directory, name), text);
  console.log(`Delivered ${tag} to ${directory}`);
}
console.log(execFileSync('node', ['scripts/tokens/diff.mjs'], {cwd: repoRoot, encoding: 'utf8'}));
