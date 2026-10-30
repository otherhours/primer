import {TokenError, fail} from './error.mjs';
import {dtcgType} from './types.mjs';
import {cssName} from './css-name.mjs';
import {cssText, jsonValue, measure} from './format.mjs';

function byPathOf(tokens) {
  const byPath = new Map();
  for (const token of tokens) byPath.set(token.path, token);
  return byPath;
}

function linkThemedAliases(tokens, byPath) {
  function targetIsThemed(token, stack) {
    if (token.themed) return true;
    if (stack.includes(token.path)) return false;
    const raw = token.raw.all;
    if (!raw || raw.kind !== 'ref') return false;
    const target = byPath.get(raw.path);
    if (!target || !targetIsThemed(target, [...stack, token.path])) return false;
    token.themed = true;
    token.raw = {dark: raw, light: raw};
    return true;
  }
  for (const token of tokens) targetIsThemed(token, []);
  for (const token of tokens) {
    const raw = token.themed ? token.raw.dark : token.raw.all;
    if (token.deprecated && !token.replacedBy && raw?.kind === 'ref') {
      const other = token.themed ? token.raw.light : raw;
      if (!token.themed || other?.path === raw.path) token.replacedBy = raw.path;
    }
    if (token.deprecated === true && token.replacedBy) token.deprecated = `Use ${token.replacedBy}.`;
  }
}

function resolveToken(token, theme, stack, byPath, memo) {
  const memoKey = `${theme}\0${token.path}`;
  if (memo.has(memoKey)) return memo.get(memoKey);
  if (stack.includes(token.path)) fail(token, `Circular reference: ${[...stack, token.path].join(' -> ')}`);
  const raw = token.themed ? token.raw[theme] : token.raw.all;
  if (!raw) fail(token, `Missing theme: ${theme}`);
  if (raw.kind === 'literal') {
    if (!token.type) fail(token, 'Missing type');
    const resolved = {type: dtcgType(token.type), value: raw.value};
    memo.set(memoKey, resolved);
    token.ref[theme] = null;
    return resolved;
  }
  const target = byPath.get(raw.path);
  if (!target) fail(token, `Missing reference: ${raw.path}`);
  if (!token.themed && target.themed) fail(token, `${token.path} cannot reference themed token ${target.path}`);
  const resolvedTarget = resolveToken(target, theme, [...stack, token.path], byPath, memo);
  if (!token.type) token.type = target.type;
  const type = dtcgType(token.type);
  if (!type || type !== resolvedTarget.type) fail(token, `Type mismatch: ${token.path} (${token.type}) references ${target.path} (${target.type})`);
  const resolved = {type, value: resolvedTarget.value};
  memo.set(memoKey, resolved);
  token.ref[theme] = raw.path;
  return resolved;
}

function owners(tokens, themes, prefix) {
  const chosen = new Map();
  const order = [];
  for (const token of tokens) {
    if (token.visibility === 'internal') continue;
    const name = cssName(token.path, prefix);
    const previous = chosen.get(name);
    if (!previous) {
      chosen.set(name, token);
      order.push(token);
      continue;
    }
    const same = themes.every(theme => JSON.stringify(token.resolved[theme].value) === JSON.stringify(previous.resolved[theme].value));
    const alias = token.replacedBy === previous.path || previous.replacedBy === token.path;
    if (alias && same) {
      if (previous.deprecated && !token.deprecated) {
        order[order.indexOf(previous)] = token;
        chosen.set(name, token);
      } else if (!previous.deprecated && !token.deprecated) fail(token, `CSS variable name collision: ${name}`);
      continue;
    }
    fail(token, `CSS variable name collision: ${name}`);
  }
  return order;
}

const luminance = hex => hex.slice(1).match(/../g).map(v => parseInt(v, 16) / 255).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
export const contrast = (a, b) => {
  const values = [luminance(a), luminance(b)].sort((left, right) => right - left);
  return (values[0] + 0.05) / (values[1] + 0.05);
};

