import { useEffect, useMemo, useRef, useState } from 'react';
import { CopyValueButton } from './CopyValueButton';
import { tokenPageHref } from './foundations-data';

export interface TokenComparison {
  ink: string;
  surface: string;
  min: number;
  modes: Array<{
    mode: 'light' | 'dark';
    color: string;
    background: string;
    ratio: string;
  }>;
}

export interface TokenReferenceItem {
  name: string;
  category: string;
  type: string;
  group: 'semantic' | 'primitive' | 'deprecated';
  deprecated?: string;
  replacement?: string;
  note?: string;
  light: string | number | number[];
  dark: string | number | number[];
  lightRef?: string;
  darkRef?: string;
  css?: string;
  utility?: string;
  json: string;
  components: Array<{ label: string; href: string }>;
  comparisons: TokenComparison[];
  aliases: string[];
}

interface TokenReferenceViewProps {
  base: string;
  tokens: TokenReferenceItem[];
}

type Scope = 'current' | 'semantic' | 'primitive' | 'deprecated';

const FONT_PREVIEW_PROP: Record<string, keyof React.CSSProperties> = {
  fontFamily: 'fontFamily',
  fontSize: 'fontSize',
  fontWeight: 'fontWeight',
  letterSpacing: 'letterSpacing',
  lineHeight: 'lineHeight',
};

function formatVal(value: string | number | number[]): string {
  return Array.isArray(value) ? value.join(', ') : String(value);
}

