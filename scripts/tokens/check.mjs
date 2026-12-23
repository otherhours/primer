#!/usr/bin/env node
/** Self-contained Primer token check. Copy this file with contract.json. Runs on Node and Bun. */
import {createHash} from 'node:crypto';
import {readdirSync, readFileSync, statSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const defaultUpstream = 'https://otherhours.github.io/primer/design/current.json';

function parseArgs(argv) {
  let verify = false;
  let upstream = null;
  const paths = [];
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--verify') verify = true;
    else if (arg === '--upstream') {
      const next = argv[index + 1];
      if (next && !next.startsWith('--')) { upstream = next; index += 1; }
      else upstream = defaultUpstream;
    } else if (arg.startsWith('--upstream=')) upstream = arg.slice('--upstream='.length);
    else if (!arg.startsWith('--')) paths.push(arg);
  }
  return {verify, upstream, paths};
}

const {verify, upstream, paths} = parseArgs(args);
const textExtensions = new Set(['.css', '.html', '.mjs', '.js', '.cjs', '.astro', '.ts', '.tsx', '.py', '.vue', '.svelte']);
const skipDirs = new Set(['node_modules', 'dist', 'site', '.astro', '.git']);

function findContract() {
  const beside = path.join(here, 'contract.json');
  try { return {dir: here, contract: JSON.parse(readFileSync(beside, 'utf8'))}; }
  catch { /* running from the Primer repo */ }
  const root = path.resolve(here, '../..');
  return {dir: root, contract: JSON.parse(readFileSync(path.join(root, 'dist/contract.json'), 'utf8'))};
}

