import { useEffect, useId, useRef, useState } from 'react';
import { Button } from '../../../../../registry/ui/button';
import { CommandPalette } from '../../../../../registry/ui/command-palette';
import { Input } from '../../../../../registry/ui/input';
import '../component-pages.css';

interface DemoCommand {
  id: string;
  label: string;
  keywords: string;
  disabled?: boolean;
}

const COMMANDS: DemoCommand[] = [
  { id: 'all', label: 'Show all records', keywords: 'view reset inbox' },
  { id: 'starred', label: 'Show starred', keywords: 'view favorite pin star' },
  { id: 'private', label: 'Show private', keywords: 'view locked', disabled: true },
  { id: 'archived', label: 'Show archived', keywords: 'view old done' },
  { id: 'export', label: 'Export CSV summary', keywords: 'download file' },
];

export function CommandPaletteFocusDemo() {
  const id = useId();
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>();
  const [lastRun, setLastRun] = useState('All records');
  const activeOptionRef = useRef<HTMLLIElement>(null);

  const term = query.trim().toLowerCase();
  const matches = COMMANDS.filter(cmd =>
    `${cmd.label} ${cmd.keywords}`.toLowerCase().includes(term),
  );
  const enabled = matches.filter(cmd => !cmd.disabled);
  const active = enabled.find(cmd => cmd.id === selectedId) ?? enabled[0];

  useEffect(() => {
    activeOptionRef.current?.scrollIntoView({ block: 'nearest' });
  }, [active?.id, query]);

  function runCommand(command: DemoCommand) {
    if (command.disabled) return;
    setLastRun(command.label.replace('Show ', ''));
    setQuery('');
    setSelectedId(undefined);
  }

  return (
    <div className="cmp-demo-stack">
      <div ref={setHost} className="cmp-overlay-host" />

      <div className="cmp-palette-inline primer-command-search">
        <div className="primer-field">
          <label htmlFor={id}>Find a command (focus stays here)</label>
          <Input
            id={id}
            role="combobox"
            autoComplete="off"
            aria-autocomplete="list"
            aria-expanded={matches.length > 0}
            aria-controls={`${id}-list`}
            aria-activedescendant={active ? `${id}-option-${matches.indexOf(active)}` : undefined}
            placeholder="Type “star”, “private”, or “zzz”…"
            value={query}
            onChange={event => {
              setQuery(event.target.value);
              setSelectedId(undefined);
            }}
            onKeyDown={event => {
              if (event.nativeEvent.isComposing) return;
              if (event.key === 'Escape' && query) {
                event.preventDefault();
                setQuery('');
                setSelectedId(undefined);
                return;
              }
              if (!active) return;
              if (event.key === 'Enter') {
                event.preventDefault();
                runCommand(active);
              } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault();
                const delta = event.key === 'ArrowDown' ? 1 : -1;
                const next = (enabled.indexOf(active) + delta + enabled.length) % enabled.length;
                setSelectedId(enabled[next]!.id);
              }
            }}
          />
        </div>

        <ul id={`${id}-list`} role="listbox" aria-label="Commands" hidden={!matches.length}>
          {matches.map((command, index) => (
            <li
              key={command.id}
              id={`${id}-option-${index}`}
              ref={command === active ? activeOptionRef : null}
              role="option"
              aria-selected={command === active}
              aria-disabled={command.disabled || undefined}
              onMouseDown={event => event.preventDefault()}
              onClick={() => runCommand(command)}
            >
              <span>{command.label}</span>
              {command.disabled && <span className="cmp-palette-tag">Disabled</span>}
            </li>
          ))}
        </ul>

        <p className="cmp-demo-status" role="status">
          {!matches.length
            ? 'No matching commands'
            : !active
              ? 'No available commands'
              : `Last run: ${lastRun}`}
        </p>
      </div>

      <div className="cmp-demo-row">
        <CommandPalette
          container={host}
          trigger={<Button variant="outline">Open modal palette</Button>}
          commands={COMMANDS.map(cmd => ({
            ...cmd,
            onSelect: () => runCommand(cmd),
          }))}
        />
        <span className="cmp-demo-note">Modal version traps focus and clears query on close.</span>
      </div>
    </div>
  );
}
