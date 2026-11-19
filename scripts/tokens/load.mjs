import {readFileSync} from 'node:fs';
import path from 'node:path';
import {LineCounter, parseDocument, isMap, isSeq, isScalar} from 'yaml';
import {TokenError} from './error.mjs';
import {parseLiteral, looksLikeReference} from './types.mjs';

const META = new Set(['type', 'use', 'value', 'dark', 'light', 'deprecated', 'replacedBy', 'visibility', 'tracks']);
const PRIMER_KEYS = new Set(['prefix', 'specVersion', 'themes', 'defaultTheme', 'defaultAccent', 'files', 'symbols', 'symbolAliases', 'pipelines', 'guarantees', 'accents', 'deprecated']);
const ACCENT_ROLES = ['color.accent.vivid', 'color.accent.base', 'color.accent.strong', 'color.accent.fill', 'color.accent.fill-hover', 'color.accent.on-fill', 'color.focus', 'color.chart.series-1'];
const SYMBOLS = ['success', 'warning', 'critical', 'info', 'progress', 'empty'];

function parseYaml(text, filename) {
  const lineCounter = new LineCounter();
  const doc = parseDocument(text, {lineCounter, version: '1.2', schema: 'core'});
  if (doc.errors.length) {
    const error = doc.errors[0];
    throw new TokenError(error.message, filename, error.linePos?.[0]?.line ?? 1);
  }
  return {doc, lineCounter};
}

function lineOf(lineCounter, node) {
  if (!node?.range) return 1;
  return lineCounter.linePos(node.range[0]).line;
}

function convert(node, lineCounter) {
  const line = lineOf(lineCounter, node);
  if (node == null) return {kind: 'scalar', value: null, line};
  if (isScalar(node)) return {kind: 'scalar', value: node.value, line};
  if (isSeq(node)) return {kind: 'seq', items: node.items.map(item => convert(item, lineCounter)), line};
  if (isMap(node)) {
    return {
      kind: 'map',
      line,
      entries: node.items.map(pair => ({
        key: String(isScalar(pair.key) ? pair.key.value : ''),
        line: lineOf(lineCounter, pair.key),
        value: convert(pair.value, lineCounter),
      })),
    };
  }
  throw new TokenError('Unsupported YAML value', undefined, line);
}

function plain(node) {
  if (node.kind === 'scalar') return node.value;
  if (node.kind === 'seq') return node.items.map(plain);
  if (node.kind === 'map') {
    const out = {};
    for (const entry of node.entries) out[entry.key] = plain(entry.value);
    return out;
  }
  return undefined;
}

function scalarString(node, file, label) {
  if (!node || node.kind !== 'scalar' || typeof node.value !== 'string' || !node.value) {
    throw new TokenError(`Expected ${label}`, file, node?.line ?? 1);
  }
  return node.value;
}

function entryMap(map) {
  const meta = new Map();
  const children = [];
  for (const entry of map.entries) {
    if (META.has(entry.key)) meta.set(entry.key, entry);
    else children.push(entry);
  }
  return {meta, children};
}

function normalizeUse(node, file) {
  if (!node) return undefined;
  if (node.kind === 'scalar') {
    if (typeof node.value !== 'string' || !node.value.trim()) throw new TokenError('use must be a description', file, node.line);
    return {shared: node.value};
  }
  if (node.kind !== 'map') throw new TokenError('use must be a description', file, node.line);
  const use = {};
  for (const entry of node.entries) {
    if (entry.key !== 'dark' && entry.key !== 'light') throw new TokenError('use only accepts dark and light', file, entry.line);
    if (entry.value.kind !== 'scalar' || typeof entry.value.value !== 'string') throw new TokenError('use must be a description', file, entry.line);
    use[entry.key] = entry.value.value;
  }
  return use;
}

function addToken(tokens, seen, token) {
  if (seen.has(token.path)) throw new TokenError(`Duplicate token: ${token.path}`, token.file, token.line);
  seen.add(token.path);
  tokens.push(token);
}

