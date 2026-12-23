import { parse as parseYaml } from 'yaml';
import contract from '../../../../dist/contract.json';
import themes from '../../../../dist/themes.json';
import accentsYaml from '../../../../tokens/accents.yaml?raw';

export type Mode = 'light' | 'dark';

export interface AccentPalette {
  id: string;
  label: string;
  note: string;
  isDefault: boolean;
  pairedWith?: string;
  modes: Record<Mode, Record<string, string>>;
}

export interface ContrastRuleGroup {
  id: 'core' | 'shell' | 'desktop';
  label: string;
  pairs: Array<{
    ink: string;
    surface: string;
    min: number;
  }>;
}

export interface SecondaryPairing {
  accent: string;
  companion: string;
  summary: string;
  swatches: Array<{ name: string; hex: string }>;
}

export interface TypeTokenItem {
  name: string;
  css: string;
  value: string;
  numeric?: number;
  note?: string;
}

export interface SpaceTokenItem {
  name: string;
  css: string;
  value: string;
  px: number;
}

export interface RadiusTokenItem {
  name: string;
  css: string;
  light: string;
  dark: string;
  themed: boolean;
}

export interface MotionDurationItem {
  name: string;
  css: string;
  value: string;
  ms: number;
}

export interface MotionEasingItem {
  name: string;
  css: string;
  tuple: [number, number, number, number];
  cssValue: string;
  note: string;
}

const ACCENT_META: Record<string, { label: string; note: string; pairedWith?: string }> = {
  orange: { label: 'Orange', note: 'Default Primer accent on neutral paper' },
  violet: { label: 'Violet', note: 'Editorial emphasis with deep light-mode ink' },
  green: { label: 'Green', note: 'Grounded operational tone' },
  amber: { label: 'Amber', note: 'Warm archival contrast' },
  blue: { label: 'Blue', note: 'Cool slate-teal utility' },
  brown: { label: 'Brown', note: 'Ink and paper warmth' },
  pitch: { label: 'Pitch', note: 'Home signature accent', pairedWith: 'palette.brass' },
  sage: { label: 'Sage', note: 'Calm reading accent', pairedWith: 'palette.terracotta' },
};

const CORE_ROLES = [
  'color.background.subdued',
  'color.background.base',
  'color.background.strong',
  'color.shell.canvas',
  'color.shell.panel',
  'color.shell.raised',
  'color.text.base',
  'color.text.subdued',
  'color.text.subtle',
  'color.border.base',
  'color.border.subdued',
  'color.accent.vivid',
  'color.accent.base',
  'color.accent.strong',
  'color.accent.fill',
  'color.accent.fill-hover',
  'color.accent.on-fill',
  'color.focus',
  'color.success.base',
  'color.warning.base',
  'color.critical.base',
  'color.critical.fill',
  'color.critical.on-fill',
  'color.info.base',
  'color.chart.series-1',
  'color.chart.series-2',
  'color.chart.series-3',
  'desktop.canvas',
  'desktop.sidebar',
  'desktop.surface',
  'desktop.inset',
  'desktop.text',
  'desktop.muted',
  'desktop.subtle',
  'desktop.border',
  'desktop.selection',
  'desktop.selection-text',
  'desktop.layout.open-canvas.canvas',
  'desktop.layout.open-canvas.sidebar',
  'desktop.layout.open-canvas.toolbar',
  'desktop.layout.open-canvas.surface',
  'desktop.layout.open-canvas.inset',
  'desktop.layout.open-canvas.text',
  'desktop.layout.open-canvas.muted',
  'desktop.layout.open-canvas.subtle',
  'desktop.layout.open-canvas.border',
  'desktop.layout.open-canvas.selection',
  'desktop.layout.open-canvas.selection-text',
];

