import { useEffect, useRef, useState } from 'react';
import contract from '../../../../dist/contract.json';
import { expenseLabel } from '../../../../examples/registry/expense-labels.js';
import registry from '../../../../examples/registry/registry.json';
import { ACCENT_OPTIONS, resolvedTheme } from '../../lib/theme';
import './learn-pages.css';

const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function OptimisticUpdatesPattern() {
  const [saved, setSaved] = useState(false);
  const [displayed, setDisplayed] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('Changes appear as soon as you pin the receipt.');
  const [actionLabel, setActionLabel] = useState('Pin receipt');
  const actionRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);

  function request() {
    setDisplayed(!saved);
    setPending(true);
    setMessage('Saving the change… choose Confirm or Reject below.');
    requestAnimationFrame(() => confirmRef.current?.focus());
  }

  function finish(confirmed: boolean) {
    const nextSaved = confirmed ? !saved : saved;
    setSaved(nextSaved);
    setDisplayed(nextSaved);
    setPending(false);
    setMessage(confirmed ? 'Preference saved.' : 'Save rejected. Previous preference restored.');
    setActionLabel(confirmed ? (nextSaved ? 'Unpin receipt' : 'Pin receipt') : 'Retry change');
    requestAnimationFrame(() => actionRef.current?.focus());
  }

  return (
    <section className="pat-card" aria-label="Optimistic updates scenario">
      <div className="pat-row">
        <strong>Airport shuttle</strong>
        <span className={`lp-pill${displayed ? ' is-ok' : ''}`}>{displayed ? 'Pinned' : 'Unpinned'}</span>
        <button ref={actionRef} type="button" className="primer-button" disabled={pending} onClick={request}>
          {actionLabel}
        </button>
      </div>
      {pending && (
        <div className="pat-subpanel">
          <span className="pat-subpanel-label">Service response</span>
          <button ref={confirmRef} type="button" className="primer-button primer-button-outline" onClick={() => finish(true)}>
            Confirm
          </button>
          <button type="button" className="primer-button primer-button-outline" onClick={() => finish(false)}>
            Reject
          </button>
        </div>
      )}
      <output className="pat-output">{message}</output>
    </section>
  );
}

export function ConcurrentEditsPattern() {
  const [draftVersion, setDraftVersion] = useState(7);
  const [record, setRecord] = useState({ version: 8, amount: 71.5 });
  const [value, setValue] = useState('69.50');
  const [conflicted, setConflicted] = useState(false);
  const [message, setMessage] = useState('Original amount $67.50');
  const inputRef = useRef<HTMLInputElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);
  const overwriteRef = useRef<HTMLButtonElement>(null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const numeric = Number.parseFloat(value);
    if (!Number.isFinite(numeric)) return;

    // First submitter is disabled during conflict so Enter never silently overwrites.
    if (draftVersion !== record.version && submitter !== overwriteRef.current) {
      setConflicted(true);
      setMessage(`Someone else saved ${dollars.format(record.amount)} (v${record.version}). Compare it with your draft.`);
      requestAnimationFrame(() => inputRef.current?.focus());
      return;
    }

    const next = { version: record.version + 1, amount: numeric };
    setRecord(next);
    setDraftVersion(next.version);
    setConflicted(false);
    setMessage(`Saved ${dollars.format(next.amount)} at v${next.version}.`);
    requestAnimationFrame(() => submitRef.current?.focus());
  }

  function useLatest() {
    setDraftVersion(record.version);
    setValue(record.amount.toFixed(2));
    setConflicted(false);
    setMessage('Loaded the latest amount. No changes sent.');
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  function handleReset() {
    setRecord({ version: 8, amount: 71.5 });
    setDraftVersion(7);
    setValue('69.50');
    setConflicted(false);
    setMessage('Original amount $67.50');
  }

  return (
    <section className="pat-card" aria-label="Concurrent edits scenario">
      <div className="pat-row">
        <strong>Central Station</strong>
        <span className={`lp-pill${conflicted ? ' is-warn' : ''}`}>
          {conflicted ? `Latest version · v${record.version}` : `Editing v${draftVersion}`}
        </span>
      </div>
      <form className="primer-group" onSubmit={handleSubmit} onReset={event => { event.preventDefault(); handleReset(); }}>
        <label className="primer-field">
          Draft amount (USD)
          <input
            ref={inputRef}
            type="number"
            className="primer-input lp-tabular"
            min="0.01"
            max="99999.99"
            step="0.01"
            required
            value={value}
            onChange={event => setValue(event.target.value)}
          />
        </label>
        <output className="pat-output">{message}</output>
        <div className="pat-row">
          <button
            ref={submitRef}
            className="primer-button"
            type="submit"
            disabled={conflicted}
            hidden={conflicted}
          >
            Save amount
          </button>
          <button
            ref={overwriteRef}
            className="primer-button"
            type="submit"
            hidden={!conflicted}
          >
            Save mine instead
          </button>
          <button type="button" className="primer-button primer-button-outline" hidden={!conflicted} onClick={useLatest}>
            Use latest
          </button>
          <button type="reset" className="primer-button primer-button-ghost">
            Reset edit
          </button>
        </div>
      </form>
    </section>
  );
}

