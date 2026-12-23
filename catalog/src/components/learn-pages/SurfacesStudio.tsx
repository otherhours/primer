import { useRef, useState } from 'react';
import themes from '../../../../dist/themes.json';
import { MenuIcon, MoonIcon, SunIcon } from './icons';
import './learn-pages.css';

type LayoutMode = 'workspace' | 'inbox' | 'reading' | 'open-canvas';
type WidthPreset = '1080' | '860' | '390';

const lightMap = themes.light as Record<string, string | number>;
const darkMap = themes.dark as Record<string, string | number>;

const LAYOUT_MODES: { id: LayoutMode; label: string; title: string }[] = [
  { id: 'workspace', label: 'Workspace', title: 'Travel expenses' },
  { id: 'inbox', label: 'Inbox', title: 'Review queue' },
  { id: 'reading', label: 'Reading', title: 'Expense policy' },
  { id: 'open-canvas', label: 'Open canvas', title: 'Desktop overview' },
];

const WIDTH_PRESETS: { id: WidthPreset; label: string }[] = [
  { id: '1080', label: '1080px Desktop' },
  { id: '860', label: '860px Drawer' },
  { id: '390', label: '390px Phone' },
];

export function SurfacesStudio() {
  const [theme, setTheme] = useState<'dark' | 'light'>('light');
  const [layout, setLayout] = useState<LayoutMode>('workspace');
  const [width, setWidth] = useState<WidthPreset>('1080');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  const isNarrow = width === '860' || width === '390';
  const isPhone = width === '390';
  const isOpenCanvas = layout === 'open-canvas';
  const activeTokens = theme === 'dark' ? darkMap : lightMap;
  const activeMode = LAYOUT_MODES.find(m => m.id === layout) ?? LAYOUT_MODES[0];

  const shellRadius = String(activeTokens['shell-radius.panel']);
  const shellGap = String(activeTokens['workspace.shell-gap']);
  const titleSize = isPhone
    ? String(activeTokens['workspace.title-mobile'])
    : String(activeTokens['workspace.title-desktop']);
  const artDims = isPhone
    ? `${activeTokens['workspace.phone-art-width']} × ${activeTokens['workspace.phone-art-height']}`
    : `${activeTokens['workspace.desktop-art']} × ${activeTokens['workspace.desktop-art']}`;

  function closeDrawer() {
    setDrawerOpen(false);
    requestAnimationFrame(() => menuBtnRef.current?.focus());
  }

  return (
    <section className="lp-lab" aria-label="Surfaces and layout studio">
      <div className="lp-lab-bar">
        <div className="lp-seg" role="group" aria-label="Layout mode">
          {LAYOUT_MODES.map(item => (
            <button
              key={item.id}
              type="button"
              aria-pressed={layout === item.id}
              onClick={() => setLayout(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="hp-theme-btn"
          onClick={() => setTheme(t => (t === 'dark' ? 'light' : 'dark'))}
          aria-label={`Studio theme: ${theme}. Switch to ${theme === 'dark' ? 'light' : 'dark'}.`}
        >
          {theme === 'light' ? <SunIcon /> : <MoonIcon />}
          <span>{theme === 'light' ? 'Light' : 'Dark'}</span>
        </button>
      </div>

      <div className="lp-lab-bar" style={{ background: 'var(--primer-color-background-base)' }}>
        <div className="lp-seg" role="group" aria-label="Viewport width preset">
          {WIDTH_PRESETS.map(preset => (
            <button
              key={preset.id}
              type="button"
              aria-pressed={width === preset.id}
              onClick={() => {
                setWidth(preset.id);
                if (preset.id === '1080') setDrawerOpen(false);
              }}
            >
              {preset.label}
            </button>
          ))}
        </div>
        <span className="lp-pill lp-tabular">
          {isNarrow ? 'Drawer nav active' : 'Persistent sidebar'}
        </span>
      </div>

      <div className="ss-stage-wrap">
        <div className="ss-frame" data-width={width} data-primer-theme={theme}>
          <div
            className={`ss-shell${isNarrow ? ' is-narrow' : ''}${isPhone ? ' is-phone' : ''}${isOpenCanvas ? ' is-open-canvas' : ''}`}
            onKeyDown={event => {
              if (event.key === 'Escape' && drawerOpen) {
                event.stopPropagation();
                closeDrawer();
              }
            }}
          >
            {!isNarrow && (
              <nav className="ss-sidebar" aria-label="Studio navigation">
                <div className="ss-nav-item is-current">Overview</div>
                <div className="ss-nav-item">Expenses</div>
                <div className="ss-nav-item">Policies</div>
                <div className="ss-nav-item">Members</div>
              </nav>
            )}

            <div className="ss-main">
              {isNarrow && (
                <button
                  ref={menuBtnRef}
                  type="button"
                  className="primer-button primer-button-outline primer-button-small"
                  style={{ alignSelf: 'flex-start' }}
                  aria-expanded={drawerOpen}
                  onClick={() => setDrawerOpen(true)}
                >
                  <MenuIcon size={15} />
                  <span>Menu</span>
                </button>
              )}

              {layout === 'reading' ? (
                <>
                  <div className="ss-folio">
                    <div className="ss-folio-art" aria-hidden="true" />
                    <div style={{ display: 'grid', gap: '6px', minWidth: 0 }}>
                      <h3 className="ss-folio-title">{activeMode.title}</h3>
                      <span className="lp-muted" style={{ fontSize: 'var(--primer-font-size-small-100)' }}>
                        Measure capped at 660px · folio art collapses at 640px.
                      </span>
                    </div>
                  </div>
                  <p style={{ margin: 0, maxWidth: '58ch', fontSize: '15px', lineHeight: 1.55 }}>
                    Receipts over $25 require a merchant name and cost center before Friday review.
                    Reading surfaces step up to 17px body copy without shrinking controls.
                  </p>
                </>
              ) : (
                <>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                    <h3 className="ss-folio-title" style={{ fontSize: isPhone ? '27px' : '30px' }}>
                      {activeMode.title}
                    </h3>
                    {layout === 'workspace' && (
                      <span className="primer-button primer-button-small" style={{ pointerEvents: 'none' }}>
                        New expense
                      </span>
                    )}
                  </div>

                  <div>
                    <div className="ss-list-row">
                      <span>Central Station</span>
                      <span>−$67.50</span>
                    </div>
                    <div className="ss-list-row">
                      <span>Harbor Hotel</span>
                      <span>−$214.00</span>
                    </div>
                    <div className="ss-list-row" style={{ borderBottom: layout === 'inbox' ? undefined : 0 }}>
                      <span>Airport shuttle</span>
                      <span>−$42.00</span>
                    </div>
                  </div>
                </>
              )}
            </div>

            {isNarrow && drawerOpen && (
              <div
                className="ss-drawer-overlay"
                onClick={event => {
                  if (event.target === event.currentTarget) closeDrawer();
                }}
              >
                <div className="ss-drawer-panel" role="dialog" aria-modal="true" aria-label="Navigation drawer">
                  <button
                    type="button"
                    className="primer-button primer-button-outline primer-button-small"
                    style={{ alignSelf: 'flex-start' }}
                    onClick={closeDrawer}
                    autoFocus
                  >
                    Close
                  </button>
                  <div className="ss-nav-item is-current">Overview</div>
                  <div className="ss-nav-item">Expenses</div>
                  <div className="ss-nav-item">Policies</div>
                  <div className="ss-nav-item">Members</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="ss-readout">
        <div className="ss-metric">
          <span className="ss-metric-label">shell-radius.panel</span>
          <span className="ss-metric-val">{isOpenCanvas ? '0px (flat)' : shellRadius}</span>
        </div>
        <div className="ss-metric">
          <span className="ss-metric-label">workspace.shell-gap</span>
          <span className="ss-metric-val">{isOpenCanvas ? '0px (hairline)' : shellGap}</span>
        </div>
        <div className="ss-metric">
          <span className="ss-metric-label">Folio title size</span>
          <span className="ss-metric-val">{titleSize}</span>
        </div>
        <div className="ss-metric">
          <span className="ss-metric-label">Folio artwork</span>
          <span className="ss-metric-val">{artDims}</span>
        </div>
      </div>
    </section>
  );
}
