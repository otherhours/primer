import { useId, useState, type FormEvent } from 'react';
import { Button } from '../../../../../registry/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '../../../../../registry/ui/dialog';
import { Input } from '../../../../../registry/ui/input';
import '../component-pages.css';

export function DialogFocusDemo() {
  const inputId = useId();
  const errorId = useId();
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('Project expenses');
  const [draft, setDraft] = useState('Project expenses');
  const [invalid, setInvalid] = useState(false);
  const [status, setStatus] = useState('Open the dialog, press Tab to verify wrapping, then Escape to return focus.');

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (next) {
      setDraft(name);
      setInvalid(false);
    } else {
      setStatus(`Closed. Focus returned to Rename view. Current name: ${name}.`);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) {
      setInvalid(true);
      document.getElementById(inputId)?.focus();
      return;
    }
    setName(trimmed);
    setInvalid(false);
    setOpen(false);
    setStatus(`Saved "${trimmed}". Focus returned to Rename view.`);
  }

  return (
    <div className="cmp-demo-stack">
      <div ref={setHost} className="cmp-overlay-host" />
      <div className="cmp-demo-row">
        <strong style={{ fontSize: 'var(--primer-font-size-base)' }}>{name}</strong>
        <Dialog open={open} onOpenChange={handleOpenChange}>
          <DialogTrigger asChild>
            <Button variant="outline">Rename view</Button>
          </DialogTrigger>
          <DialogContent container={host}>
            <DialogTitle>Rename view</DialogTitle>
            <DialogDescription>Choose a name shown in the sidebar.</DialogDescription>
            <form className="primer-group" style={{ width: '100%' }} noValidate onSubmit={handleSubmit}>
              <div className="primer-field">
                <label htmlFor={inputId}>View name</label>
                <Input
                  id={inputId}
                  name="name"
                  value={draft}
                  required
                  aria-invalid={invalid || undefined}
                  aria-describedby={invalid ? errorId : undefined}
                  onChange={event => {
                    setDraft(event.target.value);
                    if (invalid && event.target.value.trim()) setInvalid(false);
                  }}
                />
                {invalid && (
                  <small id={errorId} className="primer-field-error">
                    Enter a view name before saving.
                  </small>
                )}
              </div>
              <div className="primer-toolbar">
                <Button type="submit">Save name</Button>
                <DialogClose asChild>
                  <Button variant="ghost">Cancel</Button>
                </DialogClose>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <p className="cmp-demo-status" role="status">{status}</p>
    </div>
  );
}
