import { Select } from '../../../registry/ui/select';

export function Example({ disabled = false }) {
  return (
    <div className="primer-field">
      <label htmlFor="range">Date range</label>
      <Select id="range" name="range" defaultValue="month" disabled={disabled}>
        <option value="week">Past week</option>
        <option value="month">Past month</option>
        <option value="year">Past year</option>
      </Select>
    </div>
  );
}