function rawFromPlain(type, value, loc) {
  if (looksLikeReference(value)) return {kind: 'ref', path: value};
  return parseLiteral(type, value, loc);
}

function makeToken({path: tokenPath, type, themed, visibility, deprecated, replacedBy, use, tracks, raw, file, line}) {
  return {
    path: tokenPath,
    type: type ?? null,
    themed,
    visibility,
    deprecated: deprecated || (replacedBy ? `Use ${replacedBy}.` : false),
    replacedBy: replacedBy ?? null,
    use: use ?? null,
    tracks: tracks ?? null,
    raw,
    file,
    line,
  };
}

function walk(node, tokenPath, inherited, file, tokens, seen) {
  if (node.kind === 'scalar' || node.kind === 'seq') {
    const value = plain(node);
    const loc = {file, line: node.line, path: tokenPath};
    addToken(tokens, seen, makeToken({
      path: tokenPath,
      type: inherited.type,
      themed: false,
      visibility: inherited.visibility,
      deprecated: inherited.deprecated,
      use: inherited.use,
      raw: {all: rawFromPlain(inherited.type, value, loc)},
      file,
      line: node.line,
    }));
    return;
  }
  if (node.kind !== 'map') throw new TokenError('Expected a token or group', file, node.line);
  const {meta, children} = entryMap(node);
  const type = meta.has('type') ? scalarString(meta.get('type').value, file, 'a type') : inherited.type;
  const visibility = meta.has('visibility') ? scalarString(meta.get('visibility').value, file, 'a visibility') : inherited.visibility;
  if (visibility !== 'public' && visibility !== 'internal') throw new TokenError(`Unknown visibility: ${visibility}`, file, meta.get('visibility')?.line ?? node.line);
  const use = meta.has('use') ? normalizeUse(meta.get('use').value, file) : inherited.use;
  let deprecated = inherited.deprecated;
  if (meta.has('deprecated')) {
    const flag = meta.get('deprecated').value;
    if (flag.kind !== 'scalar' || (flag.value !== true && flag.value !== false && typeof flag.value !== 'string')) {
      throw new TokenError('deprecated must be true or a message', file, flag.line);
    }
    deprecated = flag.value === false ? false : (flag.value === true ? true : flag.value);
  }
  const replacedBy = meta.has('replacedBy') ? scalarString(meta.get('replacedBy').value, file, 'a token path') : null;
  const themed = meta.has('dark') || meta.has('light');
  const hasValue = meta.has('value') || themed || replacedBy;
  if (hasValue && children.length) throw new TokenError(`${tokenPath} cannot be both a value and a group`, file, node.line);
  if (themed && meta.has('value')) throw new TokenError(`${tokenPath} cannot set value and dark/light together`, file, node.line);
  if (meta.has('dark') !== meta.has('light')) throw new TokenError(`${tokenPath} must set both dark and light`, file, node.line);
  if (hasValue) {
    const loc = {file, line: node.line, path: tokenPath};
    let raw;
    if (replacedBy && !meta.has('value') && !themed) raw = {all: {kind: 'ref', path: replacedBy}};
    else if (themed) {
      raw = {};
      for (const theme of ['dark', 'light']) {
        const themeNode = meta.get(theme).value;
        if ((themeNode.kind === 'map' && type !== 'shadow') || (themeNode.kind === 'seq' && type !== 'fontFamily' && type !== 'easing')) {
          throw new TokenError(`${tokenPath}.${theme} must be a value`, file, themeNode.line);
        }
        raw[theme] = rawFromPlain(type ?? (looksLikeReference(plain(themeNode)) ? null : type), plain(themeNode), {...loc, line: themeNode.line});
        if (raw[theme].kind === 'literal' && !type) throw new TokenError('Missing type', file, themeNode.line);
      }
    } else {
      const valueNode = meta.get('value').value;
      raw = {all: rawFromPlain(type, plain(valueNode), {...loc, line: valueNode.line})};
    }
    const tracks = meta.has('tracks') ? scalarString(meta.get('tracks').value, file, 'a font size token') : null;
    addToken(tokens, seen, makeToken({
      path: tokenPath,
      type,
      themed,
      visibility,
      deprecated,
      replacedBy,
      use,
      tracks,
      raw,
      file,
      line: node.line,
    }));
    return;
  }
  const next = {type, visibility, deprecated, use};
  for (const child of children) {
    if (!child.key || child.key === 'null') throw new TokenError('Token name is empty', file, child.line);
    if (child.key.includes('.') && tokenPath) throw new TokenError(`Nested key cannot contain a dot: ${child.key}`, file, child.line);
    const childPath = child.key.includes('.') ? child.key : (tokenPath ? `${tokenPath}.${child.key}` : child.key);
    walk(child.value, childPath, next, file, tokens, seen);
  }
}

