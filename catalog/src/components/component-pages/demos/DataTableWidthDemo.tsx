import { useId, useMemo, useRef, useState } from 'react';
import { Button } from '../../../../../registry/ui/button';
import { DataTable } from '../../../../../registry/ui/data-table';
import { Input } from '../../../../../registry/ui/input';
import '../../../../../registry/ui/workspace.css';
import '../component-pages.css';

interface Invoice {
  id: string;
  vendor: string;
  category: string;
  amount: number;
}

const INVOICES: Invoice[] = [
  { id: 'A41', vendor: 'North Loop Studio', category: 'Design', amount: 840 },
  { id: 'A42', vendor: 'Ridge Printing', category: 'Print', amount: 160 },
  { id: 'A43', vendor: 'Field Office', category: 'Rent', amount: 380 },
  { id: 'A44', vendor: 'Central Station', category: 'Travel', amount: 67.5 },
];

export function DataTableWidthDemo() {
  const sliderId = useId();
  const filterId = useId();
  const filterRef = useRef<HTMLInputElement>(null);

  const [width, setWidth] = useState(720);
  const [filter, setFilter] = useState('');

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return INVOICES;
    return INVOICES.filter(
      row =>
        row.vendor.toLowerCase().includes(q) ||
        row.category.toLowerCase().includes(q),
    );
  }, [filter]);

  const isRestacked = width <= 640;

  return (
    <div className="cmp-demo-stack">
      <div className="cmp-width-bar">
        <label htmlFor={sliderId} className="cmp-width-slider-wrap">
          <span>Container width</span>
          <input
            id={sliderId}
            type="range"
            min={320}
            max={840}
            step={10}
            value={width}
            onChange={event => setWidth(Number(event.target.value))}
          />
          <span className="cmp-width-readout">
            {width}px · {isRestacked ? 'Restacked (≤ 640px)' : 'Table (> 640px)'}
          </span>
        </label>

        <div className="cmp-demo-row">
          <Button variant="outline" size="small" onClick={() => setWidth(380)}>
            380px
          </Button>
          <Button variant="outline" size="small" onClick={() => setWidth(580)}>
            580px
          </Button>
          <Button variant="outline" size="small" onClick={() => setWidth(760)}>
            760px
          </Button>
        </div>
      </div>

      <div className="cmp-demo-row" style={{ alignItems: 'flex-end' }}>
        <div className="primer-field" style={{ flex: '1 1 220px', maxWidth: '300px' }}>
          <label htmlFor={filterId}>Filter vendor or category</label>
          <Input
            ref={filterRef}
            id={filterId}
            type="search"
            placeholder="Try “zzz” to test empty recovery"
            value={filter}
            onChange={event => setFilter(event.target.value)}
          />
        </div>
        <Button
          variant="outline"
          size="small"
          onClick={() => {
            setFilter('zzz');
          }}
        >
          Force empty
        </Button>
      </div>

      <div
        className="cmp-table-viewport"
        style={{ width: '100%', maxWidth: `${width}px`, padding: 0 }}
      >
        <DataTable
          caption="Invoices this month"
          rows={filtered}
          rowKey={row => row.id}
          defaultSort={{ id: 'amount', direction: 'descending' }}
          columns={[
            {
              id: 'vendor',
              header: 'Vendor',
              cell: row => row.vendor,
              compare: (a, b) => a.vendor.localeCompare(b.vendor),
            },
            {
              id: 'category',
              header: 'Category',
              cell: row => row.category,
            },
            {
              id: 'amount',
              header: 'USD',
              align: 'end',
              cell: row => row.amount.toFixed(2),
              compare: (a, b) => a.amount - b.amount,
            },
          ]}
          empty={
            <div className="cmp-demo-stack" style={{ justifyItems: 'center' }}>
              <span>No invoices match “{filter}”.</span>
              <Button
                variant="outline"
                size="small"
                onClick={() => {
                  setFilter('');
                  filterRef.current?.focus();
                }}
              >
                Clear filter
              </Button>
            </div>
          }
        />
      </div>
    </div>
  );
}
