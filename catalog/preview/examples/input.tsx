import { useState } from 'react';
import { Input } from '../../../registry/ui/input';

export function Example({ state = 'editable' }: { state?: string }) {
  const [name, setName] = useState(state === 'invalid' ? '' : 'Project expenses');
  const editable = state !== 'disabled' && state !== 'read-only';
  const invalid = !name.trim();
  return (
    <div className="primer-field">
      <label htmlFor="view">View name {editable && '(required)'}</label>
      <Input id="view" name="view" value={name} required={editable}
        onChange={event => setName(event.target.value)}
        readOnly={state === 'read-only'} disabled={state === 'disabled'}
        aria-invalid={invalid} aria-describedby="view-help" />
      <small id="view-help" className={invalid ? 'primer-field-error' : 'primer-subdued'}>
        {invalid ? 'Enter a name to save your view.' : 'Shown in the sidebar.'}
      </small>
    </div>
  );
}
