import contract from '../../../../dist/contract.json';
import webExamples from '../../../web-preview/index.html?raw';
import { installCommand } from '../../lib/install.js';

export type ComponentSlug =
  | 'button'
  | 'input'
  | 'select'
  | 'dialog'
  | 'popover'
  | 'dropdown-menu'
  | 'command-palette'
  | 'data-table'
  | 'badge'
  | 'workspace';

export type GalleryKind = 'react' | 'web' | 'native' | 'blocks' | 'spec';

export interface GalleryItemMeta {
  slug: ComponentSlug;
  group: 'Actions & forms' | 'Overlays' | 'Data & commands' | 'Application blocks';
  title: string;
  description: string;
  kinds: GalleryKind[];
}

export const WEB_COMPONENTS = new Set<string>(['dialog', 'popover', 'dropdown-menu']);
export const NATIVE_COMPONENTS = new Set<string>(['button', 'input', 'select']);
export const SPEC_ONLY_COMPONENTS = new Set<string>(['badge']);

const sources = import.meta.glob<string>(
  [
    '../../../../registry/ui/*.tsx',
    '../../../preview/examples/*.tsx',
    '../../../../registry/web/*.js',
  ],
  { eager: true, query: '?raw', import: 'default' },
);

const STATE_OPTIONS: Partial<Record<string, string[]>> = {
  button: ['enabled', 'disabled', 'loading'],
  input: ['editable', 'invalid', 'read-only', 'disabled'],
  select: ['enabled', 'disabled'],
  'data-table': ['populated', 'empty'],
};

function specIdFor(name: string): string {
  return name === 'dropdown-menu' ? 'menu' : name;
}

export function getSpec(name: string) {
  const id = specIdFor(name);
  const spec = contract.specs.find(entry => entry.name === id);
  if (!spec) throw new Error(`Missing contract spec for "${name}" (${id})`);
  return spec;
}

export function getTokensForSpec(name: string): { name: string; css?: string }[] {
  const spec = getSpec(name);
  const refs = new Set<string>();
  function collect(value: unknown) {
    if (typeof value === 'string') refs.add(value);
    else if (value && typeof value === 'object') Object.values(value).forEach(collect);
  }
  collect(spec.variants);
  if ('metrics' in spec) collect(spec.metrics);
  return contract.tokens
    .filter(token => refs.has(token.name))
    .map(token => ({ name: token.name, css: token.css ?? undefined }));
}

function buildWebExampleHtml(name: string, specName: string): string | undefined {
  const marker = `<section data-example="${name}">`;
  const chunk = webExamples.split(marker)[1]?.split('</section>')[0];
  if (!chunk) return undefined;
  const body = chunk
    .trimEnd()
    .replace(' data-local', '')
    .replace(/^      /gm, '')
    .replaceAll('../web/', './components/ui/primer-web/');
  return `<!doctype html>
<html lang="en" data-primer-theme="system">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${specName} example</title>
  <link rel="stylesheet" href="./components/ui/primer-web/foundation.css">
</head>
<body class="primer">${body}
</body>
</html>`;
}

export function getLabProps(name: Exclude<ComponentSlug, 'badge'>, base: string) {
  const spec = getSpec(name);
  const hasWeb = WEB_COMPONENTS.has(name);
  const reactSource = sources[`../../../../registry/ui/${name}.tsx`];
  const rawReactExample = sources[`../../../preview/examples/${name}.tsx`];
  const reactExample = rawReactExample?.replaceAll('../../../registry/ui/', '@/components/ui/primer/');
  const webSource = hasWeb ? sources[`../../../../registry/web/${name}.js`] : undefined;
  const webExample = hasWeb ? buildWebExampleHtml(name, spec.name) : undefined;
  const composition = 'composition' in spec ? spec.composition : undefined;

  return {
    mode: 'lab' as const,
    base,
    componentName: name,
    hasWeb,
    tall: name === 'workspace',
    installReact: installCommand(name, 'react', true),
    installWeb: hasWeb ? installCommand(name, 'web', true) : undefined,
    variants: name === 'button' ? Object.keys(spec.variants) : undefined,
    sizes: name === 'button' ? ['base', 'small', 'large'] : undefined,
    states: STATE_OPTIONS[name],
    usageReact: reactExample,
    sourceReact: reactSource,
    ...(hasWeb ? { usageWeb: webExample, sourceWeb: webSource } : {}),
    tokens: getTokensForSpec(name),
    keyboardNote: spec.keyboard,
    behaviorNote: composition && 'core-behavior' in composition ? composition['core-behavior'] : undefined,
    responsiveNote: composition && 'core-responsive' in composition ? composition['core-responsive'] : undefined,
  };
}

export const GALLERY_ITEMS: GalleryItemMeta[] = [
  {
    slug: 'button',
    group: 'Actions & forms',
    title: 'Button',
    description: 'Starts an action with clear hierarchy, focus-safe loading, and toggle state.',
    kinds: ['react', 'native'],
  },
  {
    slug: 'input',
    group: 'Actions & forms',
    title: 'Input',
    description: 'Labeled single-line text field with accessible validation and read-only support.',
    kinds: ['react', 'native'],
  },
  {
    slug: 'select',
    group: 'Actions & forms',
    title: 'Select',
    description: 'Native single-choice picker that keeps platform keyboard and touch menus.',
    kinds: ['react', 'native'],
  },
  {
    slug: 'dialog',
    group: 'Overlays',
    title: 'Dialog',
    description: 'Modal focus trap with Escape dismissal and automatic focus return.',
    kinds: ['react', 'web'],
  },
  {
    slug: 'popover',
    group: 'Overlays',
    title: 'Popover',
    description: 'Nonmodal anchored details with light dismiss and Escape return.',
    kinds: ['react', 'web'],
  },
  {
    slug: 'dropdown-menu',
    group: 'Overlays',
    title: 'Dropdown menu',
    description: 'Action menu with roving arrow navigation and disabled item skipping.',
    kinds: ['react', 'web'],
  },
  {
    slug: 'command-palette',
    group: 'Data & commands',
    title: 'Command palette',
    description: 'Search and run workspace actions with combobox and listbox semantics.',
    kinds: ['react'],
  },
  {
    slug: 'data-table',
    group: 'Data & commands',
    title: 'Data table',
    description: 'Sortable records with tabular numerals, container restacking, and empty recovery.',
    kinds: ['react'],
  },
  {
    slug: 'badge',
    group: 'Data & commands',
    title: 'Badge',
    description: 'Passive status label in neutral, accent, or critical tones. No registry install.',
    kinds: ['spec'],
  },
  {
    slug: 'workspace',
    group: 'Application blocks',
    title: 'Workspace',
    description: 'Atlas expense shell combining navigation, filters, overlays, and table sorting.',
    kinds: ['react', 'blocks'],
  },
];