function linearChannel(channel: number): number {
  const s = channel / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

export function wcagRatio(hexA: string, hexB: string): number {
  const parseLum = (hex: string) => {
    const clean = hex.trim().replace('#', '');
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return 0;
    const r = linearChannel(parseInt(clean.slice(0, 2), 16));
    const g = linearChannel(parseInt(clean.slice(2, 4), 16));
    const b = linearChannel(parseInt(clean.slice(4, 6), 16));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const a = parseLum(hexA);
  const b = parseLum(hexB);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export function tokenPageHref(base: string, name: string): string {
  return `${base}foundations/tokens/?token=${encodeURIComponent(name)}`;
}

export function buildAccentData() {
  const rawAccents = parseYaml(accentsYaml) as Record<
    string,
    Record<Mode, Record<string, string>>
  >;
  const darkMap = themes.dark as Record<string, unknown>;
  const lightMap = themes.light as Record<string, unknown>;

  const baseModes: Record<Mode, Record<string, string>> = { dark: {}, light: {} };
  for (const role of CORE_ROLES) {
    baseModes.dark[role] = String(darkMap[role] ?? '');
    baseModes.light[role] = String(lightMap[role] ?? '');
  }

  const accents: AccentPalette[] = contract.accents.map(id => {
    const isDefault = id === contract.defaultAccent;
    const overrides = rawAccents[id];
    const resolveMode = (mode: Mode) => {
      const map = mode === 'dark' ? darkMap : lightMap;
      const merged: Record<string, string> = { ...baseModes[mode] };
      if (!isDefault && overrides?.[mode]) {
        for (const [role, ref] of Object.entries(overrides[mode])) {
          merged[role] = String(map[ref] ?? ref);
        }
      }
      return merged;
    };
    const meta = ACCENT_META[id] ?? { label: id[0].toUpperCase() + id.slice(1), note: '' };
    return {
      id,
      label: meta.label,
      note: meta.note,
      isDefault,
      pairedWith: meta.pairedWith,
      modes: {
        light: resolveMode('light'),
        dark: resolveMode('dark'),
      },
    };
  });

  const corePairs: ContrastRuleGroup['pairs'] = [];
  const shellPairs: ContrastRuleGroup['pairs'] = [];
  const desktopPairs: ContrastRuleGroup['pairs'] = [];

  for (const rule of contract.guarantees.contrast) {
    for (const ink of rule.foreground) {
      for (const surface of rule.background) {
        const entry = { ink, surface, min: rule.min };
        if (surface.startsWith('desktop.')) {
          desktopPairs.push(entry);
        } else if (surface.startsWith('color.shell.')) {
          shellPairs.push(entry);
        } else {
          corePairs.push(entry);
        }
      }
    }
  }

  const ruleGroups: ContrastRuleGroup[] = [
    { id: 'core', label: 'Core UI', pairs: corePairs },
    { id: 'shell', label: 'Shell', pairs: shellPairs },
    { id: 'desktop', label: 'Desktop', pairs: desktopPairs },
  ];

  const rampSwatches = (prefix: string) =>
    contract.tokens
      .filter(token => token.name.startsWith(prefix + '.'))
      .map(token => ({ name: token.name, hex: String(darkMap[token.name]) }));

  const secondaryPairings: SecondaryPairing[] = [
    {
      accent: 'pitch',
      companion: 'palette.brass',
      summary: 'Home signature pairing for brand landmarks and highlights.',
      swatches: [...rampSwatches('palette.pitch'), ...rampSwatches('palette.brass')],
    },
    {
      accent: 'sage',
      companion: 'palette.terracotta',
      summary: 'Calm daily reading pairing for long-form views.',
      swatches: [...rampSwatches('palette.sage'), ...rampSwatches('palette.terracotta')],
    },
  ];

  const sandRamp = rampSwatches('palette.sand');

  return {
    defaultAccent: contract.defaultAccent,
    accents,
    ruleGroups,
    secondaryPairings,
    sandRamp,
  };
}

export function buildTypeData() {
  const map = themes.dark as Record<string, unknown>;
  const byName = new Map(contract.tokens.map(token => [token.name, token]));

  const pick = (name: string): TypeTokenItem => {
    const token = byName.get(name);
    const val = String(map[name] ?? '');
    const numeric = parseFloat(val);
    return {
      name,
      css: token?.css ?? `--primer-${name.replaceAll('.', '-')}`,
      value: val,
      numeric: Number.isFinite(numeric) ? numeric : undefined,
      note: token?.use,
    };
  };

  return {
    families: [
      { id: 'geist', label: 'Geist', css: 'var(--primer-font-body)', value: String(map['font.body']) },
      { id: 'system', label: 'system-ui', css: 'ui-sans-serif, system-ui, sans-serif', value: 'ui-sans-serif, system-ui, sans-serif' },
      { id: 'mono', label: 'Mono', css: 'var(--primer-font-mono)', value: String(map['font.mono']) },
    ],
    sizes: [
      'font.size.large-300',
      'font.size.large-200',
      'font.size.large-100',
      'font.reading-size',
      'font.size.base',
      'font.size.small-100',
    ].map(pick),
    weights: [
      'font.weight.regular',
      'font.weight.medium',
      'font.weight.bold',
      'font.page-weight',
      'font.weight.display',
    ].map(pick),
    lineHeights: [
      'font.lineHeight.display',
      'font.lineHeight.heading',
      'font.lineHeight.small',
      'font.lineHeight.body',
    ].map(pick),
    letterSpacings: [
      'font.letterSpacing.display',
      'font.letterSpacing.heading',
      'font.letterSpacing.title',
    ].map(pick),
  };
}

export function buildSpaceMotionData() {
  const lightMap = themes.light as Record<string, unknown>;
  const darkMap = themes.dark as Record<string, unknown>;
  const byName = new Map(contract.tokens.map(token => [token.name, token]));

  const space: SpaceTokenItem[] = [
    'space.none',
    'space.small-300',
    'space.small-200',
    'space.small-100',
    'space.base',
    'space.large-100',
    'space.large-200',
    'space.large-300',
    'space.large-400',
  ].map(name => {
    const token = byName.get(name)!;
    const value = String(darkMap[name]);
    return { name, css: token.css!, value, px: parseFloat(value) };
  });

  const terminalSpace = [
    'terminal.space.small-100',
    'terminal.space.base',
    'terminal.space.large-100',
  ].map(name => ({
    name,
    cells: Number(darkMap[name]),
  }));

  const terminalWidths = [
    'terminal.width.compact',
    'terminal.width.normal',
  ].map(name => ({
    name,
    cells: Number(darkMap[name]),
  }));

  const radii: RadiusTokenItem[] = [
    'radius.small-100',
    'radius.base',
    'radius.large-100',
    'radius.full',
    'shell-radius.control',
    'shell-radius.panel',
  ].map(name => {
    const token = byName.get(name)!;
    const light = String(lightMap[name]);
    const dark = String(darkMap[name]);
    return { name, css: token.css!, light, dark, themed: light !== dark };
  });

  const focusRing = {
    width: String(darkMap['focus-ring.width']),
    offset: String(darkMap['focus-ring.offset']),
  };

  const opacities = ['opacity.disabled', 'opacity.subtle-layer', 'opacity.overlay'].map(name => {
    const token = byName.get(name)!;
    const light = Number(lightMap[name]);
    const dark = Number(darkMap[name]);
    return { name, css: token.css!, light, dark, themed: light !== dark };
  });

  const durations: MotionDurationItem[] = [
    'motion.duration.small-100',
    'motion.duration.base',
    'motion.duration.slow',
    'motion.duration.spring',
  ].map(name => {
    const token = byName.get(name)!;
    const value = String(darkMap[name]);
    return { name, css: token.css!, value, ms: parseFloat(value) };
  });

  const easings: MotionEasingItem[] = [
    {
      name: 'motion.easing.base',
      css: byName.get('motion.easing.base')!.css!,
      tuple: darkMap['motion.easing.base'] as [number, number, number, number],
      cssValue: `cubic-bezier(${(darkMap['motion.easing.base'] as number[]).join(', ')})`,
      note: 'Restrained ease for routine state changes and drawers.',
    },
    {
      name: 'motion.easing.spring',
      css: byName.get('motion.easing.spring')!.css!,
      tuple: darkMap['motion.easing.spring'] as [number, number, number, number],
      cssValue: `cubic-bezier(${(darkMap['motion.easing.spring'] as number[]).join(', ')})`,
      note: 'Slight overshoot reserved for tactile icon or micro-feedback moments.',
    },
  ];

  return { space, terminalSpace, terminalWidths, radii, focusRing, opacities, durations, easings };
}
