import { useMemo, useState } from 'react';
import { ALL_NAV_ITEMS } from '../../lib/nav';
import { ArrowRightIcon, SearchIcon } from './icons';
import './learn-pages.css';

export function NotFoundFilter({ base }: { base: string }) {
  const [query, setQuery] = useState('');

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALL_NAV_ITEMS;
    const terms = q.split(/\s+/);
    return ALL_NAV_ITEMS.filter(item => {
      const haystack = [item.label, item.summary, item.section, ...(item.keywords ?? [])]
        .join(' ')
        .toLowerCase();
      return terms.every(term => haystack.includes(term));
    });
  }, [query]);

  return (
    <div className="primer-group" style={{ gap: 'var(--primer-space-base)' }}>
      <form
        className="nf-search-row"
        onSubmit={event => {
          event.preventDefault();
          if (matches[0]) window.location.assign(base + matches[0].href);
        }}
      >
        <label htmlFor="nf-query" className="primer-field" style={{ flex: 1 }}>
          <span className="lp-muted" style={{ fontSize: 'var(--primer-font-size-small-100)' }}>
            Filter all routes
          </span>
          <input
            id="nf-query"
            type="search"
            className="primer-input"
            placeholder="Try dialog, tokens, patterns, registry..."
            value={query}
            onChange={event => setQuery(event.target.value)}
            autoComplete="off"
          />
        </label>
        <button
          type="submit"
          className="primer-button"
          style={{ alignSelf: 'flex-end' }}
          disabled={matches.length === 0}
        >
          <SearchIcon size={15} />
          <span>Jump</span>
        </button>
      </form>

      <p className="pat-output lp-tabular" role="status" aria-live="polite">
        {matches.length} {matches.length === 1 ? 'route' : 'routes'} shown
        {query.trim() ? ` for “${query.trim()}”` : ''}.
      </p>

      {matches.length === 0 ? (
        <div className="pat-subpanel">
          <span>No matching pages. Try a component name or foundation topic.</span>
          <button type="button" className="primer-button primer-button-outline primer-button-small" onClick={() => setQuery('')}>
            Clear filter
          </button>
        </div>
      ) : (
        <ul className="nf-list" aria-label="Available documentation routes">
          {matches.map(item => (
            <li key={item.href}>
              <a href={base + item.href}>
                <span className="nf-route-copy">
                  <span className="nf-route-title">{item.label}</span>
                  <span className="nf-route-summary">{item.summary}</span>
                </span>
                <span className="nf-route-section">{item.section}</span>
                <ArrowRightIcon size={15} />
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
