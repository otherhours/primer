import {colorHex, fontWeights} from '../dtcg.mjs';

const genericFonts = new Set(['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-serif', 'ui-sans-serif', 'ui-monospace', 'ui-rounded', 'emoji', 'math', 'fangsong']);

export function fontStack(value) {
  return (Array.isArray(value) ? value : [value]).map(family => genericFonts.has(family) || /^[a-zA-Z_][\w]*$/.test(family) ? family : JSON.stringify(family)).join(', ');
}

// Only letter spacing accepts a percent. CSS gets the equivalent em, which every browser supports.
const measureText = value => value.unit === '%' ? `${Number((value.value / 100).toFixed(4))}em` : `${value.value}${value.unit}`;

export function cssText(type, value) {
  switch (type) {
    case 'shadow': return (Array.isArray(value) ? value : [value]).map(shadow => {
      const alpha = Math.round((shadow.color.alpha ?? 1) * 255).toString(16).padStart(2, '0');
      return `${shadow.inset ? 'inset ' : ''}${['offsetX', 'offsetY', 'blur', 'spread'].map(key => measureText(shadow[key])).join(' ')} ${colorHex(shadow.color)}${alpha}`;
    }).join(', ');
    case 'color': return colorHex(value);
    case 'dimension':
    case 'duration': return measureText(value);
    case 'fontFamily': return fontStack(value);
    case 'fontWeight': return String(typeof value === 'number' ? value : fontWeights[value]);
    case 'cubicBezier': return `cubic-bezier(${value.join(', ')})`;
    default: return String(value);
  }
}

export function jsonValue(type, value) {
  switch (type) {
    case 'shadow': return cssText(type, value);
    case 'color': return colorHex(value);
    case 'dimension':
    case 'duration': return measureText(value);
    case 'fontFamily': return fontStack(value);
    case 'fontWeight': return typeof value === 'number' ? value : fontWeights[value];
    default: return value;
  }
}

export function measure(type, value) {
  if (type === 'fontWeight' && typeof value === 'string') return fontWeights[value];
  if (typeof value === 'number') return value;
  if (value && typeof value.value === 'number') {
    if (value.unit === 'px' || value.unit === 'ms') return value.value;
    if (value.unit === 'rem') return value.value * 16;
    if (value.unit === 's') return value.value * 1000;
  }
  return undefined;
}
