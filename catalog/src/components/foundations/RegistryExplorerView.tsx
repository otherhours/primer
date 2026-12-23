import { useEffect, useMemo, useRef, useState } from 'react';
import { componentTerms, normalize, registryQuery } from '../../lib/component-search';
import { CopyValueButton } from './CopyValueButton';

export interface RegistryItemView {
  name: string;
  title: string;
  description: string;
  namespaceName: string;
  command: string;
  example?: string;
  hasFullExample: boolean;
  itemJsonUrl: string;
  files: string[];
  packages: string[];
  terms: string[];
}

export interface RegistryDataset {
  id: 'react' | 'web';
  label: string;
  namespace: string;
  configJson: string;
  pinnedConfigJson?: string;
  frozen: boolean;
  revision: string;
  manifestUrl: string;
  items: RegistryItemView[];
}

interface RegistryExplorerViewProps {
  base: string;
  cliVersion: string;
  registries: RegistryDataset[];
}

export function RegistryExplorerView({
  base,
  cliVersion,
  registries,
}: RegistryExplorerViewProps) {
  const [activeId, setActiveId] = useState<'react' | 'web'>('react');
  const [query, setQuery] = useState('');
  const [openItems, setOpenItems] = useState<Set<string>>(() => new Set());
  const [status, setStatus] = useState('');
  const [initialized, setInitialized] = useState(false);
  const [fallbackLink, setFallbackLink] = useState<{ key: string; url: string } | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const summaryRefs = useRef<Map<string, HTMLElement>>(new Map());
  const scrolledRef = useRef(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const impl = params.get('implementation') === 'web' ? 'web' : 'react';
    const q = params.get('q') ?? '';
    const expanded = params.getAll('item');
    setActiveId(impl);
    setQuery(q);
    if (expanded.length > 0) setOpenItems(new Set(expanded));
    setInitialized(true);
  }, []);

  const activeRegistry = useMemo(
    () => registries.find(reg => reg.id === activeId) ?? registries[0],
    [registries, activeId],
  );

  const visibleItems = useMemo(() => {
    const parsed = registryQuery(query);
    return activeRegistry.items.filter(item =>
      item.terms.some(term => term.includes(parsed.query)),
    );
  }, [activeRegistry, query]);

  useEffect(() => {
    if (!initialized) return;
    const url = new URL(window.location.href);
    if (activeId === 'web') url.searchParams.set('implementation', 'web');
    else url.searchParams.delete('implementation');

    const trimmed = query.trim();
    if (trimmed) url.searchParams.set('q', trimmed);
    else url.searchParams.delete('q');

    url.searchParams.delete('item');
    for (const item of visibleItems) {
      if (openItems.has(item.name)) url.searchParams.append('item', item.name);
    }
    if (url.href !== window.location.href) {
      window.history.replaceState(window.history.state, '', url);
    }
  }, [initialized, activeId, query, visibleItems, openItems]);

  useEffect(() => {
    if (!initialized || scrolledRef.current || openItems.size === 0) return;
    const first = visibleItems.find(item => openItems.has(item.name));
    if (first) {
      const target = summaryRefs.current.get(`${activeId}:${first.name}`);
      if (target) {
        scrolledRef.current = true;
        target.scrollIntoView({ block: 'center', behavior: 'auto' });
      }
    }
  }, [initialized, activeId, visibleItems, openItems]);

  function handleQueryChange(next: string) {
    const parsed = registryQuery(next);
    if (parsed.implementation) {
      setActiveId(parsed.implementation);
    }
    setQuery(next);
  }

  function handleSwitch(nextId: 'react' | 'web') {
    setActiveId(nextId);
    const parsed = registryQuery(query);
    if (parsed.implementation && parsed.implementation !== nextId) {
      setQuery(parsed.query);
    }
    setOpenItems(new Set());
  }

  function toggleItem(name: string, open: boolean) {
    setOpenItems(prev => {
      const next = new Set(prev);
      if (open) next.add(name);
      else next.delete(name);
      return next;
    });
  }

  async function shareItemLink(item: RegistryItemView) {
    const link = new URL(window.location.href);
    link.search = '';
    link.hash = '';
    if (activeId === 'web') link.searchParams.set('implementation', 'web');
    link.searchParams.set('item', item.name);
    try {
      await navigator.clipboard.writeText(link.href);
      setFallbackLink(null);
      setStatus(`Copied link to ${item.namespaceName}.`);
    } catch {
      setFallbackLink({ key: item.name, url: link.href });
      setStatus('Use the Copy command to copy the selected link.');
    }
  }

  function clearFilter() {
    setQuery('');
    searchRef.current?.focus();
  }

  return (
    <div className="reg-explorer">
      <div className="reg-toolbar">
        <div className="fnd-segmented" role="group" aria-label="Implementation">
          {registries.map(reg => (
            <button
              key={reg.id}
              type="button"
              className="fnd-seg-btn"
              aria-pressed={activeId === reg.id}
              onClick={() => handleSwitch(reg.id)}
            >
              {reg.label}
            </button>
          ))}
        </div>

        <input
          ref={searchRef}
          type="search"
          className="primer-input reg-search"
          aria-label="Filter registry items"
          placeholder="Filter by name, alias, or purpose"
          value={query}
          onChange={event => handleQueryChange(event.target.value)}
        />
      </div>

      <section className="reg-setup" aria-label={`${activeRegistry.label} setup`}>
        <div className="reg-setup-head">
          <p>
            <strong>Latest build</strong> · Add <code>{activeRegistry.namespace}</code> to <code>components.json</code>.
          </p>
          <a href={`${base}learn/quick-start/`}>Setup guide</a>
        </div>

        <div className="reg-code-box">
          <div className="reg-code-head">
            <span>{activeRegistry.namespace} configuration</span>
            <CopyValueButton
              text={activeRegistry.configJson}
              label="Copy JSON"
              ariaLabel={`Copy ${activeRegistry.namespace} components.json configuration`}
              onCopied={setStatus}
            />
          </div>
          <pre><code>{activeRegistry.configJson}</code></pre>
        </div>

        <p className="fnd-hint">
          This URL tracks new builds. The command pins only the shadcn CLI.
          {!activeRegistry.frozen && ' Commit installed files, configuration, and lockfile before upgrading.'}
        </p>

        {activeRegistry.frozen && activeRegistry.pinnedConfigJson && (
          <details className="reg-pin">
            <summary>
              <strong>Pin this release</strong>
              <code style={{ fontFamily: 'var(--primer-font-mono)', fontSize: '12px' }}>
                {activeRegistry.revision}
              </code>
            </summary>
            <div className="reg-pin-body">
              <div className="reg-code-box">
                <div className="reg-code-head">
                  <span>{activeRegistry.namespace} pinned configuration</span>
                  <CopyValueButton
                    text={activeRegistry.pinnedConfigJson}
                    label="Copy pinned JSON"
                    ariaLabel={`Copy pinned ${activeRegistry.namespace} configuration`}
                    onCopied={setStatus}
                  />
                </div>
                <pre><code>{activeRegistry.pinnedConfigJson}</code></pre>
              </div>
            </div>
          </details>
        )}
      </section>

      <div className="reg-meta-bar">
        <span role="status" aria-live="polite">
          {visibleItems.length} {visibleItems.length === 1 ? 'item' : 'items'}
          {status ? ` · ${status}` : ''}
        </span>
        <span>Tested with shadcn CLI {cliVersion}</span>
        <a href={activeRegistry.manifestUrl} title={activeRegistry.revision}>
          {activeRegistry.frozen ? 'Frozen release' : 'Snapshot'}{' '}
          <code>{activeRegistry.revision.split('-').pop()?.slice(0, 8) ?? activeRegistry.revision}</code>
        </a>
      </div>

      {visibleItems.length === 0 ? (
        <div className="reg-empty">
          <p>No matching items in {activeRegistry.namespace}.</p>
          <button
            type="button"
            className="primer-button primer-button-outline primer-button-small"
            onClick={clearFilter}
          >
            Clear filter
          </button>
        </div>
      ) : (
        <div>
          {visibleItems.map(item => {
            const isOpen = openItems.has(item.name);
            const refKey = `${activeId}:${item.name}`;
            return (
              <details
                key={refKey}
                className="reg-item"
                open={isOpen}
                onToggle={event => toggleItem(item.name, (event.currentTarget as HTMLDetailsElement).open)}
              >
                <summary
                  className="reg-item-summary"
                  ref={el => {
                    if (el) summaryRefs.current.set(refKey, el);
                    else summaryRefs.current.delete(refKey);
                  }}
                >
                  <span className="reg-item-title">{item.title}</span>
                  <code className="reg-item-ns">{item.namespaceName}</code>
                  <span className="reg-item-desc">{item.description}</span>
                  <svg className="reg-item-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </summary>

                <div className="reg-item-body">
                  <div className="reg-code-box">
                    <div className="reg-code-head">
                      <span>Install command</span>
                      <CopyValueButton
                        text={item.command}
                        label="Copy"
                        ariaLabel={`Copy install command for ${item.namespaceName}`}
                        onCopied={setStatus}
                      />
                    </div>
                    <pre><code>{item.command}</code></pre>
                  </div>

                  <div className="reg-item-links">
                    <button
                      type="button"
                      className="primer-button primer-button-outline primer-button-small"
                      onClick={() => shareItemLink(item)}
                    >
                      Copy link
                    </button>
                    {item.example && <a href={item.example}>Try {item.title}</a>}
                    <a href={item.itemJsonUrl}>View item JSON</a>
                  </div>

                  {fallbackLink?.key === item.name && (
                    <input
                      type="text"
                      readOnly
                      className="primer-input"
                      aria-label={`Shareable link for ${item.namespaceName}`}
                      value={fallbackLink.url}
                      autoFocus
                      onFocus={event => event.currentTarget.select()}
                      onBlur={() => setFallbackLink(null)}
                    />
                  )}

                  <dl className="reg-deps">
                    <dt>Files ({item.files.length})</dt>
                    <dd>
                      <ul>
                        {item.files.map(file => (
                          <li key={file}><code>{file}</code></li>
                        ))}
                      </ul>
                    </dd>
                    <dt>npm packages</dt>
                    <dd>
                      {item.packages.length > 0 ? (
                        <ul>
                          {item.packages.map(pkg => (
                            <li key={pkg}><code>{pkg}</code></li>
                          ))}
                        </ul>
                      ) : (
                        'None added'
                      )}
                    </dd>
                  </dl>
                </div>
              </details>
            );
          })}
        </div>
      )}
    </div>
  );
}

// Re-export helper so build scripts or pages stay DRY when computing search terms.
export function buildRegistryTerms(name: string, title: string, description: string): string[] {
  return [...componentTerms(name, title), normalize(`${name} ${title} ${description}`)];
}
