import { useId, useState } from 'react';
import { Select } from '../../../../../registry/ui/select';
import '../component-pages.css';

const LABELS: Record<string, string> = {
  week: 'Past week',
  month: 'Past month',
  year: 'Past year',
};

export function SelectFocusDemo() {
  const selectId = useId();
  const helpId = useId();
  const [value, setValue] = useState('month');
  const [disabled, setDisabled] = useState(false);

  return (
    <div className="cmp-demo-stack">
      <div className="cmp-demo-row" style={{ alignItems: 'flex-end' }}>
        <div className="primer-field" style={{ flex: '1 1 220px', maxWidth: '300px' }}>
          <label htmlFor={selectId}>Date range</label>
          <Select
            id={selectId}
            name="range"
            value={value}
            disabled={disabled}
            aria-describedby={helpId}
            onChange={event => setValue(event.target.value)}
          >
            <option value="week">Past week</option>
            <option value="month">Past month</option>
            <option value="year">Past year</option>
            <option value="custom" disabled>Custom range (unavailable)</option>
          </Select>
          <small id={helpId} className="primer-subdued">
            Use Arrow keys or typeahead to pick a range.
          </small>
        </div>

        <label className="cmp-chip" style={{ cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={disabled}
            onChange={event => setDisabled(event.target.checked)}
            style={{ width: '16px', height: '16px', accentColor: 'var(--primer-color-accent-fill)' }}
          />
          Disable field
        </label>
      </div>

      <p className="cmp-demo-status" role="status">
        Committed value: {value} ({LABELS[value] ?? value}){disabled ? ' · field skipped by Tab' : ''}
      </p>
    </div>
  );
}
