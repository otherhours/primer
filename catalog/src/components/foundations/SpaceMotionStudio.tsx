import { useEffect, useRef, useState } from 'react';
import { CopyValueButton } from './CopyValueButton';
import type {
  MotionDurationItem,
  MotionEasingItem,
  RadiusTokenItem,
  SpaceTokenItem,
} from './foundations-data';

interface SpaceMotionStudioProps {
  space: SpaceTokenItem[];
  terminalSpace: Array<{ name: string; cells: number }>;
  terminalWidths: Array<{ name: string; cells: number }>;
  radii: RadiusTokenItem[];
  focusRing: { width: string; offset: string };
  opacities: Array<{ name: string; css: string; light: number; dark: number; themed: boolean }>;
  durations: MotionDurationItem[];
  easings: MotionEasingItem[];
}

function BezierCurve({
  easing,
  isSelected,
}: {
  easing: MotionEasingItem;
  isSelected: boolean;
}) {
  const [x1, y1, x2, y2] = easing.tuple;
  // Map unit square [0..1] onto SVG coords with vertical headroom for overshoot (y > 1).
  const ox = 24;
  const oy = 128;
  const size = 96;
  const mapX = (x: number) => ox + x * size;
  const mapY = (y: number) => oy - y * size;
  const d = `M ${mapX(0)} ${mapY(0)} C ${mapX(x1)} ${mapY(y1)}, ${mapX(x2)} ${mapY(y2)}, ${mapX(1)} ${mapY(1)}`;
  return (
    <g>
      <path
        d={d}
        fill="none"
        stroke={isSelected ? 'currentColor' : 'var(--primer-color-border-base)'}
        strokeWidth={isSelected ? 2.5 : 1.25}
        strokeDasharray={isSelected ? undefined : '4 3'}
      />
      {isSelected && (
        <>
          <line x1={mapX(0)} y1={mapY(0)} x2={mapX(x1)} y2={mapY(y1)} stroke="var(--primer-color-border-base)" strokeWidth="1" />
          <line x1={mapX(1)} y1={mapY(1)} x2={mapX(x2)} y2={mapY(y2)} stroke="var(--primer-color-border-base)" strokeWidth="1" />
          <circle cx={mapX(x1)} cy={mapY(y1)} r="3.5" fill="currentColor" />
          <circle cx={mapX(x2)} cy={mapY(y2)} r="3.5" fill="currentColor" />
        </>
      )}
    </g>
  );
}

