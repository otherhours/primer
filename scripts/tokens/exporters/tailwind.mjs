import {cssName} from '../css-name.mjs';

// The shadcn names describe roles, never literal values. Active navigation
// stays quiet. Destructive and primary labels use their dedicated contrast pairs.
const roles = {
  background: 'background.base', foreground: 'text.base',
  card: 'background.base', 'card-foreground': 'text.base',
  popover: 'shell.raised', 'popover-foreground': 'text.base',
  primary: 'accent.fill', 'primary-foreground': 'accent.on-fill',
  secondary: 'background.strong', 'secondary-foreground': 'text.base',
  muted: 'background.strong', 'muted-foreground': 'text.subdued',
  accent: 'background.strong', 'accent-foreground': 'text.base',
  destructive: 'critical.fill', 'destructive-foreground': 'critical.on-fill',
  border: 'border.base', input: 'border.base', ring: 'focus',
  sidebar: 'shell.panel', 'sidebar-foreground': 'text.base',
  'sidebar-primary': 'accent.fill', 'sidebar-primary-foreground': 'accent.on-fill',
  'sidebar-accent': 'background.strong', 'sidebar-accent-foreground': 'text.base',
  'sidebar-border': 'border.subdued', 'sidebar-ring': 'focus',
  'chart-1': 'chart.series-1', 'chart-2': 'chart.series-2', 'chart-3': 'chart.series-3',
  'chart-4': 'success.base', 'chart-5': 'info.base',
};
const namespaces = {
  color: 'color', fontFamily: 'font', fontSize: 'text', fontWeight: 'font-weight',
  radius: 'radius', dimension: 'spacing', space: 'spacing', letterSpacing: 'tracking',
  lineHeight: 'leading',
};

export function tailwind(model) {
  const variables = new Map();
  const aliases = [];
  function reference(path, type) {
    const token = model.byPath.get(path);
    if (!token || token.visibility !== 'public' || token.deprecated || token.type !== type) {
      throw new Error(`Tailwind requires public ${type} role ${path}`);
    }
    return `var(${cssName(path, model.prefix)})`;
  }
  function utility(key, value) {
    if (variables.has(key) && variables.get(key) !== value) throw new Error(`Ambiguous Tailwind role: ${key}`);
    variables.set(key, value);
  }
  for (const {path, type, visibility, deprecated} of model.tokens) {
    if (visibility !== 'public' || deprecated || !namespaces[type]) continue;
    if (!/^(color|control|font|space|radius|shell-radius|workspace|layout|focus-ring)\./.test(path)) continue;
    const name = cssName(path, model.prefix).slice(3 + model.prefix.length);
    utility(`--${namespaces[type]}-primer-${name.replace(/^(color|space|radius|font)-/, '')}`, reference(path, type));
  }
  for (const [name, role] of Object.entries(roles)) {
    const value = reference('color.' + role, 'color');
    utility('--color-primer-' + name, value);
    aliases.push(`  --${name}: ${value};`);
  }
  aliases.push(`  --radius: ${reference('control.radius', 'radius')};`);
  return [
    '/* Generated from Primer roles. Load after tokens. No Preflight. */',
    '@theme inline {',
    ...Array.from(variables, ([name, value]) => `  ${name}: ${value};`),
    '}', '', '.primer-shadcn {', ...aliases, '}', '',
  ].join('\n');
}
