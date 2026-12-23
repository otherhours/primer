import { useEffect, useMemo, useState } from 'react';
import {
  applyAccent,
  applyTheme,
  resolvedTheme,
  type AccentId,
} from '../../lib/theme';
import {
  tokenPageHref,
  wcagRatio,
  type AccentPalette,
  type ContrastRuleGroup,
  type Mode,
} from './foundations-data';

interface ColorStudioProps {
  base: string;
  defaultAccent: string;
  accents: AccentPalette[];
  ruleGroups: ContrastRuleGroup[];
}

const KEY_ROLES = [
  { key: 'color.accent.vivid', role: 'Decorative only (never text/controls)' },
  { key: 'color.accent.base', role: 'Links & quiet accent text' },
  { key: 'color.accent.strong', role: 'High-emphasis accent text' },
  { key: 'color.accent.fill', role: 'Primary button fill' },
  { key: 'color.accent.on-fill', role: 'Text on primary fill' },
  { key: 'color.focus', role: 'Keyboard focus ring' },
  { key: 'color.critical.fill', role: 'Destructive button fill' },
];

export function ColorStudio({
  base,
  defaultAccent,
  accents,
  ruleGroups,
}: ColorStudioProps) {
  const [mode, setMode] = useState<Mode>('dark');
  const [accentId, setAccentId] = useState<string>(defaultAccent);
  const [siteMode, setSiteMode] = useState<Mode>('dark');
  const [siteAccentId, setSiteAccentId] = useState<string>(defaultAccent);
  const [previousSite, setPreviousSite] = useState<{ mode: Mode; accentId: string } | null>(null);
  const [ruleGroupId, setRuleGroupId] = useState<ContrastRuleGroup['id']>('core');
  const [showFocusPreview, setShowFocusPreview] = useState(false);
  const [status, setStatus] = useState('');

  useEffect(() => {
    const syncSite = () => {
      const m = resolvedTheme();
      const rawAccent = document.documentElement.dataset.primerAccent;
      const a = rawAccent && accents.some(item => item.id === rawAccent) ? rawAccent : defaultAccent;
      setSiteMode(m);
      setSiteAccentId(a);
      return { m, a };
    };
    const { m, a } = syncSite();
    setMode(m);
    setAccentId(a);
    window.addEventListener('primer:themechange', syncSite);
    window.addEventListener('primer:accentchange', syncSite);
    return () => {
      window.removeEventListener('primer:themechange', syncSite);
      window.removeEventListener('primer:accentchange', syncSite);
    };
  }, [accents, defaultAccent]);

  const activeAccent = useMemo(
    () => accents.find(item => item.id === accentId) ?? accents[0],
    [accents, accentId],
  );

  const tokens = activeAccent.modes[mode];

  const scopedVars = useMemo(() => {
    const vars: Record<string, string> = {};
    for (const [key, value] of Object.entries(tokens)) {
      const cssName = `--primer-${key.replaceAll('.', '-')}`;
      vars[cssName] = value;
    }
    vars.colorScheme = mode;
    return vars as React.CSSProperties;
  }, [tokens, mode]);

  const activeGroup = useMemo(
    () => ruleGroups.find(group => group.id === ruleGroupId) ?? ruleGroups[0],
    [ruleGroups, ruleGroupId],
  );

  const contrastRows = useMemo(() => {
    return activeGroup.pairs.map(pair => {
      const fg = tokens[pair.ink] ?? '#000000';
      const bg = tokens[pair.surface] ?? '#ffffff';
      const ratio = wcagRatio(fg, bg);
      const passes = ratio >= pair.min;
      return { ...pair, fg, bg, ratio, passes };
    });
  }, [activeGroup, tokens]);

  const failingCount = contrastRows.filter(row => !row.passes).length;

  const matchesSite = mode === siteMode && accentId === siteAccentId;

  function handleApplyGlobal() {
    setPreviousSite({ mode: siteMode, accentId: siteAccentId });
    applyTheme(mode);
    applyAccent((accentId === defaultAccent ? '' : accentId) as AccentId);
    setSiteMode(mode);
    setSiteAccentId(accentId);
    setStatus(`Applied ${activeAccent.label} (${mode}) across the documentation site.`);
  }

  function handleRevertGlobal() {
    if (!previousSite) return;
    applyTheme(previousSite.mode);
    applyAccent((previousSite.accentId === defaultAccent ? '' : previousSite.accentId) as AccentId);
    setSiteMode(previousSite.mode);
    setSiteAccentId(previousSite.accentId);
    setMode(previousSite.mode);
    setAccentId(previousSite.accentId);
    setPreviousSite(null);
    setStatus('Reverted documentation theme.');
  }

  return (
    <div className="fnd-studio">
      <section className="fnd-section" aria-label="Accent and theme controls">
        <div className="fnd-controls-bar">
          <div className="fnd-segmented" role="group" aria-label="Preview color mode">
            {(['light', 'dark'] as const).map(next => (
              <button
                key={next}
                type="button"
                className="fnd-seg-btn"
                aria-pressed={mode === next}
                onClick={() => {
                  setMode(next);
                  setStatus(`Previewing ${activeAccent.label} in ${next} mode.`);
                }}
              >
                {next === 'light' ? 'Light' : 'Dark'}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="primer-button primer-button-outline primer-button-small"
            onClick={handleApplyGlobal}
            disabled={matchesSite}
          >
            {matchesSite ? 'Matches site theme' : `Apply ${activeAccent.label} (${mode})`}
          </button>

          {previousSite && matchesSite && (
            <button
              type="button"
              className="primer-button primer-button-ghost primer-button-small"
              onClick={handleRevertGlobal}
            >
              Revert
            </button>
          )}

          <p className="fnd-status-inline" role="status" aria-live="polite" style={{ marginInlineStart: 'auto' }}>
            {status || `${activeAccent.label} · ${mode} preview (${activeAccent.note})`}
          </p>
        </div>

        <div className="fnd-accent-bar" role="group" aria-label="Primer accents">
          {accents.map(option => {
            const swatch = option.modes[mode]['color.accent.fill'];
            return (
              <button
                key={option.id}
                type="button"
                className="fnd-accent-btn"
                aria-pressed={accentId === option.id}
                onClick={() => {
                  setAccentId(option.id);
                  setStatus(`Previewing ${option.label} in ${mode} mode.`);
                }}
                title={option.note}
              >
                <span className="fnd-swatch-dot" style={{ background: swatch }} aria-hidden="true" />
                <span>{option.label}</span>
              </button>
            );
          })}
        </div>

        <div className="fnd-color-grid">
          <div
            className="fnd-specimen-shell"
            style={scopedVars}
            data-preview-theme={mode}
            data-preview-accent={activeAccent.id}
            aria-label={`Live miniature interface in ${activeAccent.label} ${mode} mode`}
          >
            <div className="fnd-specimen-nav" role="presentation">
              <span className="fnd-specimen-nav-label">Atlas</span>
              <span className="fnd-specimen-nav-item is-active">Expenses</span>
              <span className="fnd-specimen-nav-item">Reports</span>
              <span className="fnd-specimen-nav-item">Settings</span>
            </div>
            <div className="fnd-specimen-canvas">
              <div>
                <p className="fnd-specimen-title">Travel expenses</p>
                <p className="fnd-specimen-meta">April 2026 · 4 pending review</p>
              </div>
              <p className="fnd-specimen-body">
                Receipts clear within two business days once tagged to a project code.
              </p>
              <div className="fnd-specimen-actions">
                <button
                  type="button"
                  className="primer-button primer-button-small"
                  onClick={() => setStatus(`Primary action uses color.accent.fill (${tokens['color.accent.fill']}) with color.accent.on-fill (${tokens['color.accent.on-fill']}).`)}
                >
                  New expense
                </button>
                <button
                  type="button"
                  className={`primer-button primer-button-outline primer-button-small${showFocusPreview ? ' fnd-specimen-focus-demo' : ''}`}
                  onClick={() => setShowFocusPreview(prev => !prev)}
                  aria-pressed={showFocusPreview}
                >
                  Focus ring
                </button>
                <button
                  type="button"
                  className="primer-button primer-button-destructive primer-button-small"
                  onClick={() => setStatus(`Destructive action stays reserved on color.critical.fill (${tokens['color.critical.fill']}) for every accent.`)}
                >
                  Delete
                </button>
                <a
                  className="fnd-specimen-link"
                  href={tokenPageHref(base, 'color.accent.base')}
                >
                  View receipt
                </a>
              </div>
            </div>
          </div>

          <ul className="fnd-role-list" aria-label="Resolved semantic accent roles">
            {KEY_ROLES.map(({ key, role }) => {
              const hex = tokens[key];
              return (
                <li key={key} className="fnd-role-row">
                  <span
                    className="fnd-role-chip"
                    style={{ background: hex }}
                    aria-hidden="true"
                  />
                  <div className="fnd-role-info">
                    <code>
                      <a href={tokenPageHref(base, key)}>{key}</a>
                    </code>
                    <span>{role}</span>
                  </div>
                  <span className="fnd-role-hex">{hex}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="fnd-section" aria-labelledby="contrast-matrix-heading">
        <div className="fnd-section-head">
          <div>
            <h2 id="contrast-matrix-heading">Computed contrast guarantees</h2>
            <p className="fnd-hint">
              {contrastRows.length} pairs checked for {activeAccent.label} ({mode}) ·{' '}
              {failingCount === 0 ? 'all pass' : `${failingCount} failing`}
            </p>
          </div>
          <div className="fnd-segmented" role="group" aria-label="Contrast rule group">
            {ruleGroups.map(group => (
              <button
                key={group.id}
                type="button"
                className="fnd-seg-btn"
                aria-pressed={ruleGroupId === group.id}
                onClick={() => setRuleGroupId(group.id)}
              >
                {group.label} ({group.pairs.length})
              </button>
            ))}
          </div>
        </div>

        <div className="fnd-table-scroll">
          <table className="fnd-table">
            <thead>
              <tr>
                <th scope="col">Sample</th>
                <th scope="col">Foreground</th>
                <th scope="col">Background</th>
                <th scope="col">Ratio</th>
                <th scope="col">Minimum</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {contrastRows.map(row => (
                <tr key={`${row.ink}:${row.surface}`}>
                  <td>
                    {row.min >= 4.5 ? (
                      <span
                        className="fnd-sample-pill"
                        style={{
                          color: row.fg,
                          background: row.bg,
                        }}
                        aria-hidden="true"
                      >
                        Aa
                      </span>
                    ) : (
                      <span
                        className="fnd-sample-pill is-boundary"
                        style={{
                          background: row.bg,
                          borderColor: row.fg,
                        }}
                        aria-hidden="true"
                      />
                    )}
                  </td>
                  <td>
                    <code>
                      <a href={tokenPageHref(base, row.ink)}>{row.ink}</a>
                    </code>
                  </td>
                  <td>
                    <code>
                      <a href={tokenPageHref(base, row.surface)}>{row.surface}</a>
                    </code>
                  </td>
                  <td>{row.ratio.toFixed(2)}:1</td>
                  <td>{row.min.toFixed(1)}:1</td>
                  <td>
                    <span className={row.passes ? 'fnd-pass' : 'fnd-fail'}>
                      {row.passes ? (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M20 6 9 17l-5-5" />
                        </svg>
                      ) : (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M18 6 6 18M6 6l12 12" />
                        </svg>
                      )}
                      {row.passes ? 'Pass' : 'Fail'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