function loadTokenFile(text, filename, {forceDeprecated = false} = {}) {
  const parsed = parseYaml(text, filename);
  const root = convert(parsed.doc.contents, parsed.lineCounter);
  if (!root || root.kind !== 'map') throw new TokenError('Expected a YAML mapping', filename, 1);
  const tokens = [];
  const seen = new Set();
  const inherited = {type: null, visibility: 'public', deprecated: forceDeprecated ? true : false, use: null};
  const {meta, children} = entryMap(root);
  if (meta.has('type')) inherited.type = scalarString(meta.get('type').value, filename, 'a type');
  if (meta.has('visibility')) {
    inherited.visibility = scalarString(meta.get('visibility').value, filename, 'a visibility');
    if (inherited.visibility !== 'public' && inherited.visibility !== 'internal') throw new TokenError(`Unknown visibility: ${inherited.visibility}`, filename, meta.get('visibility').line);
  }
  if (meta.has('use')) inherited.use = normalizeUse(meta.get('use').value, filename);
  if (meta.has('deprecated')) {
    const flag = meta.get('deprecated').value;
    if (flag.kind === 'scalar' && flag.value === true) inherited.deprecated = true;
  }
  for (const child of children) {
    if (child.key.includes('.')) walk(child.value, child.key, inherited, filename, tokens, seen);
    else walk(child.value, child.key, inherited, filename, tokens, seen);
  }
  return tokens;
}

function parseGuarantees(node, file) {
  if (!node) return {contrast: [], ascending: []};
  if (node.kind !== 'seq') throw new TokenError('guarantees must be a list', file, node.line);
  const guarantees = {contrast: [], ascending: []};
  for (const item of node.items) {
    const fields = plain(item);
    if (fields && fields.contrast !== undefined) {
      if (typeof fields.contrast !== 'number' || !Array.isArray(fields.foreground) || !Array.isArray(fields.background)) {
        throw new TokenError('contrast entries need contrast, foreground, and background', file, item.line);
      }
      guarantees.contrast.push({min: fields.contrast, foreground: fields.foreground, background: fields.background});
    } else if (fields && fields.ascending) {
      if (!Array.isArray(fields.ascending)) throw new TokenError('ascending must be a list', file, item.line);
      guarantees.ascending.push(...fields.ascending);
    } else throw new TokenError('Unknown guarantee', file, item.line);
  }
  return guarantees;
}

function parseSymbols(node, file) {
  if (!node || node.kind !== 'map') throw new TokenError('Missing terminal symbols', file, node?.line ?? 1);
  const symbols = [];
  for (const entry of node.entries) {
    if (!SYMBOLS.includes(entry.key)) throw new TokenError(`Unknown terminal symbol: ${entry.key}`, file, entry.line);
    if (entry.value.kind !== 'scalar' || typeof entry.value.value !== 'string' || !entry.value.value || /[\u0000-\u001f\u007f]/.test(entry.value.value)) {
      throw new TokenError(`Invalid terminal symbol: ${entry.key}`, file, entry.line);
    }
    symbols.push([`terminal.symbols.${entry.key}`, entry.value.value]);
  }
  for (const name of SYMBOLS) if (!symbols.some(([key]) => key === `terminal.symbols.${name}`)) throw new TokenError(`Missing terminal symbol: ${name}`, file, node.line);
  return symbols;
}