export function LoadingStatesPattern() {
  const [queryLabel, setQueryLabel] = useState('Filter · Station');
  const [message, setMessage] = useState('Ready to search.');
  const [actionLabel, setActionLabel] = useState('Start search');
  const [awaiting, setAwaiting] = useState(false);
  const [recovery, setRecovery] = useState<'clear' | 'retry' | null>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const emptyRef = useRef<HTMLButtonElement>(null);

  function end(nextMessage: string, nextLabel: string) {
    setMessage(nextMessage);
    setActionLabel(nextLabel);
    setAwaiting(false);
    requestAnimationFrame(() => actionRef.current?.focus());
  }

  function handleAction() {
    if (recovery) {
      if (recovery === 'clear') {
        setQueryLabel('All expenses');
        end('2 expenses · Harbor Hotel, Airport shuttle', 'Start search');
      } else {
        end('1 expense · Central Station', 'Start search');
      }
      setRecovery(null);
      return;
    }
    setQueryLabel('Filter · Station');
    setMessage('Loading expenses… choose a response.');
    setAwaiting(true);
    requestAnimationFrame(() => emptyRef.current?.focus());
  }

  return (
    <section className="pat-card" aria-label="Loading, empty, and error states scenario">
      <div className="pat-row">
        <strong>Expense search</strong>
        <span className="lp-pill">{queryLabel}</span>
      </div>
      <output className="pat-output">{message}</output>
      <div className="pat-row">
        {!awaiting && (
          <button ref={actionRef} type="button" className="primer-button" onClick={handleAction}>
            {actionLabel}
          </button>
        )}
        {awaiting && (
          <div className="pat-subpanel" style={{ width: '100%' }}>
            <span className="pat-subpanel-label">Service response</span>
            <button
              ref={emptyRef}
              type="button"
              className="primer-button primer-button-outline"
              onClick={() => {
                setRecovery('clear');
                end('No expenses match “Station”.', 'Clear filter');
              }}
            >
              No matches
            </button>
            <button
              type="button"
              className="primer-button primer-button-outline"
              onClick={() => {
                setRecovery('retry');
                end('The service is unavailable. Your filter is still applied.', 'Retry search');
              }}
            >
              Request failed
            </button>
            <button
              type="button"
              className="primer-button primer-button-outline"
              onClick={() => {
                setRecovery(null);
                end('1 expense · Central Station', 'Start search');
              }}
            >
              Show results
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

const VENDORS = ['Central Station', 'Harbor Hotel', 'Airport taxi'];
const PAGE_SIZE = 5;

export function PaginationPattern() {
  const [category, setCategory] = useState<'all' | '0' | '1' | '2'>('all');
  const [page, setPage] = useState(0);
  const prevRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  const catIdx = category === 'all' ? -1 : Number(category);
  const total = catIdx < 0 ? 1203 : 401;
  const last = Math.ceil(total / PAGE_SIZE) - 1;
  const clampedPage = Math.max(0, Math.min(page, last));
  const start = clampedPage * PAGE_SIZE;
  const end = Math.min(start + PAGE_SIZE, total);

  const rows = [];
  for (let i = start; i < end; i++) {
    const index = catIdx < 0 ? i : i * VENDORS.length + catIdx;
    rows.push({
      id: index + 1,
      vendor: VENDORS[index % VENDORS.length],
      amount: dollars.format(-((index * 541) % 9000 + 1200) / 100),
    });
  }

  function jump(requested: number, clickedId?: 'first' | 'prev' | 'next' | 'last') {
    const next = Math.max(0, Math.min(requested, last));
    setPage(next);
    if ((clickedId === 'first' || clickedId === 'prev') && next === 0) {
      requestAnimationFrame(() => nextRef.current?.focus());
    } else if ((clickedId === 'next' || clickedId === 'last') && next === last) {
      requestAnimationFrame(() => prevRef.current?.focus());
    }
  }

  return (
    <section className="pat-card" aria-label="Pagination scenario">
      <label className="primer-field">
        Expense category
        <select
          className="primer-input primer-select"
          value={category}
          onChange={event => {
            setCategory(event.target.value as 'all' | '0' | '1' | '2');
            setPage(0);
          }}
        >
          <option value="all">All expenses (1,203)</option>
          <option value="0">Rail (401)</option>
          <option value="1">Accommodation (401)</option>
          <option value="2">Taxi (401)</option>
        </select>
      </label>

      <output className="pat-output lp-tabular">
        {start + 1}–{end} of {total.toLocaleString('en-US')} expenses
      </output>

      <ul className="pat-list" aria-label="Expense records">
        {rows.map(row => (
          <li key={row.id}>
            <span>{row.vendor} · {row.id}</span>
            <strong>{row.amount}</strong>
          </li>
        ))}
      </ul>

      <div className="pat-row">
        <button type="button" className="primer-button primer-button-outline primer-button-small" disabled={clampedPage === 0} onClick={() => jump(0, 'first')}>
          First
        </button>
        <button ref={prevRef} type="button" className="primer-button primer-button-outline primer-button-small" disabled={clampedPage === 0} onClick={() => jump(clampedPage - 1, 'prev')}>
          Previous
        </button>
        <button ref={nextRef} type="button" className="primer-button primer-button-outline primer-button-small" disabled={clampedPage === last} onClick={() => jump(clampedPage + 1, 'next')}>
          Next
        </button>
        <button type="button" className="primer-button primer-button-outline primer-button-small" disabled={clampedPage === last} onClick={() => jump(last, 'last')}>
          Last
        </button>
      </div>
    </section>
  );
}

const KNOWN_ACCENTS = new Set(contract.accents);

const TENANT_OPTIONS = [
  ...ACCENT_OPTIONS.map(option => ({
    value: option.name,
    label: `${option.label} · ${option.name}${option.name === contract.defaultAccent ? ' (default)' : ''}`,
    swatch: option.swatch,
  })),
  { value: 'unknown', label: 'New tenant · unrecognized accent', swatch: '#f97015' },
];

export function TenantThemesPattern() {
  const [selected, setSelected] = useState<string>(contract.defaultAccent);
  const [following, setFollowing] = useState<Record<string, boolean>>({});
  const [hostTheme, setHostTheme] = useState<'dark' | 'light' | 'system'>('system');

  useEffect(() => {
    const sync = () => {
      const value = document.documentElement.dataset.primerTheme;
      if (value === 'dark' || value === 'light' || value === 'system') setHostTheme(value);
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-primer-theme'] });
    return () => observer.disconnect();
  }, []);

  const valid = KNOWN_ACCENTS.has(selected);
  const appliedAccent = valid && selected !== contract.defaultAccent ? selected : undefined;
  const isFollowing = Boolean(following[selected]);

  return (
    <section className="pat-card" aria-label="Tenant themes scenario">
      <label className="primer-field">
        Organization accent ({contract.accents.length} supported + fallback)
        <select
          className="primer-input primer-select"
          value={selected}
          onChange={event => setSelected(event.target.value)}
        >
          {TENANT_OPTIONS.map(option => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </label>

      <div
        className="pat-subpanel"
        style={{ justifyContent: 'space-between' }}
        data-primer-theme={hostTheme}
        {...(appliedAccent ? { 'data-primer-accent': appliedAccent } : {})}
      >
        <strong style={{ color: 'var(--primer-color-text-base)' }}>Travel expenses</strong>
        <button
          type="button"
          className="primer-button"
          aria-pressed={isFollowing}
          onClick={() => setFollowing(prev => ({ ...prev, [selected]: !prev[selected] }))}
        >
          {isFollowing ? 'Unfollow updates' : 'Follow updates'}
        </button>
      </div>

      <output className="pat-output lp-mono">
        {selected === 'unknown'
          ? 'Unrecognized accent. Safely falls back to Primer default orange.'
          : appliedAccent
            ? `data-primer-accent="${appliedAccent}"`
            : `Default ${contract.defaultAccent} (no data-primer-accent attribute needed).`}
      </output>
    </section>
  );
}

export function OrgRegistriesPattern() {
  const status = registry.items.find(item => item.name === 'expense-status')!;
  const requirement = status.registryDependencies?.[0] ?? '@acme/expense-labels';
  const labels = registry.items.find(item => `@${registry.name}/${item.name}` === requirement)!;
  const [included, setIncluded] = useState(true);

  return (
    <section className="pat-card" aria-label="Organization registries scenario">
      <div className="pat-row">
        <strong><code>@{registry.name}/{status.name}</code></strong>
        <button
          type="button"
          className="primer-button primer-button-outline primer-button-small"
          onClick={() => setIncluded(prev => !prev)}
        >
          {included ? 'Remove labels' : 'Restore labels'}
        </button>
      </div>

      <output className="pat-output" style={{ color: included ? undefined : 'var(--primer-color-critical-base)' }}>
        {included
          ? `Ready to install. Includes ${requirement}.`
          : `Install blocked. Publish ${requirement} with this release.`}
      </output>

      {included && (
        <ul className="pat-list" aria-label="Files to install">
          {[...status.files, ...labels.files].map(file => (
            <li key={file.target}>
              <code>{file.target}</code>
              <span className="lp-muted">{file.type}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

const HOST_PATH: Record<'web-preview/' | 'web-react/', string> = {
  'web-preview/': 'web-preview/',
  'web-react/': 'web-react/',
};

const THEME_QUERY: Record<'dark' | 'light', string> = {
  dark: '?theme=dark',
  light: '?theme=light',
};

const ALLOWED_ACCENTS = new Set(ACCENT_OPTIONS.map(option => option.id).filter(Boolean));

function safeThemeValue(raw: string | undefined): 'dark' | 'light' | 'system' {
  if (raw === 'dark') return 'dark';
  if (raw === 'light') return 'light';
  return 'system';
}

export function FrameworkIndependencePattern({ base }: { base: string }) {
  const [host, setHost] = useState<'web-preview/' | 'web-react/'>('web-preview/');
  const [hostTheme, setHostTheme] = useState<'dark' | 'light' | 'system'>('system');
  const [srcTheme, setSrcTheme] = useState<'dark' | 'light' | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  function syncIframe() {
    const doc = iframeRef.current?.contentDocument;
    if (!doc) return;
    try {
      const root = document.documentElement;
      const safeTheme = safeThemeValue(root.dataset.primerTheme);
      const accent = root.dataset.primerAccent ?? '';
      doc.documentElement.dataset.primerTheme = safeTheme;
      if (ALLOWED_ACCENTS.has(accent as typeof ACCENT_OPTIONS[number]['id'])) {
        doc.documentElement.dataset.primerAccent = accent;
      } else {
        delete doc.documentElement.dataset.primerAccent;
      }
    } catch {
      /* ignore cross-origin access errors */
    }
  }

  useEffect(() => {
    const readAndSync = () => {
      setHostTheme(safeThemeValue(document.documentElement.dataset.primerTheme));
      syncIframe();
    };

    const initial = resolvedTheme();
    setSrcTheme(initial === 'dark' ? 'dark' : 'light');
    readAndSync();

    const observer = new MutationObserver(readAndSync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-primer-theme', 'data-primer-accent'],
    });
    window.addEventListener('primer:themechange', readAndSync);
    window.addEventListener('primer:accentchange', readAndSync);
    return () => {
      observer.disconnect();
      window.removeEventListener('primer:themechange', readAndSync);
      window.removeEventListener('primer:accentchange', readAndSync);
    };
  }, []);

  const linkTheme: 'dark' | 'light' | null =
    hostTheme === 'dark' ? 'dark' : hostTheme === 'light' ? 'light' : srcTheme;
  const hostPath = HOST_PATH[host];
  const href = `${base}${hostPath}${linkTheme ? THEME_QUERY[linkTheme] : ''}`;
  const iframeSrc = `${base}${hostPath}${srcTheme ? THEME_QUERY[srcTheme] : ''}`;
  const title = host === 'web-preview/' ? 'Saved views in plain HTML' : 'Saved views in React 19';

  return (
    <section className="pat-card" aria-label="Framework independence scenario">
      <div className="pat-row" style={{ justifyContent: 'space-between' }}>
        <label className="primer-field" style={{ flex: '1 1 220px' }}>
          Example host
          <select
            className="primer-input primer-select"
            value={host}
            onChange={event => {
              setHost(event.target.value === 'web-react/' ? 'web-react/' : 'web-preview/');
              const nextTheme = resolvedTheme();
              setSrcTheme(nextTheme === 'dark' ? 'dark' : 'light');
            }}
          >
            <option value="web-preview/">Plain HTML</option>
            <option value="web-react/">React 19</option>
          </select>
        </label>
        <a
          className="primer-button primer-button-outline primer-button-small"
          style={{ alignSelf: 'flex-end' }}
          href={href}
        >
          Open full example
        </a>
      </div>

      <iframe
        ref={iframeRef}
        className="pat-iframe"
        title={title}
        loading="lazy"
        src={iframeSrc}
        onLoad={syncIframe}
      />
    </section>
  );
}

export function ExpenseStatusAccessPattern() {
  const [state, setState] = useState<'pending' | 'approved' | 'rejected'>('pending');
  const [role, setRole] = useState<'reviewer' | 'reader'>('reviewer');
  const [customReady, setCustomReady] = useState(false);

  useEffect(() => {
    void import('../../../../examples/registry/expense-status.js').then(() => {
      setCustomReady(true);
    });
  }, []);

  const labelText = expenseLabel(state);

  return (
    <section className="pat-card" aria-label="Expense status and role access scenario">
      <div className="pat-row">
        <strong>Travel expenses</strong>
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: 'var(--primer-font-size-small-100)', color: 'var(--primer-color-text-subdued)' }}>
          <span>State</span>
          <select
            className="primer-input primer-select"
            style={{ width: 'auto' }}
            value={state}
            onChange={event => setState(event.target.value as 'pending' | 'approved' | 'rejected')}
          >
            <option value="pending">pending</option>
            <option value="approved">approved</option>
            <option value="rejected">rejected</option>
          </select>
        </label>

        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: 'var(--primer-font-size-small-100)', color: 'var(--primer-color-text-subdued)' }}>
          <span>View as</span>
          <select
            className="primer-input primer-select"
            style={{ width: 'auto' }}
            value={role}
            onChange={event => setRole(event.target.value as 'reviewer' | 'reader')}
          >
            <option value="reviewer">Reviewer</option>
            <option value="reader">Reader</option>
          </select>
        </label>
      </div>

      <div className="pat-subpanel" style={{ justifyContent: 'space-between' }}>
        <div>
          <strong style={{ display: 'block' }}>Central Station</strong>
          <span className="lp-muted lp-tabular">−$67.50</span>
        </div>

        <span className="pat-status-dot" data-state={state}>
          {customReady ? (
            <acme-expense-status state={state} aria-live="polite">
              {labelText}
            </acme-expense-status>
          ) : (
            <span aria-live="polite">{labelText}</span>
          )}
        </span>

        {role === 'reviewer' ? (
          <button
            type="button"
            className="primer-button"
            onClick={() => setState(prev => (prev === 'approved' ? 'pending' : 'approved'))}
          >
            {state === 'approved' ? 'Undo approval' : 'Approve'}
          </button>
        ) : (
          <span className="lp-pill">Read only</span>
        )}
      </div>

      <output className="pat-output lp-mono">
        &lt;acme-expense-status state="{state}"&gt;{labelText}&lt;/acme-expense-status&gt;
      </output>
    </section>
  );
}
