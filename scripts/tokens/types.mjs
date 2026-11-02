import {fontWeights, validateValue} from '../dtcg.mjs';
import {TokenError} from './error.mjs';

const DTCG = {
  color: 'color',
  space: 'dimension',
  radius: 'dimension',
  fontSize: 'dimension',
  dimension: 'dimension',
  letterSpacing: 'dimension',
  duration: 'duration',
  fontFamily: 'fontFamily',
  fontWeight: 'fontWeight',
  lineHeight: 'number',
  cells: 'number',
  number: 'number',
  easing: 'cubicBezier',
  string: 'string',
  shadow: 'shadow',
};

export const authoringTypes = new Set(Object.keys(DTCG));
export const dtcgType = type => DTCG[type];

const pathLike = /^[A-Za-z_][\w-]*(?:\.[A-Za-z0-9_][\w-]*)+$/;

export function looksLikeReference(value) {
  return typeof value === 'string' && pathLike.test(value);
}

function dimension(raw, units, loc) {
  const match = typeof raw === 'string' ? raw.match(/^(-?(?:\d+\.\d+|\d+|\.\d+))(px|rem|ms|s|%)$/) : null;
  if (!match || !units.includes(match[2])) throw new TokenError(`Expected ${units.join(' or ')} value`, loc.file, loc.line);
  return {value: Number(match[1]), unit: match[2]};
}

function finiteNumber(raw, loc, label) {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) throw new TokenError(`Expected ${label}`, loc.file, loc.line);
  return raw;
}

export function parseLiteral(type, raw, loc) {
  if (!type) throw new TokenError('Missing type', loc.file, loc.line);
  if (!authoringTypes.has(type)) throw new TokenError(`Unknown type: ${type}`, loc.file, loc.line);
  if (looksLikeReference(raw)) return {kind: 'ref', path: raw};
  switch (type) {
    case 'shadow': {
      if (!raw || typeof raw !== 'object' || Array.isArray(raw) || typeof raw.color !== 'string' || !/^#[0-9a-fA-F]{6}(?:[0-9a-fA-F]{2})?$/.test(raw.color)) throw new TokenError('Expected a shadow with a #rrggbb or #rrggbbaa color', loc.file, loc.line);
      const hex = raw.color.slice(1);
      const value = {
        color: {colorSpace: 'srgb', components: [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), alpha: hex.length === 8 ? parseInt(hex.slice(6), 16) / 255 : 1},
        ...Object.fromEntries(['offsetX', 'offsetY', 'blur', 'spread'].map(key => [key, dimension(raw[key], ['px', 'rem'], loc)])),
        ...(raw.inset === undefined ? {} : {inset: raw.inset}),
      };
      const allowed = new Set(['color', 'offsetX', 'offsetY', 'blur', 'spread', 'inset']);
      if (Object.keys(raw).some(key => !allowed.has(key))) throw new TokenError('Unknown shadow property', loc.file, loc.line);
      try { validateValue('shadow', value, loc.path); }
      catch (error) { throw new TokenError(error.message, loc.file, loc.line); }
      return {kind: 'literal', value};
    }
    case 'color': {
      if (typeof raw !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(raw)) throw new TokenError('Expected a #rrggbb color or a token reference', loc.file, loc.line);
      const hex = raw.slice(1);
      return {kind: 'literal', value: {colorSpace: 'srgb', components: [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), alpha: 1}};
    }
    case 'space':
    case 'radius':
    case 'fontSize':
    case 'dimension':
      return {kind: 'literal', value: dimension(raw, ['px', 'rem'], loc)};
    case 'letterSpacing':
      return {kind: 'literal', value: dimension(raw, ['px', 'rem', '%'], loc)};
    case 'duration':
      return {kind: 'literal', value: dimension(raw, ['ms', 's'], loc)};
    case 'fontFamily': {
      const names = Array.isArray(raw) ? raw : [raw];
      if (!names.length || names.some(name => typeof name !== 'string' || !name)) throw new TokenError('Expected a font family', loc.file, loc.line);
      return {kind: 'literal', value: names};
    }
    case 'fontWeight': {
      if (typeof raw === 'number' && Number.isInteger(raw) && raw >= 1 && raw <= 1000) return {kind: 'literal', value: raw};
      if (typeof raw === 'string' && Object.hasOwn(fontWeights, raw)) return {kind: 'literal', value: raw};
      throw new TokenError('Invalid font weight', loc.file, loc.line);
    }
    case 'lineHeight':
    case 'number': {
      const value = finiteNumber(raw, loc, 'a number');
      if (type === 'lineHeight' && value <= 0) throw new TokenError('Line height must be positive', loc.file, loc.line);
      return {kind: 'literal', value};
    }
    case 'cells': {
      const value = finiteNumber(raw, loc, 'a positive integer');
      if (!Number.isInteger(value) || value <= 0) throw new TokenError(`Terminal cell token must be a positive integer: ${loc.path ?? ''}`.trim(), loc.file, loc.line);
      return {kind: 'literal', value};
    }
    case 'easing': {
      if (!Array.isArray(raw) || raw.length !== 4 || raw.some(v => typeof v !== 'number' || !Number.isFinite(v)) || raw[0] < 0 || raw[0] > 1 || raw[2] < 0 || raw[2] > 1) {
        throw new TokenError('Invalid easing', loc.file, loc.line);
      }
      return {kind: 'literal', value: raw};
    }
    case 'string':
      if (typeof raw !== 'string') throw new TokenError('Expected a string', loc.file, loc.line);
      return {kind: 'literal', value: raw};
    default:
      throw new TokenError(`Unknown type: ${type}`, loc.file, loc.line);
  }
}
