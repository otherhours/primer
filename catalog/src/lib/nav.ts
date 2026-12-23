export type SectionId = 'home' | 'learn' | 'foundations' | 'components' | 'registry';

export interface NavItem {
  label: string;
  href: string; // path relative to base, no leading slash, trailing slash for pages
  summary: string;
  section: Exclude<SectionId, 'home'>;
  group?: string;
  keywords?: string[];
}

export interface NavSection {
  id: Exclude<SectionId, 'home'>;
  label: string;
  href: string;
  items: NavItem[];
}

export const NAV_SECTIONS: NavSection[] = [
  {
    id: 'learn',
    label: 'Learn',
    href: 'learn/',
    items: [
      {
        label: 'Track overview',
        href: 'learn/',
        summary: 'Six hands-on lessons to learn Primer by poking live controls.',
        section: 'learn',
        keywords: ['overview', 'guide', 'start', 'lessons', 'progress'],
      },
      {
        label: 'Quick start',
        href: 'learn/quick-start/',
        summary: 'Pick Plain CSS, React, or Web Components and edit your first control live.',
        section: 'learn',
        keywords: ['install', 'setup', 'css', 'react', 'web components', 'shadcn'],
      },
      {
        label: 'Thinking in Primer',
        href: 'learn/thinking-in-primer/',
        summary: 'Trace how a component part resolves to a semantic role and primitive value.',
        section: 'learn',
        keywords: ['tokens', 'semantic', 'primitives', 'contract', 'architecture'],
      },
      {
        label: 'Surfaces & layout',
        href: 'learn/surfaces-and-layout/',
        summary: 'Switch live between workspace, inbox, reading, and desktop chrome layouts.',
        section: 'learn',
        keywords: ['workspace', 'inbox', 'reading', 'density', 'desktop', 'recipe'],
      },
      {
        label: 'Keyboard & focus',
        href: 'learn/keyboard-and-focus/',
        summary: 'Test Tab order, focus return, aria-disabled, and live regions directly.',
        section: 'learn',
        keywords: ['accessibility', 'a11y', 'aria', 'tab', 'escape', 'focus trap'],
      },
      {
        label: 'App patterns',
        href: 'learn/patterns/',
        summary: 'Poke eight real-world expense scenarios from permissions to stale edits.',
        section: 'learn',
        keywords: ['permissions', 'optimistic', 'concurrent', 'pagination', 'tenant', 'enterprise'],
      },
      {
        label: 'Owning your registry',
        href: 'learn/owning-your-registry/',
        summary: 'Walk through publishing, pinning, and upgrading shared components.',
        section: 'learn',
        keywords: ['registry', 'publish', 'release', 'dependencies', 'upgrade'],
      },
    ],
  },
  {
    id: 'foundations',
    label: 'Foundations',
    href: 'foundations/color/',
    items: [
      {
        label: 'Color & accents',
        href: 'foundations/color/',
        summary: 'Test contrast live across semantic roles, light/dark modes, and 8 accents.',
        section: 'foundations',
        keywords: ['palette', 'contrast', 'orange', 'sage', 'pitch', 'violet', 'theme'],
      },
      {
        label: 'Typography',
        href: 'foundations/type/',
        summary: 'Dial Geist size, weight, tracking, line-height, and measure on real copy.',
        section: 'foundations',
        keywords: ['geist', 'font', 'scale', 'measure', 'tabular', 'heading'],
      },
      {
        label: 'Space, radius & motion',
        href: 'foundations/space/',
        summary: 'Inspect spacing steps, corner radii, timing curves, and reduced motion.',
        section: 'foundations',
        keywords: ['spacing', 'radius', 'duration', 'easing', 'lottie', 'icon motion'],
      },
      {
        label: 'Token reference',
        href: 'foundations/tokens/',
        summary: 'Filter and inspect every generated Primer token across light and dark.',
        section: 'foundations',
        keywords: ['css variable', 'tailwind', 'deprecated', 'dtcg', 'lookup'],
      },
    ],
  },
  {
    id: 'components',
    label: 'Components',
    href: 'components/',
    items: [
      {
        label: 'All components',
        href: 'components/',
        summary: 'Live interactive gallery with stack filters and instant preview.',
        section: 'components',
        keywords: ['gallery', 'catalog', 'overview', 'controls'],
      },
      {
        label: 'Button',
        href: 'components/button/',
        summary: 'Actions, variants, loading focus preservation, and toggle state.',
        section: 'components',
        group: 'Actions & forms',
        keywords: ['action', 'submit', 'aria-disabled', 'aria-pressed', 'loading'],
      },
      {
        label: 'Input',
        href: 'components/input/',
        summary: 'Labeled text fields, validation timing, read-only, and disabled states.',
        section: 'components',
        group: 'Actions & forms',
        keywords: ['form', 'field', 'validation', 'error', 'text'],
      },
      {
        label: 'Select',
        href: 'components/select/',
        summary: 'Native single-choice picker preserving mobile and keyboard affordances.',
        section: 'components',
        group: 'Actions & forms',
        keywords: ['dropdown', 'combobox', 'native', 'form', 'picker'],
      },
      {
        label: 'Dialog',
        href: 'components/dialog/',
        summary: 'Modal focus trap, Escape dismissal, and trigger focus return.',
        section: 'components',
        group: 'Overlays',
        keywords: ['modal', 'overlay', 'focus trap', 'radix', 'web component'],
      },
      {
        label: 'Popover',
        href: 'components/popover/',
        summary: 'Nonmodal anchored details with light dismiss and Escape return.',
        section: 'components',
        group: 'Overlays',
        keywords: ['overlay', 'anchored', 'tooltip', 'radix', 'web component'],
      },
      {
        label: 'Dropdown menu',
        href: 'components/dropdown-menu/',
        summary: 'Action menu with roving arrow-key navigation and disabled items.',
        section: 'components',
        group: 'Overlays',
        keywords: ['menu', 'actions', 'arrow keys', 'radix', 'web component'],
      },
      {
        label: 'Command palette',
        href: 'components/command-palette/',
        summary: 'Keyboard-first quick search dialog using listbox semantics.',
        section: 'components',
        group: 'Data & commands',
        keywords: ['search', 'palette', 'cmd k', 'listbox', 'shortcut'],
      },
      {
        label: 'Data table',
        href: 'components/data-table/',
        summary: 'Sortable expense ledger with tabular numerals and empty state.',
        section: 'components',
        group: 'Data & commands',
        keywords: ['table', 'sort', 'grid', 'records', 'empty state'],
      },
      {
        label: 'Badge',
        href: 'components/badge/',
        summary: 'Passive status labels in neutral, accent, and critical tones.',
        section: 'components',
        group: 'Data & commands',
        keywords: ['status', 'tag', 'pill', 'tone', 'guidance'],
      },
      {
        label: 'Workspace',
        href: 'components/workspace/',
        summary: 'Atlas sample application composing navigation, filters, and editing.',
        section: 'components',
        group: 'Application blocks',
        keywords: ['block', 'app', 'atlas', 'sidebar', 'expenses'],
      },
    ],
  },
  {
    id: 'registry',
    label: 'Registry',
    href: 'registry/',
    items: [
      {
        label: 'Registry explorer',
        href: 'registry/',
        summary: 'Inspect @primer and @primer-web items, dependencies, and install commands.',
        section: 'registry',
        keywords: ['shadcn', 'json', 'manifest', 'install', 'cli'],
      },
    ],
  },
];

export const ALL_NAV_ITEMS: NavItem[] = NAV_SECTIONS.flatMap(section => section.items);

export function getSection(id: SectionId): NavSection | undefined {
  return NAV_SECTIONS.find(section => section.id === id);
}

export function normalizePath(pathname: string, base: string): string {
  const withoutBase = pathname.startsWith(base) ? pathname.slice(base.length) : pathname.replace(/^\//, '');
  const clean = withoutBase.replace(/^\/+/, '');
  if (!clean) return '';
  return clean.endsWith('/') ? clean : clean + '/';
}

export function getNeighbors(href: string): { prev?: NavItem; next?: NavItem } {
  const normalized = href.replace(/^\/+/, '');
  const item = ALL_NAV_ITEMS.find(entry => entry.href === normalized);
  if (!item) return {};
  const section = getSection(item.section);
  if (!section || section.items.length < 2) return {};
  const index = section.items.findIndex(entry => entry.href === normalized);
  return {
    prev: index > 0 ? section.items[index - 1] : undefined,
    next: index >= 0 && index < section.items.length - 1 ? section.items[index + 1] : undefined,
  };
}