function parseSymbolAliases(node, file, symbols) {
  if (!node) return [];
  if (node.kind !== 'map') throw new TokenError('symbolAliases must be a mapping', file, node.line);
  const aliases = [];
  for (const entry of node.entries) {
    const target = scalarString(entry.value, file, 'a symbol name');
    if (!symbols.some(([key]) => key === `terminal.symbols.${target}`)) throw new TokenError(`Unknown symbol alias target: ${target}`, file, entry.line);
    aliases.push([`terminal.symbols.${entry.key}`, `terminal.symbols.${target}`]);
  }
  return aliases;
}

function parsePipelines(node, file) {
  if (!node || node.kind !== 'map') throw new TokenError('pipelines must be a mapping', file, node?.line ?? 1);
  const pipelines = [];
  for (const entry of node.entries) {
    if (entry.value.kind !== 'map') throw new TokenError(`Pipeline ${entry.key} must be a mapping`, file, entry.line);
    const fields = Object.fromEntries(entry.value.entries.map(item => [item.key, item.value.kind === 'scalar' ? item.value.value : plain(item.value)]));
    if (typeof fields.exporter !== 'string' || typeof fields.output !== 'string') throw new TokenError(`Pipeline ${entry.key} needs exporter and output`, file, entry.line);
    if (path.isAbsolute(fields.output) || fields.output.split(/[\\/]/).includes('..')) throw new TokenError(`Pipeline output must stay in the repo: ${fields.output}`, file, entry.line);
    const options = {...fields};
    delete options.exporter;
    delete options.output;
    pipelines.push({name: entry.key, exporter: fields.exporter, output: fields.output, options});
  }
  return pipelines;
}

function readYaml(file) {
  const text = readFileSync(file, 'utf8');
  const parsed = parseYaml(text, path.basename(file));
  return {root: convert(parsed.doc.contents, parsed.lineCounter)};
}

function parseAccents(directory, filename, themes) {
  if (!filename) return [];
  const {root} = readYaml(path.join(directory, filename));
  if (!root || root.kind !== 'map') throw new TokenError('Expected a mapping of accents', filename, 1);
  const accents = [];
  for (const entry of root.entries) {
    if (!/^[a-z][a-z0-9-]*$/.test(entry.key)) throw new TokenError(`Invalid accent name: ${entry.key}`, filename, entry.line);
    if (entry.value?.kind !== 'map') throw new TokenError('An accent maps each theme to roles', filename, entry.line);
    const themesOf = new Map(entry.value.entries.map(item => [item.key, item]));
    const values = {};
    for (const theme of themes) {
      const themeEntry = themesOf.get(theme);
      if (!themeEntry || themeEntry.value.kind !== 'map') throw new TokenError(`${entry.key} needs a ${theme} mapping`, filename, entry.line);
      const roles = new Map(themeEntry.value.entries.map(item => [item.key, item]));
      values[theme] = {};
      for (const role of ACCENT_ROLES) {
        const roleEntry = roles.get(role);
        if (!roleEntry) throw new TokenError(`${entry.key} ${theme} needs ${role}`, filename, themeEntry.line);
        values[theme][role] = scalarString(roleEntry.value, filename, role);
      }
      for (const role of roles.keys()) if (!ACCENT_ROLES.includes(role)) throw new TokenError(`Unknown accent role: ${role}`, filename, roles.get(role).line);
    }
    for (const key of themesOf.keys()) if (!themes.includes(key)) throw new TokenError(`Unknown theme on accent ${entry.key}: ${key}`, filename, themesOf.get(key).line);
    accents.push({name: entry.key, values, file: filename, line: entry.line});
  }
  return accents;
}