export function TokenReferenceView({ base, tokens }: TokenReferenceViewProps) {
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<Scope>('current');
  const [category, setCategory] = useState('');
  const [exactToken, setExactToken] = useState<string | null>(null);
  const [openSet, setOpenSet] = useState<Set<string>>(() => new Set());
  const [pairChoice, setPairChoice] = useState<Record<string, number>>({});
  const [status, setStatus] = useState('');
  const [initialized, setInitialized] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const rowRefs = useRef<Map<string, HTMLDetailsElement>>(new Map());

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const linked = params.get('token');
    if (linked) {
      const match = tokens.find(item => item.name === linked);
      if (match) {
        if (match.deprecated) setScope('deprecated');
        setQuery(match.name);
        setExactToken(match.name);
        setOpenSet(new Set([match.name]));
      } else {
        setQuery(linked);
      }
    }
    setInitialized(true);
  }, [tokens]);

  useEffect(() => {
    if (!initialized || !exactToken) return;
    const node = rowRefs.current.get(exactToken);
    if (node) {
      node.scrollIntoView({ block: 'center', behavior: 'auto' });
    }
  }, [initialized, exactToken]);

  const categoriesForScope = useMemo(() => {
    const set = new Set<string>();
    for (const token of tokens) {
      const inScope = scope === 'current' ? !token.deprecated : token.group === scope;
      if (inScope) set.add(token.category);
    }
    return [...set].sort();
  }, [tokens, scope]);

  const effectiveCategory = categoriesForScope.includes(category) ? category : '';

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = tokens.filter(token => {
      const inScope = scope === 'current' ? !token.deprecated : token.group === scope;
      if (!inScope) return false;
      if (effectiveCategory && token.category !== effectiveCategory) return false;
      if (exactToken) return token.name === exactToken;
      if (!q) return true;
      const haystack = [
        token.name,
        token.css ?? '',
        token.utility ?? '',
        token.note ?? '',
        formatVal(token.light),
        formatVal(token.dark),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
    if (effectiveCategory || q || exactToken) return matches;
    // Lead with color tokens so Light/Dark columns showcase live swatches above the fold.
    return [...matches].sort((a, b) => Number(b.type === 'color') - Number(a.type === 'color'));
  }, [tokens, scope, effectiveCategory, query, exactToken]);

  function clearUrlToken() {
    setExactToken(null);
    const url = new URL(window.location.href);
    if (url.searchParams.has('token')) {
      url.searchParams.delete('token');
      window.history.replaceState(window.history.state, '', url);
    }
  }

  function clearFilters() {
    setQuery('');
    setScope('current');
    setCategory('');
    clearUrlToken();
    searchRef.current?.focus();
  }

  function toggleRow(name: string, open: boolean) {
    setOpenSet(prev => {
      const next = new Set(prev);
      if (open) next.add(name);
      else next.delete(name);
      return next;
    });
  }

  const hasActiveFilters = Boolean(query.trim() || effectiveCategory || scope !== 'current');

  return (
    <div className="fnd-tok">
      <div className="fnd-tok-filters">
        <div className="primer-field">
          <label htmlFor="tok-search">Find a token</label>
          <input
            ref={searchRef}
            id="tok-search"
            type="search"
            className="primer-input"
            placeholder="Name, value, CSS variable, or Tailwind class"
            value={query}
            onChange={event => {
              setQuery(event.target.value);
              clearUrlToken();
            }}
          />
        </div>

        <div className="primer-field">
          <label htmlFor="tok-scope">Show</label>
          <select
            id="tok-scope"
            className="primer-input primer-select"
            value={scope}
            onChange={event => {
              setScope(event.target.value as Scope);
              clearUrlToken();
            }}
          >
            <option value="current">Current</option>
            <option value="semantic">Semantic</option>
            <option value="primitive">Primitive</option>
            <option value="deprecated">Deprecated</option>
          </select>
        </div>

        <div className="primer-field">
          <label htmlFor="tok-category">Category</label>
          <select
            id="tok-category"
            className="primer-input primer-select"
            value={effectiveCategory}
            onChange={event => {
              setCategory(event.target.value);
              clearUrlToken();
            }}
          >
            <option value="">All ({categoriesForScope.length})</option>
            {categoriesForScope.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="fnd-tok-bar">
        <span role="status" aria-live="polite">
          {filtered.length} {filtered.length === 1 ? 'token' : 'tokens'}
          {status ? ` · ${status}` : ''}
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            className="primer-button primer-button-ghost primer-button-small"
            onClick={clearFilters}
          >
            Clear filters
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="reg-empty">
          <p>No tokens match your filters.</p>
          <button
            type="button"
            className="primer-button primer-button-outline primer-button-small"
            onClick={clearFilters}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div>
          <div className="fnd-tok-cols" aria-hidden="true">
            <span>Token</span>
            <span>Light</span>
            <span>Dark</span>
            <span />
          </div>

          {filtered.map(token => {
            const isOpen = openSet.has(token.name);
            const selectedPairIdx = pairChoice[token.name] ?? 0;
            const activePair = token.comparisons[selectedPairIdx] ?? token.comparisons[0];
            const fontProp = FONT_PREVIEW_PROP[token.type];

            return (
              <details
                key={token.name}
                ref={el => {
                  if (el) rowRefs.current.set(token.name, el);
                  else rowRefs.current.delete(token.name);
                }}
                className="fnd-tok-row"
                open={isOpen}
                onToggle={event => toggleRow(token.name, (event.currentTarget as HTMLDetailsElement).open)}
              >
                <summary className="fnd-tok-summary">
                  <span className="fnd-tok-name">
                    <code>{token.name}</code>
                    {token.deprecated && (
                      <span className="fnd-tok-tag">
                        {token.category === 'palette' ? 'Internal palette' : 'Deprecated'}
                      </span>
                    )}
                  </span>
                  {token.type !== 'color' && formatVal(token.light) === formatVal(token.dark) ? (
                    <span className="fnd-tok-mode is-shared">
                      <span className="fnd-tok-mode-label">Value</span>
                      <code>{formatVal(token.light)}</code>
                      <span className="fnd-tok-both-note">Both modes</span>
                    </span>
                  ) : (
                    (['light', 'dark'] as const).map(mode => (
                      <span key={mode} className="fnd-tok-mode">
                        <span className="fnd-tok-mode-label">{mode === 'light' ? 'Light' : 'Dark'}</span>
                        {token.type === 'color' && (
                          <span
                            className="fnd-tok-swatch"
                            style={{ background: String(token[mode]) }}
                            aria-hidden="true"
                          />
                        )}
                        <code>{formatVal(token[mode])}</code>
                      </span>
                    ))
                  )}
                  <svg className="fnd-tok-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </summary>

                {isOpen && (
                <div className="fnd-tok-detail">
                  {token.note && <p>{token.note}</p>}

                  {token.deprecated && (
                    <p>
                      {token.replacement ? (
                        <>
                          Migrate to{' '}
                          <a href={tokenPageHref(base, token.replacement)}>{token.replacement}</a>.
                        </>
                      ) : (
                        <>
                          Palette values become internal in 1.0. Use a{' '}
                          <a href={`${base}foundations/color/`}>semantic color role</a>.
                        </>
                      )}
                    </p>
                  )}

                  {token.css && fontProp && (
                    <div
                      className="fnd-tok-specimen"
                      style={{ [fontProp]: `var(${token.css})` } as React.CSSProperties}
                    >
                      Travel expenses · April 2026
                    </div>
                  )}

                  {token.css && (token.type === 'space' || token.type === 'radius') && (
                    <div className="fnd-tok-specimen" style={{ display: 'flex', alignItems: 'center', gap: 'var(--primer-space-base)' }}>
                      {token.type === 'space' ? (
                        <span
                          style={{
                            display: 'block',
                            height: '16px',
                            width: `var(${token.css})`,
                            background: 'var(--primer-color-accent-fill)',
                            borderRadius: '2px',
                          }}
                        />
                      ) : (
                        <span
                          style={{
                            display: 'block',
                            width: '56px',
                            height: '40px',
                            borderRadius: `var(${token.css})`,
                            background: 'var(--primer-color-background-strong)',
                            border: '2px solid var(--primer-color-border-base)',
                          }}
                        />
                      )}
                      <code>{formatVal(token.light)} / {formatVal(token.dark)}</code>
                    </div>
                  )}

                  <div className="fnd-tok-actions">
                    {token.css && (
                      <CopyValueButton
                        text={`var(${token.css})`}
                        label="Copy CSS var"
                        ariaLabel={`Copy CSS variable for ${token.name}`}
                        onCopied={setStatus}
                      />
                    )}
                    <CopyValueButton
                      text={token.json}
                      label="Copy JSON"
                      ariaLabel={`Copy JSON for ${token.name}`}
                      onCopied={setStatus}
                    />
                    {token.utility && (
                      <CopyValueButton
                        text={token.utility}
                        label={`Copy ${token.utility}`}
                        ariaLabel={`Copy Tailwind utility for ${token.name}`}
                        onCopied={setStatus}
                      />
                    )}
                    <a href={tokenPageHref(base, token.name)}>Link to token</a>
                  </div>

                  {token.lightRef && token.lightRef !== token.replacement && (
                    <p className="fnd-hint">
                      {token.lightRef === token.darkRef ? 'Source' : 'Light source'}:{' '}
                      <a href={tokenPageHref(base, token.lightRef)}>{token.lightRef}</a>
                    </p>
                  )}
                  {token.darkRef && token.darkRef !== token.lightRef && token.darkRef !== token.replacement && (
                    <p className="fnd-hint">
                      Dark source:{' '}
                      <a href={tokenPageHref(base, token.darkRef)}>{token.darkRef}</a>
                    </p>
                  )}

                  {token.aliases.length > 0 && (
                    <div className="fnd-tok-links">
                      <strong>Referenced by</strong>
                      {token.aliases.map(alias => (
                        <a key={alias} href={tokenPageHref(base, alias)}>{alias}</a>
                      ))}
                    </div>
                  )}

                  {token.components.length > 0 && (
                    <div className="fnd-tok-links">
                      <strong>Components</strong>
                      {token.components.map(comp => (
                        <a key={comp.href} href={comp.href}>{comp.label}</a>
                      ))}
                    </div>
                  )}

                  {activePair && (
                    <div className="fnd-tok-specimen" style={{ display: 'grid', gap: 'var(--primer-space-small-200)' }}>
                      <div className="fnd-tok-pair-row">
                        <span className="fnd-hint">
                          Contrast {activePair.ink === token.name ? 'on' : 'with'}{' '}
                          <a href={tokenPageHref(base, activePair.ink === token.name ? activePair.surface : activePair.ink)}>
                            {activePair.ink === token.name ? activePair.surface : activePair.ink}
                          </a>
                        </span>
                        {token.comparisons.length > 1 && (
                          <select
                            className="primer-input primer-select"
                            style={{ width: 'auto', minWidth: '200px' }}
                            aria-label={`Select contrast partner for ${token.name}`}
                            value={selectedPairIdx}
                            onChange={event =>
                              setPairChoice(prev => ({ ...prev, [token.name]: Number(event.target.value) }))
                            }
                          >
                            {token.comparisons.map((pair, idx) => (
                              <option key={`${pair.ink}:${pair.surface}`} value={idx}>
                                {pair.ink === token.name ? pair.surface : pair.ink}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                      <div className="fnd-tok-pair-row">
                        {activePair.modes.map(m => (
                          <span key={m.mode} className="fnd-tok-pair-badge">
                            <i style={{ background: m.background, color: m.color }} aria-hidden="true">
                              {activePair.min >= 4.5 ? 'Aa' : 'UI'}
                            </i>
                            <span>
                              {m.mode === 'light' ? 'Light' : 'Dark'} {m.ratio}:1
                            </span>
                          </span>
                        ))}
                        <span className="fnd-hint">
                          Minimum {activePair.min}:1 ({activePair.min >= 4.5 ? 'text' : 'non-text'})
                        </span>
                      </div>
                    </div>
                  )}
                </div>
                )}
              </details>
            );
          })}
        </div>
      )}
    </div>
  );
}
