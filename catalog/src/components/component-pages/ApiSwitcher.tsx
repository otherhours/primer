import { useId, useState } from 'react';
import './component-pages.css';

export interface ApiRow {
  part: string;
  details: string;
  defaultValue?: string;
}

export interface ApiTab {
  id: string;
  label: string;
  note?: string;
  rows: ApiRow[];
  hasDefaultCol?: boolean;
}

interface Props {
  tabs: ApiTab[];
  ariaLabel?: string;
}

export function ApiSwitcher({ tabs, ariaLabel = 'Component API' }: Props) {
  const [activeId, setActiveId] = useState(tabs[0]?.id ?? '');
  const baseId = useId();
  const active = tabs.find(tab => tab.id === activeId) ?? tabs[0];
  if (!active) return null;

  return (
    <div className="cmp-api">
      <div className="cmp-api-tabs" role="tablist" aria-label={ariaLabel}>
        {tabs.map((tab, index) => {
          const selected = tab.id === active.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`${baseId}-tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              className="cmp-api-tab"
              onClick={() => setActiveId(tab.id)}
              onKeyDown={event => {
                if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
                event.preventDefault();
                const delta = event.key === 'ArrowRight' ? 1 : -1;
                const next = tabs[(index + delta + tabs.length) % tabs.length]!;
                setActiveId(next.id);
                document.getElementById(`${baseId}-tab-${next.id}`)?.focus();
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {tabs.map(tab => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`${baseId}-panel-${tab.id}`}
          aria-labelledby={`${baseId}-tab-${tab.id}`}
          hidden={tab.id !== active.id}
        >
          {tab.note && <p className="cmp-demo-note" style={{ marginBottom: '12px' }}>{tab.note}</p>}
          <table>
            <thead>
              <tr>
                <th scope="col">{tab.id === 'web' ? 'Element / attribute' : 'Part / prop'}</th>
                <th scope="col">Behavior</th>
                {tab.hasDefaultCol && <th scope="col">Default</th>}
              </tr>
            </thead>
            <tbody>
              {tab.rows.map(row => (
                <tr key={row.part}>
                  <td><code>{row.part}</code></td>
                  <td>{row.details}</td>
                  {tab.hasDefaultCol && <td><code>{row.defaultValue ?? '—'}</code></td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}