export function loadTokens(directory) {
  const primerFile = path.join(directory, 'primer.yaml');
  const {root} = readYaml(primerFile);
  if (!root || root.kind !== 'map') throw new TokenError('Expected a YAML mapping', 'primer.yaml', 1);
  for (const entry of root.entries) if (!PRIMER_KEYS.has(entry.key)) throw new TokenError(`Unknown primer.yaml key: ${entry.key}`, 'primer.yaml', entry.line);
  const fields = new Map(root.entries.map(entry => [entry.key, entry]));
  const prefix = scalarString(fields.get('prefix')?.value, 'primer.yaml', 'prefix');
  const specVersion = scalarString(fields.get('specVersion')?.value, 'primer.yaml', 'specVersion');
  const themeNode = fields.get('themes')?.value;
  if (!themeNode || themeNode.kind !== 'seq' || !themeNode.items.length) throw new TokenError('themes must list dark and light', 'primer.yaml', themeNode?.line ?? 1);
  const themes = themeNode.items.map(item => scalarString(item, 'primer.yaml', 'a theme name'));
  if (themes.join(',') !== 'dark,light') throw new TokenError('Primer themes must be dark and light', 'primer.yaml', themeNode.line);
  const defaultTheme = scalarString(fields.get('defaultTheme')?.value, 'primer.yaml', 'defaultTheme');
  if (!themes.includes(defaultTheme)) throw new TokenError(`Unknown default theme: ${defaultTheme}`, 'primer.yaml', fields.get('defaultTheme').line);
  const fileNode = fields.get('files')?.value;
  if (!fileNode || fileNode.kind !== 'seq') throw new TokenError('files must list the foundation files', 'primer.yaml', fileNode?.line ?? 1);
  const files = fileNode.items.map(item => scalarString(item, 'primer.yaml', 'a file name'));
  const tokens = [];
  const seen = new Set();
  for (const filename of files) {
    const full = path.join(directory, filename);
    let text;
    try { text = readFileSync(full, 'utf8'); }
    catch { throw new TokenError(`Missing token file: ${filename}`, 'primer.yaml', fileNode.line); }
    for (const token of loadTokenFile(text, filename)) {
      addToken(tokens, seen, token);
    }
  }
  if (fields.has('deprecated')) {
    const filename = scalarString(fields.get('deprecated').value, 'primer.yaml', 'a file name');
    const text = readFileSync(path.join(directory, filename), 'utf8');
    for (const token of loadTokenFile(text, filename, {forceDeprecated: true})) addToken(tokens, seen, token);
  }
  const pipelinesName = fields.has('pipelines') ? scalarString(fields.get('pipelines').value, 'primer.yaml', 'a file name') : 'pipelines.yaml';
  const pipelinesFile = path.join(directory, pipelinesName);
  const pipelinesYaml = readYaml(pipelinesFile);
  const defaultAccent = fields.has('defaultAccent') ? scalarString(fields.get('defaultAccent').value, 'primer.yaml', 'defaultAccent') : 'brown';
  if (!/^[a-z][a-z0-9-]*$/.test(defaultAccent)) throw new TokenError(`Invalid default accent name: ${defaultAccent}`, 'primer.yaml', fields.get('defaultAccent')?.line);
  const accents = parseAccents(directory, fields.has('accents') ? scalarString(fields.get('accents').value, 'primer.yaml', 'a file name') : null, themes);
  if (accents.some(accent => accent.name === defaultAccent)) throw new TokenError(`Default accent ${defaultAccent} must not also be listed as an alternate`, 'primer.yaml', fields.get('defaultAccent')?.line);
  return {
    directory,
    prefix,
    specVersion,
    themes,
    defaultTheme,
    symbols: parseSymbols(fields.get('symbols')?.value, 'primer.yaml'),
    symbolAliases: parseSymbolAliases(fields.get('symbolAliases')?.value, 'primer.yaml', parseSymbols(fields.get('symbols')?.value, 'primer.yaml')),
    tokens,
    guarantees: parseGuarantees(fields.get('guarantees')?.value, 'primer.yaml'),
    defaultAccent,
    accents,
    pipelines: parsePipelines(pipelinesYaml.root, pipelinesName),
  };
}

export function loadTokenDocument(text, filename) {
  return loadTokenFile(text, filename);
}
