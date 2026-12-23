import { useId, useRef, useState, type FormEvent } from 'react';
import { Button } from '../../../../../registry/ui/button';
import { Input } from '../../../../../registry/ui/input';
import '../component-pages.css';

export function InputFocusDemo() {
  const nameId = useId();
  const helpId = useId();
  const roId = useId();
  const disId = useId();
  const nameRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState('');
  const [invalid, setInvalid] = useState(false);
  const [status, setStatus] = useState('Submit blank to test aria-invalid and focus return.');
  const [payload, setPayload] = useState<string>('');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) {
      setInvalid(true);
      setStatus('Fix required field: Document name cannot be blank.');
      setPayload('');
      nameRef.current?.focus();
      return;
    }
    setInvalid(false);
    const data = Object.fromEntries(new FormData(event.currentTarget).entries());
    setStatus('Saved. Notice readOnly was submitted while disabled was omitted.');
    setPayload(JSON.stringify(data));
  }

  return (
    <form className="cmp-demo-stack" noValidate onSubmit={handleSubmit}>
      <div className="cmp-demo-grid-fields">
        <div className="primer-field">
          <label htmlFor={nameId}>Document name (required)</label>
          <Input
            ref={nameRef}
            id={nameId}
            name="document-name"
            value={name}
            required
            aria-invalid={invalid || undefined}
            aria-describedby={helpId}
            onChange={event => {
              const next = event.target.value;
              setName(next);
              if (invalid && next.trim()) {
                setInvalid(false);
                setStatus('Error cleared. Ready to save.');
              }
            }}
          />
          <small id={helpId} className={invalid ? 'primer-field-error' : 'primer-subdued'}>
            {invalid ? 'Enter at least one non-space character.' : 'Shown in the sidebar and search.'}
          </small>
        </div>

        <div className="primer-field">
          <label htmlFor={roId}>Workspace code (read-only)</label>
          <Input id={roId} name="workspace-code" defaultValue="atlas-q4" readOnly />
          <small className="primer-subdued">Focusable, selectable, and submitted.</small>
        </div>

        <div className="primer-field">
          <label htmlFor={disId}>Archive key (disabled)</label>
          <Input id={disId} name="archive-key" defaultValue="locked-01" disabled />
          <small className="primer-subdued">Skipped by Tab and omitted on submit.</small>
        </div>
      </div>

      <div className="cmp-demo-row">
        <Button type="submit">Save details</Button>
        <p className="cmp-demo-status" role="status" aria-live="polite">
          {status}
        </p>
      </div>

      {payload && (
        <pre className="cmp-demo-form-output" aria-label="Submitted form data">
          FormData: {payload}
        </pre>
      )}
    </form>
  );
}
