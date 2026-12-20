export const paymentRows = [
  { id: 'p1', status: 'success', email: 'ken99@example.com', amount: '$316.00' },
  { id: 'p2', status: 'success', email: 'Abe45@example.com', amount: '$242.00' },
  { id: 'p3', status: 'processing', email: 'Monserrat44@example.com', amount: '$837.00' },
  { id: 'p4', status: 'success', email: 'Silas22@example.com', amount: '$874.00' },
  { id: 'p5', status: 'failed', email: 'carmella@example.com', amount: '$721.00' },
];

export const paymentColumns = [
  { accessorKey: 'status', header: 'Status', enableSorting: false },
  { accessorKey: 'email', header: 'Email' },
  { accessorKey: 'amount', header: 'Amount', enableSorting: false },
];

export const dataTableArgs = {
  label: 'Payments',
  filterLabel: 'Filter emails',
  placeholder: 'Filter emails…',
  initialPageSize: 5,
  emptyText: 'No results.',
};

export const dataTableExample = `import { DataTable } from "@tverderesi/tessellate/data-table";
import "@tverderesi/tessellate/styles/button.css";
import "@tverderesi/tessellate/styles/data-table.css";

const rows = ${JSON.stringify(paymentRows, null, 2)};
const columns = ${JSON.stringify(paymentColumns, null, 2)};

export function PaymentTable() {
  return <DataTable label="${dataTableArgs.label}" rows={rows} columns={columns}
    getRowId={(row) => row.id} filter={{ columnId: "email", label: "${dataTableArgs.filterLabel}", placeholder: "${dataTableArgs.placeholder}" }}
    initialPageSize={${dataTableArgs.initialPageSize}} emptyText="${dataTableArgs.emptyText}" />;
}`;