export function SpaceMotionStudio({
  space,
  terminalSpace,
  terminalWidths,
  radii,
  focusRing,
  opacities,
  durations,
  easings,
}: SpaceMotionStudioProps) {
  const [selectedRadiusName, setSelectedRadiusName] = useState('shell-radius.panel');
  const [easingName, setEasingName] = useState('motion.easing.base');
  const [activeDurationName, setActiveDurationName] = useState('motion.duration.base');
  const [atEnd, setAtEnd] = useState(false);
  const [simulateReduced, setSimulateReduced] = useState(false);
  const [systemReduced, setSystemReduced] = useState(false);
  const [travelPx, setTravelPx] = useState(240);
  const [status, setStatus] = useState('');
  const firstRailRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setSystemReduced(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setSystemReduced(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const rail = firstRailRef.current;
    if (!rail || typeof ResizeObserver === 'undefined') return;
    const update = () => {
      // Inner track width minus 20px puck minus 8px total padding/border.
      setTravelPx(Math.max(40, Math.floor(rail.clientWidth - 28)));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(rail);
    return () => observer.disconnect();
  }, []);

  const selectedRadius = radii.find(item => item.name === selectedRadiusName) ?? radii[0];
  const activeEasing = easings.find(item => item.name === easingName) ?? easings[0];
  const activeDuration = durations.find(item => item.name === activeDurationName) ?? durations[0];
  const reduced = systemReduced || simulateReduced;

  function playMotion() {
    setAtEnd(prev => !prev);
    setStatus(
      reduced
        ? 'Reduced motion active: puck snapped immediately with 0ms transition.'
        : `Playing ${activeDuration.value} with ${activeEasing.name}.`,
    );
  }

  return (
    <div className="fnd-studio">
      <section className="fnd-section" aria-labelledby="spacing-ruler-heading">
        <div className="fnd-section-head">
          <div>
            <h2 id="spacing-ruler-heading">Spacing ruler</h2>
            <p className="fnd-hint">Web steps ascend in px; terminal layouts reuse the same cadence in character cells.</p>
          </div>
          <span className="fnd-status-inline" role="status" aria-live="polite">{status}</span>
        </div>

        <div className="fnd-ruler-list">
          {space.map(token => (
            <div key={token.name} className="fnd-ruler-row">
              <code>{token.name}</code>
              <span className="fnd-ruler-px">{token.value}</span>
              <div className="fnd-ruler-bar-track" aria-hidden="true">
                <span
                  className="fnd-ruler-bar"
                  style={{ width: `min(100%, ${Math.max(token.px * 4, token.px === 0 ? 2 : 0)}px)` }}
                />
              </div>
              <CopyValueButton
                text={`var(${token.css})`}
                label="Copy var"
                ariaLabel={`Copy CSS variable for ${token.name}`}
                onCopied={setStatus}
              />
            </div>
          ))}
        </div>

        <div className="fnd-cell-grid" aria-label="Terminal cell spacing">
          {terminalSpace.map(item => (
            <div key={item.name} className="fnd-cell-sample">
              <div className="fnd-cell-strip" aria-hidden="true">
                <span className="fnd-cell-box">A</span>
                {Array.from({ length: item.cells }).map((_, idx) => (
                  <span
                    key={idx}
                    style={{
                      display: 'inline-block',
                      width: '22px',
                      height: '24px',
                      borderBlock: '1px dashed var(--primer-color-border-base)',
                    }}
                  />
                ))}
                <span className="fnd-cell-box">B</span>
              </div>
              <span className="fnd-hint">
                <code>{item.name}</code> · {item.cells} {item.cells === 1 ? 'cell' : 'cells'}
              </span>
            </div>
          ))}
          <div className="fnd-cell-sample">
            <span className="fnd-hint">
              Terminal widths: {terminalWidths.map(w => `${w.name} (${w.cells} cols)`).join(' · ')}
            </span>
          </div>
        </div>
      </section>

      <section className="fnd-section" aria-labelledby="radius-tester-heading">
        <div className="fnd-section-head">
          <div>
            <h2 id="radius-tester-heading">Corner radius tester</h2>
            <p className="fnd-hint">Compare fixed component radii with adaptive shell radii.</p>
          </div>
          <CopyValueButton
            text={`var(${selectedRadius.css})`}
            label="Copy var"
            ariaLabel={`Copy CSS variable for ${selectedRadius.name}`}
            onCopied={setStatus}
          />
        </div>

        <div className="fnd-radius-grid" role="group" aria-label="Radius tokens">
          {radii.map(token => (
            <button
              key={token.name}
              type="button"
              className="fnd-radius-btn"
              aria-pressed={selectedRadiusName === token.name}
              onClick={() => {
                setSelectedRadiusName(token.name);
                setStatus(`Testing ${token.name}.`);
              }}
            >
              <span
                className="fnd-radius-shape"
                style={{ borderRadius: `var(${token.css})` }}
                aria-hidden="true"
              />
              <code style={{ fontFamily: 'var(--primer-font-mono)', fontSize: '12px' }}>{token.name}</code>
              <span className="fnd-hint">
                {token.themed ? `Dark ${token.dark} · Light ${token.light}` : token.dark}
              </span>
            </button>
          ))}
        </div>

        <div className="fnd-radius-stage">
          <div
            className="fnd-radius-mock"
            style={{ borderRadius: `var(${selectedRadius.css})` }}
          >
            <div>
              <strong>{selectedRadius.name}</strong>
              <p className="fnd-hint">
                {selectedRadius.themed
                  ? `Adapts automatically: ${selectedRadius.dark} in dark, ${selectedRadius.light} in light.`
                  : `Fixed at ${selectedRadius.dark} across both themes.`}
              </p>
            </div>
            <button
              type="button"
              className="primer-button primer-button-small"
              style={{ borderRadius: `var(${selectedRadius.css})` }}
              onClick={() => setStatus(`Button and panel both use var(${selectedRadius.css}).`)}
            >
              Action button
            </button>
          </div>
        </div>
      </section>

      <section className="fnd-section" aria-labelledby="focus-opacity-heading">
        <div className="fnd-section-head">
          <h2 id="focus-opacity-heading">Focus ring &amp; opacity</h2>
        </div>

        <div className="fnd-opacity-row">
          <div className="fnd-opacity-sample">
            <div className="fnd-opacity-surface">
              <button
                type="button"
                className="primer-button primer-button-outline primer-button-small"
                style={{
                  outline: `var(--primer-focus-ring-width) solid var(--primer-color-focus)`,
                  outlineOffset: `var(--primer-focus-ring-offset)`,
                }}
                onClick={() => setStatus(`Focus ring: width ${focusRing.width}, offset ${focusRing.offset}.`)}
              >
                Focused state
              </button>
            </div>
            <span className="fnd-hint">
              <code>focus-ring.width</code> {focusRing.width} · <code>offset</code> {focusRing.offset}
            </span>
          </div>

          {opacities.map(token => (
            <div key={token.name} className="fnd-opacity-sample">
              <div className="fnd-opacity-surface">
                <span
                  className="fnd-opacity-layer"
                  style={{ opacity: `var(${token.css})` }}
                  aria-hidden="true"
                />
                <span className="fnd-opacity-text">
                  {token.themed ? `D ${token.dark} / L ${token.light}` : token.dark}
                </span>
              </div>
              <span className="fnd-hint">
                <code>{token.name}</code>
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="fnd-section" aria-labelledby="motion-playground-heading">
        <div className="fnd-section-head">
          <div>
            <h2 id="motion-playground-heading">Motion playground</h2>
            <p className="fnd-hint">Compare duration tokens and easing curves with live reduced-motion simulation.</p>
          </div>
        </div>

        <div className="fnd-controls-bar">
          <button type="button" className="primer-button primer-button-small" onClick={playMotion}>
            {atEnd ? 'Play back' : 'Play transition'}
          </button>

          <div className="fnd-segmented" role="group" aria-label="Easing curve">
            {easings.map(curve => (
              <button
                key={curve.name}
                type="button"
                className="fnd-seg-btn"
                aria-pressed={easingName === curve.name}
                onClick={() => setEasingName(curve.name)}
              >
                {curve.name.replace('motion.easing.', '')}
              </button>
            ))}
          </div>

          <label className="fnd-checkbox-label">
            <input
              type="checkbox"
              checked={simulateReduced}
              onChange={event => setSimulateReduced(event.target.checked)}
            />
            Simulate reduced motion
          </label>
        </div>

        <div className="fnd-motion-panel">
          <div className="fnd-track-list">
            {durations.map((duration, index) => (
              <div key={duration.name} className="fnd-track-row">
                <div className="fnd-track-meta">
                  <button
                    type="button"
                    className={`fnd-track-label-btn${activeDurationName === duration.name ? ' is-active' : ''}`}
                    onClick={() => setActiveDurationName(duration.name)}
                  >
                    <code>{duration.name}</code>
                  </button>
                  <span className="fnd-hint">
                    {reduced ? '0ms (reduced)' : duration.value}
                  </span>
                </div>
                <div
                  ref={index === 0 ? firstRailRef : undefined}
                  className="fnd-track-rail"
                  style={{ '--track-travel': `${travelPx}px` } as React.CSSProperties}
                  aria-hidden="true"
                >
                  <span
                    className={`fnd-track-puck${atEnd ? ' is-at-end' : ''}`}
                    style={{
                      transitionProperty: reduced ? 'none' : 'transform',
                      transitionDuration: reduced ? '0ms' : `var(${duration.css})`,
                      transitionTimingFunction: activeEasing.cssValue,
                    }}
                  />
                </div>
              </div>
            ))}
            {systemReduced && (
              <p className="fnd-hint">
                System <code>prefers-reduced-motion: reduce</code> is active and overrides animation.
              </p>
            )}
          </div>

          <div className="fnd-curve-box">
            <svg className="fnd-curve-svg" viewBox="0 0 144 160" role="img" aria-label={`Cubic bezier curve for ${activeEasing.name}`}>
              <rect x="24" y="32" width="96" height="96" fill="none" stroke="var(--primer-color-border-subdued)" strokeWidth="1" />
              <line x1="24" y1="128" x2="120" y2="32" stroke="var(--primer-color-border-subdued)" strokeDasharray="2 3" strokeWidth="1" />
              {easings.map(curve => (
                <BezierCurve key={curve.name} easing={curve} isSelected={curve.name === easingName} />
              ))}
              <circle cx="24" cy="128" r="3" fill="var(--primer-color-text-subdued)" />
              <circle cx="120" cy="32" r="3" fill="var(--primer-color-text-subdued)" />
            </svg>
            <code style={{ fontFamily: 'var(--primer-font-mono)', fontSize: '11px', color: 'var(--primer-color-text-subdued)' }}>
              {activeEasing.cssValue}
            </code>
            <p className="fnd-hint" style={{ textAlign: 'center' }}>{activeEasing.note}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
