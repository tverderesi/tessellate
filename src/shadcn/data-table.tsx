"use client";

import {
  flexRender, getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel, useReactTable,
  type ColumnDef,
} from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { Button } from '../Button.js';
import { Input } from '../Input.js';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './table.js';

export type DataTableProps<T> = {
  label: string;
  rows: T[];
  /** Each column may have a different TanStack accessor value type. */
  columns: ColumnDef<T, any>[];
  getRowId: (row: T) => string;
  filter?: { columnId: string; label: string; placeholder?: string };
  onFilterChange?: (value: string) => void;
  initialPageSize?: number;
  previousLabel?: string;
  nextLabel?: string;
  emptyText?: string;
};

export function DataTable<T>({
  label, rows, columns, getRowId, filter, onFilterChange, initialPageSize = 5,
  previousLabel = 'Previous', nextLabel = 'Next', emptyText = 'No results.',
}: DataTableProps<T>) {
  const table = useReactTable({
    data: rows, columns, getRowId,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    enableMultiSort: false,
    initialState: { pagination: { pageIndex: 0, pageSize: initialPageSize } },
  });
  const filterColumn = filter && table.getColumn(filter.columnId);
  const visibleRows = table.getRowModel().rows;
  return (
    <div className="ds-data-table">
      {filter && filterColumn?.getCanFilter() && <div className="ds-data-table-filter">
        <Input className="ds-data-table-input" aria-label={filter.label} placeholder={filter.placeholder}
          value={String(filterColumn.getFilterValue() ?? '')}
          onChange={(event) => {
            const value = event.currentTarget.value;
            filterColumn.setFilterValue(value);
            table.setPageIndex(0);
            onFilterChange?.(value);
          }} />
      </div>}
      <div className="ds-data-table-frame">
        <Table aria-label={label} className="ds-data-table-grid">
          <TableHeader>{table.getHeaderGroups().map((group) => (
            <TableRow key={group.id}>{group.headers.map((header) => {
              const { column } = header;
              const sort = column.getIsSorted();
              const Icon = sort === 'asc' ? ArrowUp : sort === 'desc' ? ArrowDown : ArrowUpDown;
              const content = header.isPlaceholder ? null : flexRender(column.columnDef.header, header.getContext());
              return <TableHead key={header.id} colSpan={header.colSpan}
                scope={header.colSpan > 1 ? 'colgroup' : 'col'}
                aria-sort={sort === 'asc' ? 'ascending' : sort === 'desc' ? 'descending' : undefined}>
                {!header.isPlaceholder && column.getCanSort() ?
                  <Button intent="ghost" size="sm" onClick={column.getToggleSortingHandler()}>
                    {content}<Icon size={16} aria-hidden="true" />
                  </Button> : content}
              </TableHead>;
            })}</TableRow>
          ))}</TableHeader>
          <TableBody>{visibleRows.length ? visibleRows.map((row) => (
            <TableRow key={row.id}>{row.getVisibleCells().map((cell) => (
              <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
            ))}</TableRow>
          )) : <TableRow><TableCell className="ds-data-table-empty" colSpan={Math.max(1, table.getVisibleLeafColumns().length)}>
            <span role="status">{emptyText}</span>
          </TableCell></TableRow>}</TableBody>
        </Table>
      </div>
      <div className="ds-data-table-pagination">
        <Button intent="outline" size="sm" disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()}>{previousLabel}</Button>
        <Button intent="outline" size="sm" disabled={!table.getCanNextPage()} onClick={() => table.nextPage()}>{nextLabel}</Button>
      </div>
    </div>
  );
}
