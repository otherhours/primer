import { useEffect, useState } from 'react';
import { Button } from '../../../../registry/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '../../../../registry/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../../../../registry/ui/dropdown-menu';
import { Input } from '../../../../registry/ui/input';
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from '../../../../registry/ui/popover';
import { installCommand } from '../../lib/install.js';
import {
  ACCENT_OPTIONS,
  applyAccent,
  applyTheme,
  readAccent,
  readTheme,
  type AccentId,
  type ThemeMode,
} from '../../lib/theme';
import { CopyButton } from '../learn/CopyButton';
import { ChevronDownIcon, MonitorIcon, MoonIcon, SunIcon } from './icons';
import './learn-pages.css';

type DemoId = 'dialog' | 'popover' | 'dropdown-menu';
type StackId = 'react' | 'web';

const DEMOS: { id: DemoId; label: string; task: string }[] = [
  {
    id: 'dialog',
    label: 'Dialog',
    task: 'Rename the view, press Escape to cancel, and watch focus return to the trigger.',
  },
  {
    id: 'popover',
    label: 'Popover',
    task: 'Inspect summary details without blocking the rest of the page. Click outside to dismiss.',
  },
  {
    id: 'dropdown-menu',
    label: 'Dropdown menu',
    task: 'Open with Enter or Down arrow, skip disabled Share, and pick an action.',
  },
];

const THEME_CYCLE: ThemeMode[] = ['dark', 'light', 'system'];
const THEME_TEXT: Record<ThemeMode, string> = {
  dark: 'Dark',
  light: 'Light',
  system: 'System',
};

function ThemeGlyph({ mode }: { mode: ThemeMode }) {
  if (mode === 'light') return <SunIcon />;
  if (mode === 'dark') return <MoonIcon />;
  return <MonitorIcon />;
}

