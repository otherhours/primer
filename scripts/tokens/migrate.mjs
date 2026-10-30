import {readFileSync, writeFileSync, readdirSync, statSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const write = process.argv.includes('--write');
const args = process.argv.slice(2).filter(arg => arg !== '--' && arg !== '--write');
const contract = JSON.parse(readFileSync(path.join(root, 'dist/contract.json'), 'utf8'));
const extensions = new Set(['.css', '.html', '.mjs', '.js', '.cjs', '.astro', '.ts', '.tsx', '.py', '.vue', '.svelte', '.mdx']);
const skip = new Set(['node_modules', 'dist', 'site', '.astro', '.git']);

const replacements = [];
for (const token of contract.tokens) {
  if (!token.replacedBy) continue;
  const next = contract.tokens.find(item => item.name === token.replacedBy);
  if (!next) continue;
  if (token.css && next.css && token.css !== next.css) replacements.push([token.css, next.css]);
  if (token.json !== next.json) replacements.push([token.json, next.json]);
}
for (const entry of contract.classes) if (entry.replacedBy) replacements.push([entry.name, entry.replacedBy]);
replacements.sort((a, b) => b[0].length - a[0].length);

function filesIn(target, list) {
  const info = statSync(target);
  if (info.isFile()) { if (extensions.has(path.extname(target))) list.push(target); return; }
  for (const entry of readdirSync(target, {withFileTypes: true})) {
    if (skip.has(entry.name)) continue;
    const full = path.join(target, entry.name);
    if (entry.isDirectory()) filesIn(full, list);
    else if (extensions.has(path.extname(entry.name))) list.push(full);
  }
}

const targets = [];
for (const arg of args.length ? args : ['src', 'styles', 'catalog/src', 'prototypes', 'examples', 'tests', 'index.html']) {
  try { filesIn(path.resolve(root, arg), targets); }
  catch { console.error(`Missing path: ${arg}`); process.exitCode = 1; }
}
let filesChanged = 0;
let edits = 0;
for (const file of targets) {
  let text = readFileSync(file, 'utf8');
  const original = text;
  for (const [from, to] of replacements) {
    const expression = new RegExp(`(?<![A-Za-z0-9_.-])${from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![A-Za-z0-9_.-])`, 'g');
    text = text.replace(expression, () => { edits += 1; return to; });
  }
  if (text !== original) {
    filesChanged += 1;
    console.log(`${write ? 'updated' : 'would update'} ${path.relative(root, file)}`);
    if (write) writeFileSync(file, text);
  }
}
console.log(`${write ? 'Updated' : 'Would update'} ${filesChanged} files, ${edits} replacements.`);
