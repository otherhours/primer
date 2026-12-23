import { useEffect, useMemo, useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import * as Popover from '@radix-ui/react-popover';
import {
  ACCENT_OPTIONS,
  applyAccent,
  applyTheme,
  readAccent,
  readTheme,
  type AccentId,
  type ThemeMode,
} from '../../lib/theme';

interface SearchEntry {
  id: string;
  kind: 'page' | 'token' | 'registry';
  title: string;
  summary: string;
  href: string;
  keywords: string;
}

interface Props {
  base: string;
}

const THEME_CYCLE: ThemeMode[] = ['system', 'light', 'dark'];
const THEME_LABELS: Record<ThemeMode, string> = {
  system: 'Theme: System',
  light: 'Theme: Light',
  dark: 'Theme: Dark',
};

function ThemeIcon({ mode }: { mode: ThemeMode }) {
  if (mode === 'light') {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
      </svg>
    );
  }
  if (mode === 'dark') {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
      </svg>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="4" width="20" height="14" rx="2" />
      <path d="M8 21h8M12 18v3" />
    </svg>
  );
}

export function HeaderControls({ base }: Props) {
  const [theme, setTheme] = useState<ThemeMode>('system');
  const [accent, setAccent] = useState<AccentId>('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [entries, setEntries] = useState<SearchEntry[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTheme(readTheme());
    setAccent(readAccent());
    const onTheme = (event: Event) => setTheme((event as CustomEvent<{ theme: ThemeMode }>).detail.theme);
    const onAccent = (event: Event) => setAccent((event as CustomEvent<{ accent: AccentId }>).detail.accent);
    window.addEventListener('primer:themechange', onTheme);
    window.addEventListener('primer:accentchange', onAccent);
    return () => {
      window.removeEventListener('primer:themechange', onTheme);
      window.removeEventListener('primer:accentchange', onAccent);
    };
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen(prev => !prev);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!searchOpen || entries.length > 0 || loading) return;
    setLoading(true);
    setLoadError(null);
    fetch(`${base}search-index.json`)
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<SearchEntry[]>;
      })
      .then(data => setEntries(data))
      .catch(() => setLoadError('Search index failed to load.'))
      .finally(() => setLoading(false));
  }, [searchOpen, base, entries.length, loading]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries.filter(entry => entry.kind === 'page').slice(0, 14);
    const parts = q.split(/\s+/);
    return entries
      .filter(entry => parts.every(part => entry.keywords.includes(part) || entry.title.toLowerCase().includes(part)))
      .slice(0, 24);
  }, [entries, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, searchOpen]);

  function cycleTheme() {
    const next = THEME_CYCLE[(THEME_CYCLE.indexOf(theme) + 1) % THEME_CYCLE.length];
    setTheme(next);
    applyTheme(next);
  }

  function pickAccent(next: AccentId) {
    setAccent(next);
    applyAccent(next);
  }

  function handleSearchKey(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex(index => (matches.length ? (index + 1) % matches.length : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex(index => (matches.length ? (index - 1 + matches.length) % matches.length : 0));
    } else if (event.key === 'Enter' && matches[activeIndex]) {
      event.preventDefault();
      window.location.assign(matches[activeIndex].href);
      setSearchOpen(false);
    }
  }

  return (
    <div className="header-tools">
      <Dialog.Root open={searchOpen} onOpenChange={setSearchOpen}>
        <Dialog.Trigger asChild>
          <button type="button" className="search-trigger">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <span className="search-trigger-label">Search</span>
            <kbd aria-hidden="true">⌘K</kbd>
          </button>
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="primer-scrim site-search-scrim" />
          <Dialog.Content
            className="primer-dialog site-search-dialog"
            aria-describedby="site-search-desc"
            onOpenAutoFocus={event => {
              event.preventDefault();
              inputRef.current?.focus();
            }}
          >
            <div className="site-search-head">
              <Dialog.Title>Search Primer</Dialog.Title>
              <Dialog.Close asChild>
                <button type="button" className="primer-button primer-button-ghost primer-button-small" aria-label="Close search">
                  Esc
                </button>
              </Dialog.Close>
            </div>
            <Dialog.Description id="site-search-desc" className="primer-muted" style={{ fontSize: 'var(--primer-font-size-small-100)', margin: 0 }}>
              Jump to a lesson, component, semantic token, or registry item.
            </Dialog.Description>
            <div className="primer-command-search">
              <input
                ref={inputRef}
                type="search"
                className="primer-input"
                placeholder="Try dialog, aria-disabled, color.accent.fill..."
                value={query}
                onChange={event => setQuery(event.target.value)}
                onKeyDown={handleSearchKey}
                aria-label="Search query"
                aria-controls="site-search-listbox"
                aria-activedescendant={matches[activeIndex] ? `search-opt-${activeIndex}` : undefined}
              />
              {loading && <p className="primer-muted" role="status" style={{ fontSize: 'var(--primer-font-size-small-100)' }}>Loading index…</p>}
              {loadError && <p className="primer-critical" role="alert" style={{ fontSize: 'var(--primer-font-size-small-100)' }}>{loadError}</p>}
              {!loading && !loadError && matches.length === 0 && (
                <p className="primer-muted" role="status" style={{ fontSize: 'var(--primer-font-size-small-100)' }}>
                  No matches for “{query}”. Try a component or token name.
                </p>
              )}
              {matches.length > 0 && (
                <ul id="site-search-listbox" role="listbox" aria-label="Search results" className="site-search-results">
                  {matches.map((entry, index) => (
                    <li key={entry.id} role="presentation">
                      <a
                        id={`search-opt-${index}`}
                        role="option"
                        aria-selected={index === activeIndex}
                        className="site-search-option"
                        href={entry.href}
                        onMouseEnter={() => setActiveIndex(index)}
                        onClick={() => setSearchOpen(false)}
                      >
                        <span className="site-search-option-title">{entry.title}</span>
                        <span className="site-search-option-meta">{entry.summary}</span>
                        <span className="site-search-kind">{entry.kind}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <Popover.Root>
        <Popover.Trigger asChild>
          <button
            type="button"
            className="icon-tool-btn"
            aria-label={`Accent color: ${ACCENT_OPTIONS.find(option => option.id === accent)?.label ?? 'Orange'}`}
            title="Switch accent"
          >
            <span className="accent-dot" aria-hidden="true" />
            <span className="header-tool-label">{ACCENT_OPTIONS.find(option => option.id === accent)?.label ?? 'Orange'}</span>
          </button>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content className="primer-popover accent-popover" align="end" sideOffset={8}>
            <p className="accent-popover-title">Accent</p>
            <div className="accent-grid" role="group" aria-label="Primer accents">
              {ACCENT_OPTIONS.map(option => (
                <button
                  key={option.id || 'orange'}
                  type="button"
                  className="accent-option"
                  aria-pressed={accent === option.id}
                  onClick={() => pickAccent(option.id)}
                  title={option.note}
                >
                  <span className="accent-swatch" style={{ background: option.swatch }} aria-hidden="true" />
                  <span>{option.label}</span>
                </button>
              ))}
            </div>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>

      <button
        type="button"
        className="icon-tool-btn"
        onClick={cycleTheme}
        aria-label={THEME_LABELS[theme]}
        title={`${THEME_LABELS[theme]} (click to cycle)`}
      >
        <ThemeIcon mode={theme} />
        <span className="header-tool-label">{theme === 'dark' ? 'Dark' : theme === 'light' ? 'Light' : 'System'}</span>
      </button>
    </div>
  );
}
