import { DataTable } from '../../../registry/ui/data-table';

const invoices = [
  { id: 'A41', vendor: 'North Loop Studio', amount: 840 },
  { id: 'A42', vendor: 'Ridge Printing', amount: 160 },
  { id: 'A43', vendor: 'Field Office', amount: 380 },
];

export function Example({ empty = false }) {
  return (
    <DataTable
      caption="Invoices this month"
      rows={empty ? [] : invoices}
      rowKey={row => row.id}
      columns={[
        { id: 'vendor', header: 'Vendor', cell: row => row.vendor,
          compare: (a, b) => a.vendor.localeCompare(b.vendor) },
        { id: 'amount', header: 'USD', align: 'end', cell: row => row.amount.toFixed(2),
          compare: (a, b) => a.amount - b.amount },
      ]}
      empty="No invoices this month."
    />
  );
}
