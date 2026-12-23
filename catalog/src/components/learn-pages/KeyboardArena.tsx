import { useEffect, useRef, useState } from 'react';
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
import { ChevronDownIcon } from './icons';
import './learn-pages.css';

export function KeyboardArena() {
  const [busy, setBusy] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [reason, setReason] = useState('Clear filters');
  const [announcement, setAnnouncement] = useState('Tab across controls or open an overlay to see events stream.');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  function startPublish() {
    if (busy) return;
    setBusy(true);
    setAnnouncement('Publishing draft… focus stays on Publish while aria-disabled="true" blocks repeat clicks.');
    timerRef.current = window.setTimeout(() => {
      setBusy(false);
      setAnnouncement('Draft published. Focus never left the button.');
    }, 2400);
  }

  return (
    <div className="ka-wrap">
      <div className="ka-toolbar" role="toolbar" aria-label="Expense keyboard arena">
        <Button onClick={() => setAnnouncement('Draft saved.')}>
          Save draft
        </Button>

        <Button
          variant="outline"
          loading={busy}
          onClick={startPublish}
        >
          {busy ? 'Publishing…' : 'Publish'}
        </Button>

        <Button variant="outline" disabled>
          Archive (disabled)
        </Button>

        <Button
          variant="secondary"
          aria-pressed={pinned}
          onClick={() => {
            const next = !pinned;
            setPinned(next);
            setAnnouncement(next ? 'Receipt pinned (aria-pressed="true").' : 'Receipt unpinned (aria-pressed="false").');
          }}
        >
          {pinned ? 'Pinned' : 'Pin receipt'}
        </Button>

        <Popover onOpenChange={open => setAnnouncement(open ? 'Popover opened (nonmodal).' : 'Popover dismissed.')}>
          <PopoverTrigger asChild>
            <Button variant="outline">Details</Button>
          </PopoverTrigger>
          <PopoverContent className="lp-overlay-top" align="start" sideOffset={8}>
            <strong style={{ fontSize: 'var(--primer-font-size-base)' }}>Central Station</strong>
            <p className="lp-muted lp-tabular" style={{ margin: 0, fontSize: 'var(--primer-font-size-small-100)' }}>
              −$67.50 · Rail · Submitted 12 Oct
            </p>
            <PopoverClose asChild>
              <Button variant="secondary" size="small">Close details</Button>
            </PopoverClose>
          </PopoverContent>
        </Popover>

        <DropdownMenu onOpenChange={open => setAnnouncement(open ? 'Menu opened. Use Up/Down arrows and Escape.' : 'Menu closed.')}>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              <span>Actions</span>
              <ChevronDownIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="lp-overlay-top" align="start" sideOffset={6}>
            <DropdownMenuItem onSelect={() => setAnnouncement('Menu selected: Duplicate expense.')}>
              Duplicate
            </DropdownMenuItem>
            <DropdownMenuItem disabled>Share (unavailable)</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => setAnnouncement('Menu selected: Export receipt.')}>
              Export receipt
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Dialog
          open={dialogOpen}
          onOpenChange={open => {
            setDialogOpen(open);
            setAnnouncement(open ? 'Dialog opened. Focus trapped until Escape or close.' : 'Dialog closed. Focus returned to trigger.');
          }}
        >
          <DialogTrigger asChild>
            <Button variant="destructive">Confirm reset</Button>
          </DialogTrigger>
          <DialogContent className="lp-dialog-top" aria-describedby="ka-dialog-desc">
            <DialogTitle style={{ margin: 0, fontSize: 'var(--primer-font-size-large-100)' }}>
              Reset expense filters?
            </DialogTitle>
            <DialogDescription id="ka-dialog-desc" className="lp-muted" style={{ margin: 0, fontSize: 'var(--primer-font-size-small-100)' }}>
              Press Escape to cancel and verify focus returns to Confirm reset.
            </DialogDescription>
            <form
              className="primer-group"
              style={{ width: '100%' }}
              onSubmit={event => {
                event.preventDefault();
                setDialogOpen(false);
                setAnnouncement(`Reset confirmed (${reason.trim() || 'no note'}).`);
              }}
            >
              <label className="primer-field">
                Optional note
                <Input value={reason} onChange={event => setReason(event.target.value)} />
              </label>
              <div className="primer-toolbar">
                <Button type="submit" variant="destructive">Reset now</Button>
                <DialogClose asChild>
                  <Button variant="ghost">Cancel</Button>
                </DialogClose>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="ka-log">
        <span role="status" aria-live="polite">
          <strong>Live region:</strong> {announcement}
        </span>
      </div>
    </div>
  );
}

export function DisabledFocusCompare({ mode }: { mode: 'native' | 'aria' }) {
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('Click Save with Enter or Space and watch focus.');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  function runSave() {
    if (saving) return;
    setSaving(true);
    setStatus(
      mode === 'native'
        ? 'Saving… button became disabled, dropping focus to <body>!'
        : 'Saving… focus stays on button while aria-disabled blocks repeat clicks.'
    );
    timerRef.current = window.setTimeout(() => {
      setSaving(false);
      setStatus(mode === 'native' ? 'Done. Focus was lost while disabled.' : 'Done. Focus remained stable.');
    }, 2000);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--primer-space-small-200)', alignItems: 'flex-start' }}>
      {mode === 'native' ? (
        <button type="button" className="primer-button" disabled={saving} onClick={runSave}>
          {saving ? 'Saving…' : 'Save expense'}
        </button>
      ) : (
        <Button loading={saving} onClick={runSave}>
          {saving ? 'Saving…' : 'Save expense'}
        </Button>
      )}
      <span className="lp-muted" role="status" aria-live="polite" style={{ fontSize: 'var(--primer-font-size-small-100)' }}>
        {status}
      </span>
    </div>
  );
}
