import { useState } from 'react';
import contract from '../../../../dist/contract.json';
import themes from '../../../../dist/themes.json';
import { ArrowRightIcon } from './icons';
import './learn-pages.css';

type OwnershipMode = 'standard' | 'composition' | 'extension';

const OWNERSHIP_MODES: {
  id: OwnershipMode;
  label: string;
  primerOwns: string;
  appOwns: string;
  example: string;
}[] = [
  {
    id: 'standard',
    label: 'Standard',
    primerOwns: 'Semantic tokens, spacing metrics, keyboard behavior, and audited control states.',
    appOwns: 'Labels, event handlers, validation rules, and data fetching.',
    example: 'A primary Save button or native Select picker using documented recipes.',
  },
  {
    id: 'composition',
    label: 'Composition',
    primerOwns: 'The individual controls and roles you combine.',
    appOwns: 'Layout structure, routing, empty states, permissions, and persistence.',
    example: 'Atlas workspace sidebar + filter toolbar + sortable expense DataTable.',
  },
  {
    id: 'extension',
    label: 'Extension',
    primerOwns: 'Nothing new until you update tokens/*.yaml or specs/*.yaml first.',
    appOwns: 'Domain-specific components kept outside Primer’s core registry.',
    example: 'Adding @acme/expense-status in your own organization registry.',
  },
];

interface PartTrace {
  id: string;
  label: string;
  component: string;
  role: string;
  lightPrimitive: string;
  darkPrimitive: string;
}

const PART_TRACES: PartTrace[] = [
  {
    id: 'button-fill',
    label: 'Button fill',
    component: 'Button (default)',
    role: 'color.accent.fill',
    lightPrimitive: 'palette.orange.600',
    darkPrimitive: 'palette.orange.600',
  },
  {
    id: 'body-copy',
    label: 'Body copy',
    component: 'Paragraph / row title',
    role: 'color.text.base',
    lightPrimitive: 'palette.neutral.ink-light',
    darkPrimitive: 'palette.neutral.ink-dark',
  },
  {
    id: 'canvas',
    label: 'Canvas',
    component: 'Main working panel',
    role: 'color.background.base',
    lightPrimitive: 'palette.white',
    darkPrimitive: 'palette.neutral.925',
  },
  {
    id: 'focus-ring',
    label: 'Focus ring',
    component: ':focus-visible outline',
    role: 'color.focus',
    lightPrimitive: 'palette.orange.800',
    darkPrimitive: 'palette.orange.300',
  },
  {
    id: 'error-border',
    label: 'Error border',
    component: 'Input[aria-invalid="true"]',
    role: 'color.critical.base',
    lightPrimitive: 'palette.red.700',
    darkPrimitive: 'palette.red.300',
  },
];

const tokenByName = new Map(contract.tokens.map(token => [token.name, token]));
const lightMap = themes.light as Record<string, string | number | number[]>;
const darkMap = themes.dark as Record<string, string | number | number[]>;

