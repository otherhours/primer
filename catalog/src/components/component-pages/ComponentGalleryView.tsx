import { createElement, useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '../../../../registry/ui/button';
import { CommandPalette } from '../../../../registry/ui/command-palette';
import { componentTerms, normalize, registryQuery } from '../../lib/component-search';
import type { GalleryItemMeta, GalleryKind } from './spec-data';
import './component-pages.css';

type FilterId = 'all' | GalleryKind;

const FILTER_LABELS: Record<FilterId, string> = {
  all: 'All',
  react: 'React',
  web: 'Web Components',
  native: 'Native HTML',
  blocks: 'Blocks',
  spec: 'Spec only',
};

const KIND_LABELS: Record<GalleryKind, string> = {
  react: 'React',
  web: 'Web Component',
  native: 'Native HTML',
  blocks: 'Block',
  spec: 'Spec only',
};

const GROUPS: GalleryItemMeta['group'][] = [
  'Actions & forms',
  'Overlays',
  'Data & commands',
  'Application blocks',
];

interface Props {
  base: string;
  items: GalleryItemMeta[];
}

function SearchIcon() {
  return (
    <svg className="cmp-gallery-search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      className={filled ? 'cmp-star-filled' : undefined}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 2.5 15 9l7 .8-5.2 4.9 1.4 7-6.2-3.5-6.2 3.5 1.4-7L2 9.8 9 9Z" />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m3.5 6 4.5 4.5L12.5 6" />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  );
}

function SortArrowIcon({ ascending }: { ascending: boolean }) {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ascending ? 'M8 13V3M4 7l4-4 4 4' : 'M8 3v10M4 9l4 4 4-4'} />
    </svg>
  );
}

function CommandIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 9H6a3 3 0 1 1 3-3v12a3 3 0 1 1-3-3h12a3 3 0 1 1-3 3V6a3 3 0 1 1 3 3Z" />
    </svg>
  );
}

const MINI_ROWS = [
  { id: 'lantern', name: 'Lantern', amount: 24 },
  { id: 'central', name: 'Central Station', amount: 67.5 },
];

