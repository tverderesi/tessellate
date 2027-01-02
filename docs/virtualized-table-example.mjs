export const virtualTableArgs = {count: 10000, viewportHeight: 320, estimateSize: 44, overscan: 5, virtualize: true, stickyHeader: true, variableHeight: false};
export const virtualTableExample = `import { useRef } from "react";
import { VirtualizedTable, type VirtualizedTableHandle } from "@tverderesi/tessellate/virtualized-table";
import "@tverderesi/tessellate/styles/virtualized-table.css";

const rows = Array.from({ length: 10000 }, (_, i) => ({ id: i + 1, title: "Document " + (i + 1) }));
const columns = [
  { id: "id", header: "ID", width: 80, cell: (row: typeof rows[number]) => row.id },
  { id: "title", header: "Title", rowHeader: true, cell: (row: typeof rows[number]) => row.title },
];
export function Example() {
  const table = useRef<VirtualizedTableHandle>(null);
  return <>
    <button onClick={() => table.current?.scrollToIndex(rows.length - 1, "end")}>Jump to last</button>
    <VirtualizedTable ref={table} label="Documents" rows={rows} columns={columns}
      getRowKey={row => row.id} height={320} estimateSize={44} />
  </>;
}`;