function parseExceptions(file) {
  let text;
  try { text = readFileSync(file, 'utf8'); }
  catch { return []; }
  const entries = [];
  let current;
  for (const line of text.split('\n')) {
    const item = line.match(/^- id:\s*(\S+)\s*$/);
    if (item) { current = {id: item[1]}; entries.push(current); continue; }
    const field = line.match(/^\s+(what|why|owner|review):\s*(.+)\s*$/);
    if (field && current) current[field[1]] = field[2].replace(/^["']|["']$/g, '');
  }
  return entries;
}

function walk(directory, files) {
  for (const entry of readdirSync(directory, {withFileTypes: true})) {
    if (skipDirs.has(entry.name)) continue;
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (textExtensions.has(path.extname(entry.name))) files.push(full);
  }
}

function lineOf(text, index) {
  return text.slice(0, index).split('\n').length;
}

const shadcnVars = ['background', 'foreground', 'card', 'card-foreground', 'popover', 'popover-foreground', 'primary', 'primary-foreground', 'secondary', 'secondary-foreground', 'muted', 'muted-foreground', 'accent', 'accent-foreground', 'destructive', 'destructive-foreground', 'border', 'input', 'ring', 'radius', 'canvas', 'surface', 'surface-hover'];

function checkFile(file, contract, exceptions, adapter, profile, strict) {
  const text = readFileSync(file, 'utf8');
  const errors = [];
  const warnings = [];
  const coverage = {palette: 0, hex: 0, px: 0};
  const byCss = new Map();
  for (const token of contract.tokens) {
    if (!token.css) continue;
    const previous = byCss.get(token.css);
    if (!previous || (previous.deprecated && !token.deprecated)) byCss.set(token.css, token);
  }
  const byClass = new Map(contract.classes.map(entry => [entry.name, entry]));
  const knownException = new Map(exceptions.map(entry => [entry.id, entry]));
  const today = new Date().toISOString().slice(0, 10);
  const suppressed = index => {
    const line = text.split('\n')[lineOf(text, index) - 1] ?? '';
    const mark = line.match(/primer-exception:\s*([A-Za-z0-9-]+)/);
    if (!mark) return false;
    const entry = knownException.get(mark[1]);
    if (!entry) { errors.push({line: lineOf(text, index), message: `Unknown exception ${mark[1]}`}); return true; }
    if (entry.review < today) errors.push({line: lineOf(text, index), message: `Exception ${entry.id} is overdue (${entry.review})`});
    return entry.review >= today;
  };
  const styleFile = ['.css', '.html', '.astro', '.vue', '.svelte'].includes(path.extname(file));
  const fileException = text.split('\n').slice(0, 40).some(line => /primer-exception:\s*([A-Za-z0-9-]+)/.test(line) && knownException.get(line.match(/primer-exception:\s*([A-Za-z0-9-]+)/)[1])?.review >= today);
  for (const match of text.matchAll(/--primer-[a-z0-9]+(?:-[a-z0-9]+)*(?![A-Za-z0-9-])/g)) {
    if (suppressed(match.index) || fileException) continue;
    const token = byCss.get(match[0]);
    const defined = styleFile && /--primer-[a-z0-9-]+\s*:/.test(text.slice(match.index, match.index + match[0].length + 8));
    if (!token && !file.includes(`${path.sep}tests${path.sep}`)) errors.push({line: lineOf(text, match.index), message: `Unknown Primer variable ${match[0]}`});
    else if (token?.deprecated) warnings.push({line: lineOf(text, match.index), message: `${match[0]} is deprecated. ${token.deprecated}`});
    if (defined && path.resolve(file) !== path.resolve(adapter)) errors.push({line: lineOf(text, match.index), message: `${match[0]} is defined outside the generated adapter`});
  }
  for (const match of text.matchAll(/primer-[a-z0-9-]+/g)) {
    if (match[0].startsWith('primer-exception')) continue;
    if (suppressed(match.index)) continue;
    const entry = byClass.get(match[0]);
    if (!entry) continue;
    if (entry.deprecated) warnings.push({line: lineOf(text, match.index), message: `.${match[0]} is deprecated. ${entry.deprecated}`});
  }
  if (profile === 'shadcn' && path.resolve(file) !== path.resolve(adapter)) {
    for (const name of shadcnVars) {
      const expression = new RegExp(`--${name}\\s*:`);
      if (expression.test(text)) errors.push({line: 1, message: `--${name} is defined outside the generated adapter`});
    }
  }
  if (profile === 'affine' && path.resolve(file) !== path.resolve(adapter)) {
    for (const match of text.matchAll(/--affine-[a-z0-9-]+\s*:/g)) {
      if (!suppressed(match.index)) errors.push({line: lineOf(text, match.index), message: `${match[0].replace(/\s*:$/, '')} is defined outside the generated adapter`});
    }
  }
  coverage.palette = [...text.matchAll(/\b(?:bg|text|border|ring|fill|stroke)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}\b/g)].length;
  coverage.hex = [...text.matchAll(/#[0-9a-fA-F]{6}\b|\[#[0-9a-fA-F]{3,8}\]/g)].length;
  coverage.px = [...text.matchAll(/\[\d+(?:\.\d+)?px\]|(?<![\w-])\d+px\b/g)].length;
  if (strict) {
    const knownClasses = new Set(contract.classes.map(entry => entry.name));
    const rawColor = (index, raw) => {
      if (suppressed(index) || fileException) return;
      errors.push({line: lineOf(text, index), message: `Raw color ${raw}. Use a Primer color variable.`});
    };
    const fragment = index => {
      const before = text.slice(Math.max(0, index - 16), index);
      return /(?:href|src)\s*=\s*["']$/.test(before) || before.endsWith('(');
    };
    for (const match of text.matchAll(/#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})\b/g)) {
      if (!fragment(match.index)) rawColor(match.index, match[0]);
    }
    for (const match of text.matchAll(/\b(?:rgb|rgba|hsl|hsla|oklch|oklab)\(/g)) rawColor(match.index, match[0]);
    for (const match of text.matchAll(/(?<![\w-])\d*\.?\d+(?:px|rem|em)\b/g)) {
      if (suppressed(match.index) || fileException) continue;
      errors.push({line: lineOf(text, match.index), message: `Raw length ${match[0]}. Use a Primer variable.`});
    }
    for (const match of text.matchAll(/\b(?:bg|text|border|ring|fill|stroke)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}\b/g)) {
      if (suppressed(match.index) || fileException) continue;
      errors.push({line: lineOf(text, match.index), message: `Palette utility ${match[0]}. Use a Primer color variable.`});
    }
    for (const match of text.matchAll(/class(?:Name)?\s*=\s*["']([^"']+)["']/g)) {
      if (suppressed(match.index) || fileException) continue;
      for (const name of match[1].split(/\s+/)) {
        if (name.startsWith('primer-') && !knownClasses.has(name)) {
          errors.push({line: lineOf(text, match.index), message: `Unknown Primer control ${name}. Copy a class from styles/controls.css.`});
        }
      }
    }
  }
  return {errors, warnings, coverage};
}

function kitChanges(localFiles, remoteFiles) {
  if (!remoteFiles || typeof remoteFiles !== 'object' || Array.isArray(remoteFiles)) return ['Published kit has no file list.'];
  const lines = [];
  const names = [...new Set([...Object.keys(localFiles ?? {}), ...Object.keys(remoteFiles)])].sort();
  for (const name of names) {
    const localHash = localFiles?.[name];
    const remoteHash = remoteFiles[name];
    if (typeof localHash === 'string' && typeof remoteHash === 'string' && localHash !== remoteHash) lines.push(`changed ${name}`);
    else if (remoteHash !== undefined && localHash === undefined) lines.push(`added ${name}`);
    else if (localHash !== undefined && remoteHash === undefined) lines.push(`removed ${name}`);
  }
  return lines;
}

async function compareUpstream(dir, url) {
  const lockPath = path.join(dir, 'primer.lock.json');
  let lockBytes;
  try { lockBytes = readFileSync(lockPath); }
  catch {
    console.error('No primer.lock.json beside the checker. Compare from an adopted kit.');
    process.exit(1);
  }
  const local = JSON.parse(lockBytes.toString('utf8'));
  const localRevision = createHash('sha256').update(lockBytes).digest('hex');
  let response;
  try { response = await fetch(url, {signal: AbortSignal.timeout(5000)}); }
  catch (error) {
    console.error(`Primer kit status was not read at ${url}. This check did not prove the kit is current. ${error.message}`);
    return;
  }
  if (!response.ok) {
    console.error(`Primer kit status was not read at ${url}. This check did not prove the kit is current. HTTP ${response.status}`);
    return;
  }
  let current;
  try { current = await response.json(); }
  catch {
    console.error(`Primer kit status was not read at ${url}. This check did not prove the kit is current. The response was not JSON.`);
    return;
  }
  if (!current || current.revision === localRevision) {
    if (!current?.revision) {
      console.error(`Primer kit status was not read at ${url}. This check did not prove the kit is current. The response has no revision.`);
      return;
    }
    console.log(`Kit matches Primer ${current.version} (${current.revision}).`);
    return;
  }
  const changes = kitChanges(local.files, current.files);
  console.error(`Primer kit ${current.version ?? 'unknown'} (${current.revision}) is waiting. This kit is ${local.version} (${localRevision}).`);
  console.error('Do not replace this kit until that revision is reviewed.');
  console.error(changes.length ? changes.join('\n') : 'No file hashes differ.');
  process.exit(1);
}

function verifyBundle(dir) {
  const lock = JSON.parse(readFileSync(path.join(dir, 'primer.lock.json'), 'utf8'));
  const failures = [];
  for (const [file, expected] of Object.entries(lock.files)) {
    const actual = createHash('sha256').update(readFileSync(path.join(dir, file))).digest('hex');
    if (actual !== expected) failures.push(`${file} does not match primer.lock.json`);
  }
  if (failures.length) { console.error(failures.join('\n')); process.exit(1); }
  console.log(`Verified ${Object.keys(lock.files).length} Primer files at ${lock.version}.`);
}

const {dir, contract} = findContract();
if (upstream) await compareUpstream(dir, upstream);
if (verify) verifyBundle(dir);
const lockPath = path.join(dir, 'primer.lock.json');
let profile = 'primer';
let standaloneDesignKit = false;
let adapter = path.join(dir, 'dist', 'tokens.css');
try {
  const lock = JSON.parse(readFileSync(lockPath, 'utf8'));
  profile = lock.profile ?? profile;
  standaloneDesignKit = lock.name === 'primer-design';
  if (lock.adapter) adapter = path.join(dir, lock.adapter);
} catch { /* Primer's own tree has no delivery lock. */ }
const exceptions = parseExceptions(path.join(dir, 'primer-exceptions.yaml'));
for (const entry of exceptions) {
  if (!entry.what || !entry.why || !entry.owner || !entry.review) {
    console.error(`Exception ${entry.id || '(missing id)'} needs what, why, owner, and review.`);
    process.exit(1);
  }
}
const files = [];
const defaultRoots = standaloneDesignKit ? [] : ['src', 'styles', 'catalog/src', 'examples', 'tests'];
const roots = paths.length ? paths.map(item => path.resolve(item)) : defaultRoots.map(item => path.join(dir, item));
for (const root of roots) {
  try {
    if (statSync(root).isDirectory()) walk(root, files);
    else if (textExtensions.has(path.extname(root))) files.push(root);
  } catch (error) {
    if (paths.length || error.code !== 'ENOENT') throw error;
  }
}
let errors = 0;
let warnings = 0;
const coverage = {palette: 0, hex: 0, px: 0};
for (const file of files) {
  if (path.resolve(file) === path.resolve(adapter)) continue;
  const result = checkFile(file, contract, exceptions, adapter, profile, standaloneDesignKit);
  const relative = path.relative(dir, file);
  for (const item of result.errors) { errors += 1; console.error(`${relative}:${item.line}: ${item.message}`); }
  for (const item of result.warnings) { warnings += 1; console.log(`${relative}:${item.line}: ${item.message}`); }
  coverage.palette += result.coverage.palette;
  coverage.hex += result.coverage.hex;
  coverage.px += result.coverage.px;
}
console.log(`tokens:check ${errors} errors, ${warnings} warnings. Coverage: ${coverage.palette} palette classes, ${coverage.hex} hex colors, ${coverage.px} px sizes.`);
if (errors) process.exit(1);
