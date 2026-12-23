// Join generated outputs at build time. Never ship the contract or the utility sheet as JS.
import contract from '../../../dist/contract.json';
import themes from '../../../dist/themes.json';
import dtcg from '../../../dist/tokens.dtcg.json';
import tailwind from '../../../dist/tailwind.css?raw';
import { contrast } from '../../../scripts/tokens/model.mjs';

type Mode = keyof typeof themes;
type Value = string | number | number[];
const values: Record<Mode, Record<string, Value>> = themes;
const tokens = new Map(contract.tokens.map(t => [t.name, t]));
const routes = Object.keys(import.meta.glob('../../preview/examples/*.tsx', { query: '?raw' }))
  .map(path => path.split('/').pop()!.replace('.tsx', ''));

export function tokenHref(name: string) {
  return `${import.meta.env.BASE_URL}foundations/tokens/?token=${encodeURIComponent(name)}`;
}

// Only recommend a utility when the installed @theme inline block exports its namespace.
const utilities = new Map<string, string>();
const prefixes: Record<string, string> = {
  spacing: 'gap', radius: 'rounded', font: 'font', 'font-weight': 'font',
  text: 'text', leading: 'leading', tracking: 'tracking',
};
for (const [, kind, name, css] of tailwind.matchAll(/--([a-z-]+)-(primer-[\w-]+): var\((--primer-[\w-]+)\);/g)) {
  let prefix = prefixes[kind];
  if (kind === 'color') {
    prefix = 'text';
    if (/-border-/.test(css)) prefix = 'border';
    else if (css.endsWith('-focus')) prefix = 'ring';
    else if (/-(background|shell|chart)-|-(fill|fill-hover|overlay)$/.test(css) && !css.endsWith('-on-fill')) prefix = 'bg';
  }
  if (prefix && !utilities.has(css)) utilities.set(css, `${prefix}-${name}`);
}

const specs = contract.specs.filter(spec => spec.status === 'guidance').map(spec => {
  const roles = new Set<string>();
  function collect(value: unknown) {
    if (typeof value === 'string' && tokens.has(value)) roles.add(value);
    if (value && typeof value === 'object') Object.values(value).forEach(collect);
  }
  collect(spec.variants);
  if ('metrics' in spec) collect(spec.metrics);
  const slug = spec.name === 'menu' ? 'dropdown-menu' : spec.name;
  const path = routes.includes(slug) ? `components/${slug}/` : `foundations/tokens/`;
  return { roles, label: slug.replaceAll('-', ' '), href: import.meta.env.BASE_URL + path };
});

function reference(name: string, mode: Mode) {
  const group = tokens.get(name)?.themed ? mode : 'global';
  const node = name.split('.').reduce<unknown>((slot, key) =>
    slot && typeof slot === 'object' ? (slot as Record<string, unknown>)[key] : undefined, dtcg[group]);
  if (!node || typeof node !== 'object' || !('$value' in node)) return {};
  const alias = String(node.$value).match(/^\{(?:global|dark|light)\.(.+)\}$/)?.[1];
  const description = '$description' in node ? String(node.$description) : undefined;
  return {alias, description};
}

function ratios(ink: string, surface: string) {
  return (['light', 'dark'] as const).map(mode => {
    const color = String(values[mode][ink]);
    const background = String(values[mode][surface]);
    return { mode, color, background, ratio: contrast(color, background).toFixed(2) };
  });
}
const pairs = contract.guarantees.contrast.flatMap(rule =>
  rule.foreground.flatMap(ink => rule.background.map(surface => ({
    ink, surface, min: rule.min, modes: ratios(ink, surface),
  }))));

const source = Object.keys(values.light).map(name => {
  const token = tokens.get(name);
  const category = name.split('.')[0];
  const type = token?.type ?? 'symbol';
  const deprecated = token?.deprecated;
  const group = deprecated ? 'deprecated'
    : ['space', 'radius', 'font', 'motion', 'opacity', 'terminal'].includes(category) ? 'primitive' : 'semantic';
  const css = !deprecated && category !== 'terminal' ? token?.css : undefined;
  const light = values.light[name], dark = values.dark[name];
  const {alias: lightRef, description: lightNote} = reference(name, 'light');
  const {alias: darkRef, description: darkNote} = reference(name, 'dark');
  const note = token?.use || (lightNote && darkNote && lightNote !== darkNote
    ? `Light · ${lightNote} Dark · ${darkNote}` : lightNote || darkNote);
  const utility = css ? utilities.get(css) : undefined;
  const json = JSON.stringify({[name]: {light, dark}});
  return {
    name, category, type, group, deprecated, replacement: token?.replacedBy, note,
    light, dark, lightRef, darkRef, css, utility, json,
    components: specs.filter(spec => spec.roles.has(name)),
    comparisons: pairs.filter(pair => pair.ink === name || pair.surface === name),
  };
});

export const references = source.map(entry => ({
  ...entry,
  aliases: source.filter(other => !other.deprecated &&
    (other.lightRef === entry.name || other.darkRef === entry.name)).map(other => other.name),
}));