export function ComponentGalleryView({ base, items }: Props) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterId>('all');
  const [starred, setStarred] = useState(false);
  const [inputValue, setInputValue] = useState('Project expenses');
  const [selectValue, setSelectValue] = useState('month');
  const [menuStatus, setMenuStatus] = useState('');
  const [paletteStatus, setPaletteStatus] = useState('All records');
  const [sortAsc, setSortAsc] = useState(true);
  const [hydrated, setHydrated] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const [overlayHost, setOverlayHost] = useState<HTMLDivElement | null>(null);

  // Sync initial URL query params after hydration to avoid SSR mismatches.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const impl = params.get('implementation');
    if (impl && impl in FILTER_LABELS) setFilter(impl as FilterId);
    const q = params.get('q');
    if (q) setQuery(q);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const url = new URL(window.location.href);
    if (filter === 'all') url.searchParams.delete('implementation');
    else url.searchParams.set('implementation', filter);
    if (query.trim()) url.searchParams.set('q', query.trim());
    else url.searchParams.delete('q');
    window.history.replaceState(window.history.state, '', url);
  }, [filter, query, hydrated]);

  const parsed = useMemo(() => registryQuery(query), [query]);
  const effectiveTarget = parsed.implementation ?? filter;

  const visibleItems = useMemo(() => {
    const conflicting =
      parsed.implementation &&
      (filter === 'web' || filter === 'react' || filter === 'native') &&
      filter !== parsed.implementation;
    if (conflicting) return [];

    const withTerms = items.map(item => ({
      item,
      terms: componentTerms(item.slug, item.title),
      purpose: normalize(item.description),
    }));

    const exactMatchExists =
      parsed.query.length > 0 && withTerms.some(entry => entry.terms.includes(parsed.query));

    return withTerms
      .filter(({ item, terms, purpose }) => {
        if (filter !== 'all' && !item.kinds.includes(filter)) return false;
        if (parsed.implementation && !item.kinds.includes(parsed.implementation)) return false;
        if (!parsed.query) return true;
        if (exactMatchExists) return terms.includes(parsed.query);
        return terms.some(term => term.includes(parsed.query)) || (!parsed.implementation && purpose.includes(parsed.query));
      })
      .map(entry => entry.item);
  }, [items, filter, parsed]);

  const sortedMiniRows = useMemo(
    () => [...MINI_ROWS].sort((a, b) => (sortAsc ? a.amount - b.amount : b.amount - a.amount)),
    [sortAsc],
  );

  function renderStage(slug: GalleryItemMeta['slug']) {
    switch (slug) {
      case 'button':
        return (
          <div className="cmp-demo-row">
            <Button
              variant="secondary"
              aria-pressed={starred}
              onClick={() => setStarred(prev => !prev)}
            >
              <StarIcon filled={starred} />
              Star view
            </Button>
            <span className="cmp-demo-status" role="status">
              {starred ? 'Starred' : 'Not starred'}
            </span>
          </div>
        );

      case 'input':
        return (
          <label className="primer-field">
            View name
            <input
              className="primer-input"
              value={inputValue}
              onChange={event => setInputValue(event.target.value)}
            />
          </label>
        );

      case 'select':
        return (
          <label className="primer-field">
            Date range
            <select
              className="primer-input primer-select"
              value={selectValue}
              onChange={event => setSelectValue(event.target.value)}
            >
              <option value="month">Past month</option>
              <option value="quarter">Past quarter</option>
              <option value="all">All time</option>
            </select>
          </label>
        );

      case 'dialog':
        return createElement(
          'primer-dialog',
          null,
          <button type="button" className="primer-button primer-button-outline">
            View changes
          </button>,
          <dialog aria-labelledby="gallery-dialog-title">
            <h3 id="gallery-dialog-title" style={{ margin: 0 }}>View changes</h3>
            <p style={{ margin: 0 }}>Project expenses now includes travel from the past month.</p>
            <button type="button" className="primer-button" data-primer-close="">
              Done
            </button>
          </dialog>,
        );

      case 'popover':
        return createElement(
          'primer-popover',
          null,
          <button type="button" className="primer-button primer-button-outline">
            View totals
          </button>,
          createElement(
            'div',
            { popover: 'auto', 'aria-label': 'View totals' },
            <strong style={{ display: 'block' }}>Travel expenses</strong>,
            <p style={{ margin: '4px 0 12px', fontVariantNumeric: 'tabular-nums' }}>2 records · $91.50</p>,
            <button type="button" className="primer-button primer-button-secondary" data-primer-close="">
              Done
            </button>,
          ),
        );

      case 'dropdown-menu':
        return (
          <div className="cmp-menu-stage">
            {createElement(
              'primer-dropdown-menu',
              null,
              <button type="button" className="primer-button primer-button-outline">
                View actions
                <ChevronDownIcon />
              </button>,
              createElement(
                'div',
                { popover: 'auto', 'aria-label': 'View actions' },
                <button type="button" onClick={() => setMenuStatus('View pinned')}>Pin</button>,
                <button type="button" disabled>Share</button>,
                <button type="button" onClick={() => setMenuStatus('View duplicated')}>Duplicate</button>,
              ),
            )}
            <output role="status">{menuStatus}</output>
          </div>
        );

      case 'command-palette':
        return (
          <div className="cmp-demo-stack" style={{ justifyItems: 'center' }}>
            <CommandPalette
              container={overlayHost}
              trigger={
                <Button variant="outline">
                  <CommandIcon />
                  Commands
                  <kbd className="cmp-kbd">⌘K</kbd>
                </Button>
              }
              commands={[
                { id: 'all', label: 'Show all records', keywords: 'reset', onSelect: () => setPaletteStatus('All records') },
                { id: 'starred', label: 'Show starred', keywords: 'favorites', onSelect: () => setPaletteStatus('Starred') },
                { id: 'private', label: 'Show private', disabled: true, onSelect: () => {} },
                { id: 'archived', label: 'Show archived', keywords: 'old', onSelect: () => setPaletteStatus('Archived') },
              ]}
            />
            <span className="cmp-demo-status" role="status">{paletteStatus}</span>
          </div>
        );

      case 'data-table':
        return (
          <table className="cmp-mini-table" aria-label="Travel expenses">
            <thead>
              <tr>
                <th scope="col">Record</th>
                <th scope="col" aria-sort={sortAsc ? 'ascending' : 'descending'}>
                  <button
                    type="button"
                    className="cmp-sort-btn"
                    onClick={() => setSortAsc(prev => !prev)}
                  >
                    USD <SortArrowIcon ascending={sortAsc} />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedMiniRows.map(row => (
                <tr key={row.id}>
                  <td>{row.name}</td>
                  <td>{row.amount.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        );

      case 'badge':
        return (
          <div className="cmp-badge-row" aria-label="Status badge tones">
            <span className="cmp-badge cmp-badge-neutral">Draft</span>
            <span className="cmp-badge cmp-badge-accent">Ready</span>
            <span className="cmp-badge cmp-badge-critical">Overdue</span>
          </div>
        );

      case 'workspace':
        return (
          <div className="cmp-gallery-workspace">
            <div>
              <strong>Project expenses</strong>
              <br />
              <span>Travel · 2 records · $91.50</span>
            </div>
            <a className="primer-button primer-button-small" href={`${base}preview/?component=workspace`}>
              Open preview
              <ArrowRightIcon />
            </a>
          </div>
        );
    }
  }

  return (
    <div className="cmp-gallery">
      <div ref={setOverlayHost} className="cmp-overlay-host" />

      <div className="cmp-gallery-controls">
        <div className="cmp-gallery-search-row">
          <div className="cmp-gallery-search-wrap">
            <SearchIcon />
            <input
              ref={searchRef}
              className="primer-input"
              type="search"
              aria-label="Filter components by name or purpose"
              placeholder="Search components (e.g. dialog, @primer-web)"
              value={query}
              onChange={event => setQuery(event.target.value)}
            />
          </div>
          <span className="cmp-gallery-count" role="status">
            {visibleItems.length} {visibleItems.length === 1 ? 'component' : 'components'}
          </span>
        </div>

        <div className="cmp-chip-row" role="group" aria-label="Filter by stack">
          {(Object.entries(FILTER_LABELS) as [FilterId, string][]).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className="cmp-chip"
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {visibleItems.length === 0 ? (
        <div className="cmp-gallery-empty">
          <p>No components match these filters.</p>
          <Button
            variant="outline"
            onClick={() => {
              setQuery('');
              setFilter('all');
              searchRef.current?.focus();
            }}
          >
            Clear filters
          </Button>
        </div>
      ) : (
        GROUPS.map(group => {
          const groupItems = visibleItems.filter(item => item.group === group);
          if (!groupItems.length) return null;
          return (
            <section key={group} className="cmp-gallery-section" aria-label={group}>
              <div className="cmp-gallery-section-head">
                <h2>{group}</h2>
                {group === 'Overlays' && (
                  <span>Live previews use native Web Components; React versions are on each page.</span>
                )}
              </div>
              <div className="cmp-grid">
                {groupItems.map(item => (
                  <article
                    key={item.slug}
                    className={`cmp-card${item.slug === 'workspace' ? ' cmp-card-featured' : ''}`}
                    aria-labelledby={`cmp-title-${item.slug}`}
                  >
                    <div className="cmp-card-stage">{renderStage(item.slug)}</div>
                    <div className="cmp-card-body">
                      <div className="cmp-card-title-row">
                        <a
                          id={`cmp-title-${item.slug}`}
                          className="cmp-card-link"
                          href={`${base}components/${item.slug}/`}
                        >
                          <span>{item.title}</span>
                          <ArrowRightIcon />
                        </a>
                      </div>
                      <p className="cmp-card-desc">{item.description}</p>
                      <div className="cmp-card-meta">
                        {item.slug === 'badge' ? (
                          <span className="cmp-spec-flag">Spec only</span>
                        ) : (
                          <span>{item.kinds.map(kind => KIND_LABELS[kind]).join(' · ')}</span>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          );
        })
      )}

      <div className="cmp-gallery-footer">
        <span>Need install manifests and dependency lists?</span>
        <a href={`${base}registry/${effectiveTarget === 'web' ? '?implementation=web' : ''}`}>
          Explore the registry
        </a>
      </div>
    </div>
  );
}
