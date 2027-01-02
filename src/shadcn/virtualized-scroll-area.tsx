"use client";

import * as React from "react";
import { defaultRangeExtractor, useVirtualizer, type Range } from "@tanstack/react-virtual";
import { ScrollArea } from "./scroll-area.js";
import { cn } from "./utils.js";

export type VirtualizedItemKey = string | number;
export type VirtualizedScrollAreaHandle = {
  /** Scrolls the named item into view, clamping out-of-range indices. */
  scrollToIndex(index: number, align?: "auto" | "start" | "center" | "end"): void;
  focus(): void;
};
export type VirtualizedScrollAreaProps<T> = Omit<React.ComponentProps<typeof ScrollArea>,
  "children" | "viewportRef" | "viewportProps" | "ref"> & {
  items: readonly T[];
  label: string;
  getItemKey: (item: T, index: number) => VirtualizedItemKey;
  renderItem: (item: T, index: number) => React.ReactNode;
  estimateSize?: number | ((item: T, index: number) => number);
  overscan?: number;
  height?: number | string;
  /** Render all list items when an application provides a nonvirtual alternative. */
  virtualize?: boolean;
  emptyText?: string;
  ref?: React.Ref<VirtualizedScrollAreaHandle>;
};

export function VirtualizedScrollArea<T>({
  items, label, getItemKey, renderItem, estimateSize = 40, overscan = 5, height = 320,
  virtualize = true, emptyText = "No items.", ref, className, style, ...props
}: VirtualizedScrollAreaProps<T>) {
  const viewport = React.useRef<HTMLDivElement>(null);
  const list = React.useRef<HTMLDivElement>(null);
  const [focusedKey, setFocusedKey] = React.useState<VirtualizedItemKey | null>(null);
  const keys = React.useMemo(() => items.map(getItemKey), [items, getItemKey]);
  const keyIndex = React.useMemo(() => new Map(keys.map((key, index) => [key, index])), [keys]);
  const itemKey = React.useCallback((index: number) => keys[index], [keys]);
  const estimate = React.useCallback((index: number) => {
    const size = typeof estimateSize === "function" ? estimateSize(items[index], index) : estimateSize;
    return Number.isFinite(size) && size > 0 ? size : 40;
  }, [estimateSize, items]);
  const focusedIndex = focusedKey === null ? undefined : keyIndex.get(focusedKey);
  const rangeExtractor = React.useCallback((range: Range) => {
    const visible = defaultRangeExtractor(range);
    return focusedIndex === undefined || visible.includes(focusedIndex)
      ? visible : [...visible, focusedIndex].sort((a, b) => a - b);
  }, [focusedIndex]);

  const virtualizer = useVirtualizer<HTMLDivElement, HTMLDivElement>({
    count: items.length,
    getScrollElement: () => viewport.current,
    getItemKey: itemKey,
    estimateSize: estimate,
    overscan: Math.max(0, Math.floor(Number.isFinite(overscan) ? overscan : 5)),
    rangeExtractor,
    enabled: virtualize,
  });

  // A focused item's DOM stays mounted when it scrolls out of range. If the
  // app deletes that item, restore the viewport only when focus became lost.
  React.useEffect(() => {
    if (focusedKey === null || focusedIndex !== undefined) return;
    if (viewport.current && document.activeElement === document.body) viewport.current.focus();
    setFocusedKey(null);
  }, [focusedKey, focusedIndex]);

  React.useImperativeHandle(ref, () => ({
    focus: () => viewport.current?.focus(),
    scrollToIndex: (requested, align = "auto") => {
      if (!items.length || !Number.isFinite(requested)) return;
      const index = Math.max(0, Math.min(items.length - 1, Math.floor(requested)));
      if (virtualize) {
        virtualizer.scrollToIndex(index, { align });
      } else {
        const target = list.current?.querySelector<HTMLElement>('[data-index="' + index + '"]');
        const scroller = viewport.current;
        if (!target || !scroller) return;
        const offset = scroller.scrollTop + target.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
        const bottom = offset + target.offsetHeight;
        const top = scroller.scrollTop;
        const end = top + scroller.clientHeight;
        if (align === "auto" && offset >= top && bottom <= end) return;
        scroller.scrollTo({ top: align === "center" ? offset - (scroller.clientHeight - target.offsetHeight) / 2
          : align === "end" || (align === "auto" && bottom > end) ? bottom - scroller.clientHeight : offset });
      }
    },
  }), [items.length, virtualize, virtualizer]);

  const visible = virtualize ? virtualizer.getVirtualItems()
    : items.map((_, index) => ({ index, key: keys[index], start: 0 }));
  return <ScrollArea {...props} className={cn("ds-virtual-scroll", className)} style={{ height, ...style }}
    viewportRef={viewport} viewportProps={{ role: "region", "aria-label": label, tabIndex: 0,
      className: "ds-virtual-scroll-viewport" }}>
    {!items.length ? <div role="status" className="ds-virtual-scroll-empty">{emptyText}</div>
      : <div ref={list} role="list" data-slot="virtualized-scroll-list" data-virtual={virtualize}
          className="ds-virtual-scroll-list" style={virtualize ? { height: virtualizer.getTotalSize() } : undefined}>
        {visible.map(({ index, key, start }) => {
          const item = items[index];
          if (index >= items.length) return null;
          return <div key={key} role="listitem" aria-posinset={index + 1} aria-setsize={items.length}
            data-index={index} data-slot="virtualized-scroll-item"
            ref={virtualize ? virtualizer.measureElement : undefined}
            className="ds-virtual-scroll-item"
            style={virtualize ? { transform: "translateY(" + start + "px)" } : undefined}
            onFocusCapture={() => setFocusedKey(keys[index])}
            onBlurCapture={event => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                setFocusedKey(current => current === keys[index] ? null : current);
              }
            }}>
            {renderItem(item, index)}
          </div>;
        })}
      </div>}
  </ScrollArea>;
}
