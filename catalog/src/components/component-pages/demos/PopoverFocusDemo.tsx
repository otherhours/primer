import { useState } from 'react';
import { Button } from '../../../../../registry/ui/button';
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from '../../../../../registry/ui/popover';
import '../component-pages.css';

export function PopoverFocusDemo() {
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const [includeTax, setIncludeTax] = useState(true);
  const [status, setStatus] = useState('Open View details, Tab inside, then try Escape or clicking Export.');

  return (
    <div className="cmp-demo-stack">
      <div ref={setHost} className="cmp-overlay-host" />
      <div className="cmp-demo-row">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline">View details</Button>
          </PopoverTrigger>
          <PopoverContent aria-label="View details" container={host}>
            <div className="primer-group" style={{ width: '100%' }}>
              <strong>Project expenses</strong>
              <p className="cmp-demo-note" style={{ fontVariantNumeric: 'tabular-nums' }}>
                {includeTax ? '12 records · $1,420.50 (tax included)' : '12 records · $1,280.00 (pre-tax)'}
              </p>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', minHeight: '44px', cursor: 'pointer', fontSize: 'var(--primer-font-size-small-100)' }}>
                <input
                  type="checkbox"
                  checked={includeTax}
                  onChange={event => setIncludeTax(event.target.checked)}
                  style={{ width: '16px', height: '16px', accentColor: 'var(--primer-color-accent-fill)' }}
                />
                Include tax
              </label>
              <PopoverClose asChild>
                <Button variant="secondary">Done</Button>
              </PopoverClose>
            </div>
          </PopoverContent>
        </Popover>

        <Button
          variant="ghost"
          onClick={() => setStatus('Clicked Export outside the popover — focus stays on Export.')}
        >
          Export CSV
        </Button>
      </div>
      <p className="cmp-demo-status" role="status">
        {open ? 'Popover open (aria-expanded="true"). Surrounding page remains interactive.' : status}
      </p>
    </div>
  );
}
