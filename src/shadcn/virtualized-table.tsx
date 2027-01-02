"use client";

import * as React from "react";
import { defaultRangeExtractor, useVirtualizer, type Range } from "@tanstack/react-virtual";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./table.js";
import { cn } from "./utils.js";

type RowKey = string | number;
type Alignment = "auto" | "start" | "center" | "end";

export type VirtualizedTableColumn<T> = {
  id: string;
  header: React.ReactNode;
  cell: (row: T, index: number) => React.ReactNode;
  width?: number | string;
  rowHeader?: boolean;
  className?: string;
};
export type VirtualizedTableHandle = {
  scrollToIndex(index: number, align?: Alignment): void;
  focus(): void;
};
export type VirtualizedTableProps<T> = {
  rows: readonly T[];
  columns: readonly VirtualizedTableColumn<T>[];
  getRowKey: (row: T, index: number) => RowKey;
  label: string;
  height?: number | string;
  minWidth?: number | string;
  estimateSize?: number | ((row: T, index: number) => number);
  overscan?: number;
  virtualize?: boolean;
  stickyHeader?: boolean;
  emptyText?: string;
  className?: string;
  ref?: React.Ref<VirtualizedTableHandle>;
};

/** A native table with bounded DOM rows, not an ARIA grid. */
export function VirtualizedTable<T>({
  rows, columns, getRowKey, label, height = 320, minWidth,
  estimateSize = 44, overscan = 5, virtualize = true, stickyHeader = true,
  emptyText = "No rows.", className, ref,
}: VirtualizedTableProps<T>) {
  const viewport = React.useRef<HTMLDivElement>(null);
  const header = React.useRef<HTMLTableSectionElement>(null);
  const [headerHeight, setHeaderHeight] = React.useState(0);
  const [focusedKey, setFocusedKey] = React.useState<RowKey | null>(null);
  const keys = React.useMemo(() => rows.map(getRowKey), [rows, getRowKey]);
  const indexByKey = React.useMemo(() => new Map(keys.map((key, index) => [key, index])), [keys]);
  const focusedIndex = focusedKey === null ? undefined : indexByKey.get(focusedKey);
  const itemKey = React.useCallback((index: number) => keys[index], [keys]);
  const estimate = React.useCallback((index: number) => {
    const size = typeof estimateSize === "function" ? estimateSize(rows[index], index) : estimateSize;
    return Number.isFinite(size) && size > 0 ? size : 44;
  }, [estimateSize, rows]);
  const rangeExtractor = React.useCallback((range: Range) => {
    const visible = defaultRangeExtractor(range);
    return focusedIndex === undefined || visible.includes(focusedIndex)
      ? visible : [...visible, focusedIndex].sort((a, b) => a - b);
  }, [focusedIndex]);

  React.useEffect(() => {
    const element = header.current;
    if (!element) return;
    const update = () => setHeaderHeight(element.getBoundingClientRect().height);
    update();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const virtualizer = useVirtualizer<HTMLDivElement, HTMLTableRowElement>({
    count: rows.length,
    getScrollElement: () => viewport.current,
    estimateSize: estimate,
    getItemKey: itemKey,
    rangeExtractor,
    overscan: Math.max(0, Math.floor(Number.isFinite(overscan) ? overscan : 5)),
    scrollMargin: headerHeight,
    scrollPaddingStart: stickyHeader ? headerHeight : 0,
    enabled: virtualize,
  });

  React.useEffect(() => {
    if (focusedKey === null || focusedIndex !== undefined) return;
    if (viewport.current && document.activeElement === document.body) viewport.current.focus();
    setFocusedKey(null);
  }, [focusedKey, focusedIndex]);

  React.useImperativeHandle(ref, () => ({
    focus: () => viewport.current?.focus(),
    scrollToIndex(requested, align = "auto") {
      if (!rows.length || !Number.isFinite(requested)) return;
      const index = Math.max(0, Math.min(rows.length - 1, Math.floor(requested)));
      if (virtualize) {
        virtualizer.scrollToIndex(index, { align });
        return;
      }
      const scroller = viewport.current;
      const row = scroller?.querySelector<HTMLElement>('[data-index="' + index + '"]');
      if (!scroller || !row) return;
      const inset = stickyHeader ? headerHeight : 0;
      const position = scroller.scrollTop + row.getBoundingClientRect().top - scroller.getBoundingClientRect().top - scroller.clientTop;
      const end = position + row.offsetHeight;
      if (align === "auto" && position >= scroller.scrollTop + inset && end <= scroller.scrollTop + scroller.clientHeight) return;
      const top = align === "center" ? position - (scroller.clientHeight + inset - row.offsetHeight) / 2
        : align === "end" || (align === "auto" && end > scroller.scrollTop + scroller.clientHeight)
          ? end - scroller.clientHeight : position - inset;
      scroller.scrollTo({ top });
    },
  }), [rows.length, virtualizer, virtualize, headerHeight, stickyHeader]);

  const visible = virtualize ? virtualizer.getVirtualItems()
    : rows.map((_, index) => ({ index, key: keys[index], start: 0, end: 0 }));
  const cells: React.ReactNode[] = [];
  let cursor = 0;
  function spacer(size: number, key: string) {
    if (size <= 0) return;
    cells.push(<tr key={key} aria-hidden="true" className="ds-virtual-table-spacer">
      <td colSpan={Math.max(1, columns.length)} style={{ height: size }} />
    </tr>);
  }
  for (const { index, key, start, end } of visible) {
    if (index >= rows.length) continue;
    if (virtualize) {
      spacer(start - headerHeight - cursor, "gap-" + index);
      cursor = Math.max(cursor, end - headerHeight);
    }
    cells.push(<TableRow key={"row:" + key} data-index={index} aria-rowindex={index + 2}
      ref={virtualize ? virtualizer.measureElement : undefined}
      onFocusCapture={() => setFocusedKey(keys[index])}
      onBlurCapture={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocusedKey(current => current === keys[index] ? null : current);
        }
      }}>
      {columns.map(column => column.rowHeader
        ? <th key={column.id} scope="row" className={cn("ds-virtual-table-row-header", column.className)}>{column.cell(rows[index], index)}</th>
        : <TableCell key={column.id} className={column.className}>{column.cell(rows[index], index)}</TableCell>)}
    </TableRow>);
  }
  if (virtualize && rows.length) spacer(virtualizer.getTotalSize() - cursor, "end");

  return <Table className="ds-virtual-table" aria-label={label} aria-rowcount={Math.max(1, rows.length) + 1}
    style={{ minWidth }} containerRef={viewport}
    containerProps={{ className: cn("ds-virtual-table-container", className), style: { height, scrollPaddingTop: stickyHeader ? headerHeight : undefined },
      role: "region", "aria-label": label + " scrolling region", tabIndex: 0 }}>
    <colgroup>{columns.map(column => <col key={column.id} style={{ width: column.width }} />)}</colgroup>
    <TableHeader ref={header} data-sticky={stickyHeader}>
      <TableRow aria-rowindex={1}>{columns.map(column => <TableHead key={column.id} scope="col">{column.header}</TableHead>)}</TableRow>
    </TableHeader>
    <TableBody>{rows.length ? cells : <tr aria-rowindex={2}><td colSpan={Math.max(1, columns.length)}><div role="status" className="ds-virtual-table-empty">{emptyText}</div></td></tr>}</TableBody>
  </Table>;
}
