import { useState } from 'react';
import { CopyValueButton } from './CopyValueButton';
import type { TypeTokenItem } from './foundations-data';

interface TypeStudioProps {
  families: Array<{ id: string; label: string; css: string; value: string }>;
  sizes: TypeTokenItem[];
  weights: TypeTokenItem[];
  lineHeights: TypeTokenItem[];
  letterSpacings: TypeTokenItem[];
}

interface RolePreset {
  id: string;
  label: string;
  size: string;
  weight: string;
  lineHeight: string;
  tracking: string;
}

const PRESETS: RolePreset[] = [
  { id: 'display', label: 'Display', size: 'font.size.large-300', weight: 'font.weight.display', lineHeight: 'font.lineHeight.display', tracking: 'font.letterSpacing.display' },
  { id: 'heading', label: 'Heading', size: 'font.size.large-200', weight: 'font.weight.bold', lineHeight: 'font.lineHeight.heading', tracking: 'font.letterSpacing.heading' },
  { id: 'title', label: 'Title', size: 'font.size.large-100', weight: 'font.weight.bold', lineHeight: 'font.lineHeight.heading', tracking: 'font.letterSpacing.title' },
  { id: 'reading', label: 'Reading', size: 'font.reading-size', weight: 'font.weight.regular', lineHeight: 'font.lineHeight.body', tracking: 'normal' },
  { id: 'body', label: 'Body', size: 'font.size.base', weight: 'font.weight.regular', lineHeight: 'font.lineHeight.body', tracking: 'normal' },
  { id: 'small', label: 'Small', size: 'font.size.small-100', weight: 'font.weight.regular', lineHeight: 'font.lineHeight.small', tracking: 'normal' },
];

const DEFAULT_HEADING = 'Quarterly travel expenses';
const DEFAULT_BODY =
  'Primer pairs Geist with a restrained scale, tight negative tracking on headings, and tabular numerals anywhere amounts line up in columns.';

const EXPENSE_ROWS = [
  { item: 'Rail pass · Kyoto', meta: '2026-04-02 · Verified', amount: '$1,111.11' },
  { item: 'Conference venue deposit', meta: '2026-04-05 · Pending', amount: '$8,888.88' },
  { item: 'Team dinner · Shinjuku', meta: '2026-04-09 · Verified', amount: '$429.00' },
  { item: 'Lodging · 14 nights', meta: '2026-04-14 · Reimbursed', amount: '$12,040.50' },
];

const LADDER_DEFAULTS: Record<string, { weight: number; lineHeight: number; tracking: string; sample: string }> = {
  'font.size.large-300': { weight: 800, lineHeight: 1, tracking: '-0.03em', sample: 'Display title' },
  'font.size.large-200': { weight: 600, lineHeight: 1.15, tracking: '-0.03em', sample: 'Section heading' },
  'font.size.large-100': { weight: 600, lineHeight: 1.15, tracking: '-0.02em', sample: 'Card or panel title' },
  'font.reading-size': { weight: 400, lineHeight: 1.5, tracking: '0em', sample: 'Long-form reading copy keeps a calm 17px measure.' },
  'font.size.base': { weight: 400, lineHeight: 1.5, tracking: '0em', sample: 'Primary interface text for rows, labels, and controls.' },
  'font.size.small-100': { weight: 400, lineHeight: 1.4, tracking: '0em', sample: 'Supporting metadata and compact table headers.' },
};

function shortTokenName(name: string): string {
  return name.replace(/^font\.(size|weight|lineHeight|letterSpacing)\./, '').replace(/^font\./, '');
}