export function TokenChainLab() {
  const [ownership, setOwnership] = useState<OwnershipMode>('standard');
  const [partId, setPartId] = useState<string>('button-fill');

  const mode = OWNERSHIP_MODES.find(item => item.id === ownership) ?? OWNERSHIP_MODES[0];
  const part = PART_TRACES.find(item => item.id === partId) ?? PART_TRACES[0];
  const tokenMeta = tokenByName.get(part.role);
  const cssVar = tokenMeta?.css ?? `--primer-${part.role.replace(/\./g, '-')}`;
  const lightHex = String(lightMap[part.role] ?? lightMap[part.lightPrimitive] ?? '');
  const darkHex = String(darkMap[part.role] ?? darkMap[part.darkPrimitive] ?? '');

  return (
    <section className="lp-lab" aria-label="Token chain and ownership explorer">
      <div className="lp-lab-bar">
        <div className="lp-seg" role="group" aria-label="Ownership model">
          {OWNERSHIP_MODES.map(item => (
            <button
              key={item.id}
              type="button"
              aria-pressed={ownership === item.id}
              onClick={() => setOwnership(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <span className="lp-pill">{mode.label} recipe</span>
      </div>

      <div className="lp-lab-body">
        <div className="tc-ownership">
          <div>
            <p className="tc-col-title">Primer owns</p>
            <p className="tc-col-text">{mode.primerOwns}</p>
          </div>
          <div>
            <p className="tc-col-title">Your app owns</p>
            <p className="tc-col-text">{mode.appOwns}</p>
          </div>
        </div>
        <p className="pat-output" style={{ margin: 0 }}>
          <strong>Example:</strong> {mode.example}
        </p>

        <div className="tc-parts" role="group" aria-label="Component parts">
          {PART_TRACES.map(item => (
            <button
              key={item.id}
              type="button"
              className="tc-part-btn"
              aria-pressed={partId === item.id}
              onClick={() => setPartId(item.id)}
            >
              <span
                className="tc-chip"
                style={{ background: String(darkMap[item.role] ?? 'var(--primer-color-accent-fill)') }}
                aria-hidden="true"
              />
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        <div className="tc-chain" aria-live="polite">
          <div className="tc-node">
            <span className="tc-node-kind">Component part</span>
            <span className="tc-node-value">{part.component}</span>
            <span className="lp-subtle" style={{ fontSize: '12px' }}>{part.label}</span>
          </div>

          <span className="tc-arrow"><ArrowRightIcon size={16} /></span>

          <div className="tc-node">
            <span className="tc-node-kind">Semantic role (public API)</span>
            <span className="tc-node-value lp-mono">{cssVar}</span>
            <span className="lp-subtle lp-mono" style={{ fontSize: '12px' }}>{part.role}</span>
          </div>

          <span className="tc-arrow"><ArrowRightIcon size={16} /></span>

          <div className="tc-node">
            <span className="tc-node-kind">Resolved primitives (themes.json)</span>
            <div className="tc-swatch-pair">
              <span className="tc-swatch-row">
                <span className="tc-chip" style={{ background: lightHex }} aria-hidden="true" />
                <span>Light {lightHex}</span>
              </span>
              <span className="tc-swatch-row">
                <span className="tc-chip" style={{ background: darkHex }} aria-hidden="true" />
                <span>Dark {darkHex}</span>
              </span>
            </div>
            <span className="lp-subtle lp-mono" style={{ fontSize: '11px' }}>
              {part.lightPrimitive === part.darkPrimitive
                ? part.lightPrimitive
                : `${part.lightPrimitive} / ${part.darkPrimitive}`}
            </span>
          </div>
        </div>
      </div>

      {tokenMeta && 'use' in tokenMeta && tokenMeta.use && (
        <div className="lp-lab-foot">
          <span className="lp-muted" style={{ fontSize: 'var(--primer-font-size-small-100)' }}>
            Contract note: {String(tokenMeta.use)}
          </span>
        </div>
      )}
    </section>
  );
}

export function HardcodedVsSemantic({ variant }: { variant: 'do' | 'dont' }) {
  const [previewTheme, setPreviewTheme] = useState<'dark' | 'light'>('dark');

  if (variant === 'do') {
    return (
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 'var(--primer-space-small-200)' }}>
        <button
          type="button"
          className="primer-button primer-button-outline primer-button-small"
          style={{ alignSelf: 'flex-start' }}
          onClick={() => setPreviewTheme(t => (t === 'dark' ? 'light' : 'dark'))}
        >
          Preview in {previewTheme === 'dark' ? 'light' : 'dark'} mode
        </button>
        <div className="raw-demo-box is-semantic" data-primer-theme={previewTheme}>
          <strong style={{ fontSize: 'var(--primer-font-size-base)' }}>Invoice #1042</strong>
          <span style={{ fontSize: 'var(--primer-font-size-small-100)', color: 'var(--primer-color-text-subdued)' }}>
            Uses <code>var(--primer-color-background-base)</code> &amp; <code>var(--primer-color-text-base)</code>.
          </span>
          <button type="button" className="primer-button primer-button-small" style={{ alignSelf: 'flex-start' }}>
            Approve
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 'var(--primer-space-small-200)' }}>
      <button
        type="button"
        className="primer-button primer-button-outline primer-button-small"
        style={{ alignSelf: 'flex-start' }}
        onClick={() => setPreviewTheme(t => (t === 'dark' ? 'light' : 'dark'))}
      >
        Preview in {previewTheme === 'dark' ? 'light' : 'dark'} mode
      </button>
      <div
        className={`raw-demo-box ${previewTheme === 'dark' ? 'is-hardcoded' : 'is-hardcoded-light'}`}
        data-intentional-contrast-failure="true"
        aria-label={
          previewTheme === 'dark'
            ? 'Intentional failing contrast specimen: #15171d text on #111110 background (1.05:1)'
            : 'Intentional failing contrast specimen: #f7f6f3 text on #ffffff background (1.08:1)'
        }
      >
        <strong style={{ fontSize: 'var(--primer-font-size-base)' }}>Invoice #1042</strong>
        <span style={{ fontSize: 'var(--primer-font-size-small-100)' }}>
          Hardcoded hex ignores theme contrast and vivid orange fails white text contrast.
        </span>
        <button type="button" className="raw-btn-bad">
          Approve
        </button>
      </div>
      <span className="lp-muted lp-tabular" style={{ fontSize: 'var(--primer-font-size-small-100)' }}>
        Intentional contrast failure: {previewTheme === 'dark' ? '1.05:1' : '1.08:1'} text · 2.85:1 button (fails 4.5:1).
      </span>
    </div>
  );
}