function checkGuarantees(model, overlay, label) {
  const byPath = model.byPath;
  const colorOf = (tokenPath, theme) => {
    const overlaid = overlay?.[theme]?.[tokenPath];
    if (overlaid) return overlaid;
    const token = byPath.get(tokenPath);
    if (!token) throw new TokenError(`Unknown token in guarantee: ${tokenPath}`);
    const value = token.json[theme];
    if (typeof value !== 'string' || !value.startsWith('#')) throw new TokenError(`Contrast guarantee needs colors: ${tokenPath}`);
    return value;
  };
  const where = label ? `${label}, ` : '';
  for (const theme of model.themes) {
    for (const rule of model.guarantees.contrast) {
      for (const foreground of rule.foreground) {
        for (const background of rule.background) {
          const ratio = contrast(colorOf(foreground, theme), colorOf(background, theme));
          if (ratio < rule.min) throw new TokenError(`${foreground} on ${background} (${where}${theme}) is ${ratio.toFixed(2)}, below ${rule.min}`);
        }
      }
    }
  }
  for (const group of model.guarantees.ascending) {
    const members = model.tokens.filter(token => token.path.startsWith(`${group}.`) && !token.path.slice(group.length + 1).includes('.') && !token.replacedBy);
    if (members.length < 2) throw new TokenError(`Ascending guarantee needs at least two tokens: ${group}`);
    for (const theme of model.themes) {
      let previous;
      for (const token of members) {
        const value = measure(token.resolved[theme].type, token.resolved[theme].value);
        if (value === undefined) fail(token, `${group} is not ascending: ${token.path} has no numeric value`);
        if (previous && !(value > previous.value)) throw new TokenError(`${group} is not ascending: ${previous.path} (${previous.value}) then ${token.path} (${value})`);
        previous = {path: token.path, value};
      }
    }
  }
}

export function resolveModel(loaded) {
  const tokens = loaded.tokens;
  const byPath = byPathOf(tokens);
  linkThemedAliases(tokens, byPath);
  const memo = new Map();
  for (const token of tokens) {
    token.ref = {};
    token.resolved = {};
    token.json = {};
    token.css = {};
  }
  for (const token of tokens) {
    for (const theme of loaded.themes) {
      token.resolved[theme] = resolveToken(token, theme, [], byPath, memo);
      token.json[theme] = jsonValue(token.resolved[theme].type, token.resolved[theme].value);
    }
  }
  const emitted = {
    unthemed: owners(tokens.filter(token => !token.themed), loaded.themes, loaded.prefix),
    themed: owners(tokens.filter(token => token.themed), loaded.themes, loaded.prefix),
  };
  const available = new Set([...emitted.unthemed, ...emitted.themed].map(token => cssName(token.path, loaded.prefix)));
  for (const token of tokens) {
    for (const theme of loaded.themes) {
      const ref = token.ref[theme];
      const targetName = ref ? cssName(ref, loaded.prefix) : null;
      token.css[theme] = targetName && available.has(targetName) ? `var(${targetName})` : cssText(token.resolved[theme].type, token.resolved[theme].value);
    }
  }
  for (const token of tokens) {
    if (token.type === 'color' && token.visibility !== 'internal' && !token.deprecated && !token.use) fail(token, 'Color roles need a use description');
  }
  const accents = (loaded.accents ?? []).map(accent => {
    const hex = {};
    const css = {};
    for (const theme of loaded.themes) {
      hex[theme] = {};
      css[theme] = {};
      for (const [role, reference] of Object.entries(accent.values[theme])) {
        const token = byPath.get(reference);
        if (!token) throw new TokenError(`Unknown accent reference: ${reference}`, accent.file, accent.line);
        const value = token.json[theme];
        if (typeof value !== 'string' || !value.startsWith('#')) throw new TokenError(`Accent reference is not a color: ${reference}`, accent.file, accent.line);
        hex[theme][role] = value;
        css[theme][cssName(role, loaded.prefix)] = value;
      }
      const critical = byPath.get('color.critical.fill')?.json?.[theme];
      if (hex[theme]['color.accent.fill'] === critical) throw new TokenError(`Accent ${accent.name} fill matches color.critical.fill (${theme}); primary and destructive actions would look the same`, accent.file, accent.line);
    }
    return {name: accent.name, hex, css};
  });
  if (loaded.defaultAccent !== 'brown') throw new TokenError('The default accent is brown.');
  const model = {...loaded, tokens, byPath, emitted, accents};
  checkGuarantees(model);
  for (const accent of accents) checkGuarantees(model, accent.hex, accent.name);
  const contracts = loaded.themes.map(theme => publicKeys(model).filter(key => model.byPath.get(key)?.json?.[theme] !== undefined || key.startsWith('terminal.symbols.')).join('\0'));
  if (new Set(contracts).size !== 1) throw new TokenError('Light and dark must expose the same token contract.');
  return model;
}

export function publicKeys(model) {
  const keys = [];
  for (const token of model.tokens) if (!token.themed && token.visibility !== 'internal') keys.push(token.path);
  for (const [key] of model.symbols) keys.push(key);
  for (const token of model.tokens) if (token.themed && token.visibility !== 'internal') keys.push(token.path);
  return keys;
}

export function descriptionFor(token, slot) {
  if (!token.use) return undefined;
  if (slot === 'global') return token.use.shared;
  return token.use[slot] ?? token.use.shared;
}