export function TypeStudio({
  families,
  sizes,
  weights,
  lineHeights,
  letterSpacings,
}: TypeStudioProps) {
  const [familyId, setFamilyId] = useState(families[0].id);
  const [sizeName, setSizeName] = useState('font.size.large-200');
  const [weightName, setWeightName] = useState('font.page-weight');
  const [lineHeightName, setLineHeightName] = useState('font.lineHeight.heading');
  const [trackingName, setTrackingName] = useState('font.letterSpacing.heading');
  const [measure, setMeasure] = useState(66);
  const [headingText, setHeadingText] = useState(DEFAULT_HEADING);
  const [bodyText, setBodyText] = useState(DEFAULT_BODY);
  const [status, setStatus] = useState('');

  const family = families.find(item => item.id === familyId) ?? families[0];
  const size = sizes.find(item => item.name === sizeName) ?? sizes[0];
  const weight = weights.find(item => item.name === weightName) ?? weights[0];
  const lineHeight = lineHeights.find(item => item.name === lineHeightName) ?? lineHeights[0];
  const tracking = letterSpacings.find(item => item.name === trackingName);

  function applyPreset(preset: RolePreset) {
    setSizeName(preset.size);
    setWeightName(preset.weight);
    setLineHeightName(preset.lineHeight);
    setTrackingName(preset.tracking);
    setStatus(`Loaded ${preset.label} preset.`);
  }

  function resetSample() {
    setFamilyId(families[0].id);
    setSizeName('font.size.large-200');
    setWeightName('font.page-weight');
    setLineHeightName('font.lineHeight.heading');
    setTrackingName('font.letterSpacing.heading');
    setMeasure(66);
    setHeadingText(DEFAULT_HEADING);
    setBodyText(DEFAULT_BODY);
    setStatus('Reset typography controls.');
  }

  const activePreset = PRESETS.find(
    preset =>
      preset.size === sizeName &&
      preset.weight === weightName &&
      preset.lineHeight === lineHeightName &&
      preset.tracking === trackingName,
  );

  return (
    <div className="fnd-studio">
      <section className="fnd-section" aria-label="Typography studio controls">
        <div className="fnd-controls-bar">
          <div className="fnd-segmented" role="group" aria-label="Font family">
            {families.map(option => (
              <button
                key={option.id}
                type="button"
                className="fnd-seg-btn"
                aria-pressed={familyId === option.id}
                onClick={() => setFamilyId(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div className="fnd-segmented" role="group" aria-label="Role presets">
            {PRESETS.map(preset => (
              <button
                key={preset.id}
                type="button"
                className="fnd-seg-btn"
                aria-pressed={activePreset?.id === preset.id}
                onClick={() => applyPreset(preset)}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="primer-button primer-button-ghost primer-button-small"
            onClick={resetSample}
          >
            Reset
          </button>
        </div>

        <div className="fnd-field-grid">
          <div className="primer-field">
            <label htmlFor="type-size">Size token</label>
            <select
              id="type-size"
              className="primer-input primer-select"
              value={sizeName}
              onChange={event => setSizeName(event.target.value)}
            >
              {sizes.map(token => (
                <option key={token.name} value={token.name}>
                  {shortTokenName(token.name)} · {token.value}
                </option>
              ))}
            </select>
          </div>

          <div className="primer-field">
            <label htmlFor="type-weight">Weight token</label>
            <select
              id="type-weight"
              className="primer-input primer-select"
              value={weightName}
              onChange={event => setWeightName(event.target.value)}
            >
              {weights.map(token => (
                <option key={token.name} value={token.name}>
                  {shortTokenName(token.name)} · {token.value}
                </option>
              ))}
            </select>
          </div>

          <div className="primer-field">
            <label htmlFor="type-lh">Line height</label>
            <select
              id="type-lh"
              className="primer-input primer-select"
              value={lineHeightName}
              onChange={event => setLineHeightName(event.target.value)}
            >
              {lineHeights.map(token => (
                <option key={token.name} value={token.name}>
                  {shortTokenName(token.name)} · {token.value}
                </option>
              ))}
            </select>
          </div>

          <div className="primer-field">
            <label htmlFor="type-tracking">Letter spacing</label>
            <select
              id="type-tracking"
              className="primer-input primer-select"
              value={trackingName}
              onChange={event => setTrackingName(event.target.value)}
            >
              <option value="normal">normal · 0em</option>
              {letterSpacings.map(token => (
                <option key={token.name} value={token.name}>
                  {shortTokenName(token.name)} · {token.value}
                </option>
              ))}
            </select>
          </div>

          <div className="primer-field">
            <label htmlFor="type-measure">Measure: {measure}ch</label>
            <input
              id="type-measure"
              type="range"
              min={48}
              max={75}
              value={measure}
              className="fnd-range"
              onChange={event => setMeasure(Number(event.target.value))}
            />
          </div>
        </div>

        <div className="fnd-field-grid fnd-field-grid-sample">
          <div className="primer-field">
            <label htmlFor="type-heading-input">Sample heading</label>
            <input
              id="type-heading-input"
              type="text"
              className="primer-input"
              value={headingText}
              onChange={event => setHeadingText(event.target.value)}
            />
          </div>
          <div className="primer-field">
            <label htmlFor="type-body-input">Sample paragraph</label>
            <textarea
              id="type-body-input"
              rows={2}
              className="primer-input"
              value={bodyText}
              onChange={event => setBodyText(event.target.value)}
            />
          </div>
        </div>

        <div className="fnd-type-stage" style={{ fontFamily: family.css }}>
          <div className="fnd-type-sample-copy" style={{ maxWidth: `${measure}ch` }}>
            <p
              className="fnd-type-sample-heading"
              style={{
                fontSize: `var(${size.css})`,
                fontWeight: `var(${weight.css})`,
                lineHeight: `var(${lineHeight.css})`,
                letterSpacing: tracking ? `var(${tracking.css})` : '0em',
              }}
            >
              {headingText || DEFAULT_HEADING}
            </p>
            <p
              className="fnd-type-sample-body"
              style={{
                fontSize: 'var(--primer-font-reading-size)',
                lineHeight: 'var(--primer-font-line-height-body)',
              }}
            >
              {bodyText || DEFAULT_BODY}
            </p>
          </div>

          <ul className="fnd-expense-list" aria-label="Tabular numeral expense sample">
            {EXPENSE_ROWS.map(row => (
              <li key={row.item} className="fnd-expense-row">
                <span>
                  {row.item}
                  <span className="fnd-expense-meta">{row.meta}</span>
                </span>
                <span className="fnd-expense-amount fnd-num-tab">{row.amount}</span>
              </li>
            ))}
          </ul>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--primer-space-small-100)' }}>
            <CopyValueButton
              text={`font-family: ${family.css};\nfont-size: var(${size.css});\nfont-weight: var(${weight.css});\nline-height: var(${lineHeight.css});\nletter-spacing: ${tracking ? `var(${tracking.css})` : '0em'};\nmax-width: ${measure}ch;`}
              label="Copy CSS"
              ariaLabel="Copy current typography CSS rules"
              onCopied={setStatus}
            />
            <span className="fnd-status-inline" role="status" aria-live="polite">
              {status || `${size.value} / ${weight.value} / LH ${lineHeight.value} / ${tracking ? tracking.value : '0em'} / ${measure}ch`}
            </span>
          </div>
        </div>
      </section>

      <section className="fnd-section" aria-labelledby="type-ladder-heading">
        <div className="fnd-section-head">
          <div>
            <h2 id="type-ladder-heading">Scale ladder</h2>
            <p className="fnd-hint">Select any step to load it into the stage above.</p>
          </div>
        </div>

        <div className="fnd-scale-ladder">
          {sizes.map(token => {
            const spec = LADDER_DEFAULTS[token.name] ?? { weight: 400, lineHeight: 1.5, tracking: '0em', sample: token.name };
            const isActive = sizeName === token.name;
            return (
              <div key={token.name} className="fnd-scale-row">
                <button
                  type="button"
                  className="fnd-scale-preview"
                  aria-pressed={isActive}
                  onClick={() => {
                    setSizeName(token.name);
                    setStatus(`Selected ${token.name} (${token.value}).`);
                  }}
                >
                  <span
                    style={{
                      fontFamily: family.css,
                      fontSize: `var(${token.css})`,
                      fontWeight: spec.weight,
                      lineHeight: spec.lineHeight,
                      letterSpacing: spec.tracking,
                    }}
                  >
                    {spec.sample}
                  </span>
                </button>
                <span className="fnd-scale-meta">
                  {token.value} · w{spec.weight} · {spec.tracking}
                </span>
                <CopyValueButton
                  text={`var(${token.css})`}
                  label="Copy var"
                  ariaLabel={`Copy CSS variable for ${token.name}`}
                  onCopied={setStatus}
                />
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
