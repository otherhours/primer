import contract from '../../../dist/contract.json';

export type ThemeMode = 'system' | 'light' | 'dark';
export type AccentId = '' | 'violet' | 'green' | 'amber' | 'blue' | 'brown' | 'pitch' | 'sage';

export interface AccentOption {
  id: AccentId;
  name: string;
  label: string;
  swatch: string;
  note: string;
}

const ACCENT_META: Record<string, { label: string; swatch: string; note: string }> = {
  orange: { label: 'Orange', swatch: '#f97015', note: 'Default Newton accent' },
  violet: { label: 'Violet', swatch: '#7658f5', note: 'Expressive editorial focus' },
  green: { label: 'Green', swatch: '#1b5e3a', note: 'Grounded operational tone' },
  amber: { label: 'Amber', swatch: '#7a5610', note: 'Warm archival contrast' },
  blue: { label: 'Blue', swatch: '#1a5960', note: 'Cool slate-teal utility' },
  brown: { label: 'Brown', swatch: '#976e4d', note: 'Ink and paper warmth' },
  pitch: { label: 'Pitch', swatch: '#2b7a53', note: 'Home signature (pairs with brass)' },
  sage: { label: 'Sage', swatch: '#466841', note: 'Calm reading (pairs with terracotta)' },
};

// Sourced directly from dist/contract.json so accents never drift from tokens.
export const ACCENT_OPTIONS: AccentOption[] = contract.accents.map(name => {
  const meta = ACCENT_META[name] ?? { label: name[0].toUpperCase() + name.slice(1), swatch: '#f97015', note: '' };
  return {
    id: (name === contract.defaultAccent ? '' : name) as AccentId,
    name,
    label: meta.label,
    swatch: meta.swatch,
    note: meta.note,
  };
});

export const THEME_KEY = 'primer:theme';
export const ACCENT_KEY = 'primer:accent';

export function readTheme(): ThemeMode {
  try {
    const value = localStorage.getItem(THEME_KEY);
    if (value === 'light' || value === 'dark' || value === 'system') return value;
  } catch { /* ignore storage errors */ }
  return 'system';
}

export function applyTheme(mode: ThemeMode): void {
  document.documentElement.dataset.primerTheme = mode;
  try {
    localStorage.setItem(THEME_KEY, mode);
  } catch { /* ignore storage errors */ }
  window.dispatchEvent(new CustomEvent('primer:themechange', { detail: { theme: mode } }));
}

export function readAccent(): AccentId {
  try {
    const value = localStorage.getItem(ACCENT_KEY) ?? '';
    if (ACCENT_OPTIONS.some(option => option.id === value)) return value as AccentId;
  } catch { /* ignore storage errors */ }
  return '';
}

export function applyAccent(accent: AccentId): void {
  if (accent) document.documentElement.dataset.primerAccent = accent;
  else delete document.documentElement.dataset.primerAccent;
  try {
    localStorage.setItem(ACCENT_KEY, accent);
  } catch { /* ignore storage errors */ }
  window.dispatchEvent(new CustomEvent('primer:accentchange', { detail: { accent } }));
}

export function resolvedTheme(): 'light' | 'dark' {
  const mode = document.documentElement.dataset.primerTheme || 'system';
  if (mode === 'light' || mode === 'dark') return mode;
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}