export function HomePlayground({ base: _base }: { base: string }) {
  const [demo, setDemo] = useState<DemoId>('dialog');
  const [stack, setStack] = useState<StackId>('react');
  const [theme, setTheme] = useState<ThemeMode>('system');
  const [accent, setAccent] = useState<AccentId>('');
  const [viewName, setViewName] = useState('Travel expenses');
  const [draftName, setDraftName] = useState('Travel expenses');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [lastAction, setLastAction] = useState('Ready — open the control to test keyboard focus.');

  useEffect(() => {
    setTheme(readTheme());
    setAccent(readAccent());
    const onTheme = (event: Event) => setTheme((event as CustomEvent<{ theme: ThemeMode }>).detail.theme);
    const onAccent = (event: Event) => setAccent((event as CustomEvent<{ accent: AccentId }>).detail.accent);
    window.addEventListener('primer:themechange', onTheme);
    window.addEventListener('primer:accentchange', onAccent);
    return () => {
      window.removeEventListener('primer:themechange', onTheme);
      window.removeEventListener('primer:accentchange', onAccent);
    };
  }, []);

  const current = DEMOS.find(item => item.id === demo) ?? DEMOS[0];
  const command = installCommand(demo, stack, true);

  function cycleTheme() {
    const next = THEME_CYCLE[(THEME_CYCLE.indexOf(theme) + 1) % THEME_CYCLE.length];
    setTheme(next);
    applyTheme(next);
  }

  function pickAccent(next: AccentId) {
    setAccent(next);
    applyAccent(next);
  }

  return (
    <section className="hp-bench" aria-label="Interactive Primer preview">
      <div className="hp-top">
        <div className="lp-seg" role="group" aria-label="Component specimen">
          {DEMOS.map(item => (
            <button
              key={item.id}
              type="button"
              aria-pressed={demo === item.id}
              onClick={() => {
                setDemo(item.id);
                setLastAction(`Switched to ${item.label}.`);
              }}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="lp-seg" role="group" aria-label="Implementation stack">
          <button
            type="button"
            aria-pressed={stack === 'react'}
            onClick={() => setStack('react')}
          >
            @primer
          </button>
          <button
            type="button"
            aria-pressed={stack === 'web'}
            onClick={() => setStack('web')}
          >
            @primer-web
          </button>
        </div>
      </div>

      <p className="hp-task">
        <strong>Try it:</strong> {current.task}
      </p>

      <div className="hp-stage">
        <div className="hp-stage-panel">
          <div className="hp-stage-info">
            <span className="hp-stage-name">{viewName}</span>
            <span className="hp-stage-status" role="status" aria-live="polite">
              {lastAction}
            </span>
          </div>

          {stack === 'react' && demo === 'dialog' && (
            <Dialog
              open={dialogOpen}
              onOpenChange={open => {
                setDialogOpen(open);
                if (open) setDraftName(viewName);
              }}
            >
              <DialogTrigger asChild>
                <Button>Rename view</Button>
              </DialogTrigger>
              <DialogContent className="lp-dialog-top" aria-describedby="hp-react-dialog-desc">
                <DialogTitle style={{ margin: 0, fontSize: 'var(--primer-font-size-large-100)' }}>
                  Rename view
                </DialogTitle>
                <DialogDescription id="hp-react-dialog-desc" className="lp-muted" style={{ margin: 0, fontSize: 'var(--primer-font-size-small-100)' }}>
                  Changes update the live stage immediately.
                </DialogDescription>
                <form
                  className="primer-group"
                  style={{ width: '100%' }}
                  onSubmit={event => {
                    event.preventDefault();
                    const cleaned = draftName.trim();
                    if (!cleaned) return;
                    setViewName(cleaned);
                    setDialogOpen(false);
                    setLastAction(`Renamed to “${cleaned}” via React @primer/dialog.`);
                  }}
                >
                  <label className="primer-field">
                    View name
                    <Input
                      value={draftName}
                      onChange={event => setDraftName(event.target.value)}
                      required
                      pattern=".*\S.*"
                    />
                  </label>
                  <div className="primer-toolbar">
                    <Button type="submit">Save name</Button>
                    <DialogClose asChild>
                      <Button variant="ghost">Cancel</Button>
                    </DialogClose>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          )}

          {stack === 'web' && demo === 'dialog' && (
            <primer-dialog>
              <button type="button" className="primer-button">Rename view</button>
              <dialog
                aria-labelledby="hp-web-dialog-title"
                aria-describedby="hp-web-dialog-desc"
                onClose={event => event.currentTarget.querySelector('form')?.reset()}
              >
                <h2 id="hp-web-dialog-title" style={{ margin: 0, fontSize: 'var(--primer-font-size-large-100)' }}>
                  Rename view
                </h2>
                <p id="hp-web-dialog-desc" className="lp-muted" style={{ margin: 0, fontSize: 'var(--primer-font-size-small-100)' }}>
                  Native top-layer dialog via @primer-web/dialog.
                </p>
                <form
                  method="dialog"
                  className="primer-group"
                  onSubmit={event => {
                    const value = String(new FormData(event.currentTarget).get('name') ?? '').trim();
                    if (!value) return;
                    setViewName(value);
                    setLastAction(`Renamed to “${value}” via @primer-web/dialog.`);
                  }}
                >
                  <label className="primer-field">
                    View name
                    <input className="primer-input" name="name" required pattern=".*\S.*" defaultValue={viewName} />
                  </label>
                  <div className="primer-toolbar">
                    <button type="submit" className="primer-button">Save name</button>
                    <button type="button" className="primer-button primer-button-ghost" data-primer-close="">
                      Cancel
                    </button>
                  </div>
                </form>
              </dialog>
            </primer-dialog>
          )}

          {stack === 'react' && demo === 'popover' && (
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline">View details</Button>
              </PopoverTrigger>
              <PopoverContent className="lp-overlay-top" align="end" sideOffset={8}>
                <strong style={{ fontSize: 'var(--primer-font-size-base)' }}>{viewName}</strong>
                <p className="lp-muted lp-tabular" style={{ margin: 0, fontSize: 'var(--primer-font-size-small-100)' }}>
                  12 expenses · $1,284.50 · Past 30 days
                </p>
                <PopoverClose asChild>
                  <Button variant="secondary" size="small">Done</Button>
                </PopoverClose>
              </PopoverContent>
            </Popover>
          )}

          {stack === 'web' && demo === 'popover' && (
            <primer-popover>
              <button type="button" className="primer-button primer-button-outline">View details</button>
              <div popover="auto" className="primer-popover" aria-label="View details">
                <strong style={{ fontSize: 'var(--primer-font-size-base)' }}>{viewName}</strong>
                <p className="lp-muted lp-tabular" style={{ margin: 0, fontSize: 'var(--primer-font-size-small-100)' }}>
                  12 expenses · $1,284.50 · Past 30 days
                </p>
                <button type="button" className="primer-button primer-button-secondary primer-button-small" data-primer-close="">
                  Done
                </button>
              </div>
            </primer-popover>
          )}

          {stack === 'react' && demo === 'dropdown-menu' && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  <span>Actions</span>
                  <ChevronDownIcon />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="lp-overlay-top" align="end" sideOffset={6}>
                <DropdownMenuItem onSelect={() => setLastAction('Pinned via @primer/dropdown-menu.')}>
                  Pin view
                </DropdownMenuItem>
                <DropdownMenuItem disabled>Share (requires reviewer)</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setLastAction('Duplicated via @primer/dropdown-menu.')}>
                  Duplicate
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setLastAction('Archived via @primer/dropdown-menu.')}>
                  Archive
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {stack === 'web' && demo === 'dropdown-menu' && (
            <primer-dropdown-menu>
              <button type="button" className="primer-button primer-button-outline">
                <span>Actions</span>
                <ChevronDownIcon />
              </button>
              <div popover="auto" className="primer-menu" aria-label="View actions">
                <button type="button" onClick={() => setLastAction('Pinned via @primer-web/dropdown-menu.')}>
                  Pin view
                </button>
                <button type="button" disabled>Share (requires reviewer)</button>
                <button type="button" onClick={() => setLastAction('Duplicated via @primer-web/dropdown-menu.')}>
                  Duplicate
                </button>
                <button type="button" onClick={() => setLastAction('Archived via @primer-web/dropdown-menu.')}>
                  Archive
                </button>
              </div>
            </primer-dropdown-menu>
          )}
        </div>
      </div>

      <div className="hp-controls-strip">
        <div className="hp-accents" role="group" aria-label="Accent color">
          {ACCENT_OPTIONS.map(option => (
            <button
              key={option.id || 'orange'}
              type="button"
              className="hp-swatch-btn"
              aria-label={`Accent: ${option.label}`}
              aria-pressed={accent === option.id}
              title={option.label}
              onClick={() => pickAccent(option.id)}
            >
              <span className="hp-swatch-dot" style={{ background: option.swatch }} aria-hidden="true" />
            </button>
          ))}
        </div>

        <button
          type="button"
          className="hp-theme-btn"
          onClick={cycleTheme}
          aria-label={`Appearance: ${THEME_TEXT[theme]}. Click to cycle.`}
        >
          <ThemeGlyph mode={theme} />
          <span>{THEME_TEXT[theme]}</span>
        </button>
      </div>

      <div className="hp-install">
        <code>{command}</code>
        <CopyButton text={command} label="Copy" ariaLabel={`Copy install command for ${demo}`} />
      </div>
    </section>
  );
}
