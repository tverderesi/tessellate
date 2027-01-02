export const virtualScrollArgs = { count: 10000, viewportHeight: 256, overscan: 5, estimateSize: 40, virtualize: true };
export const virtualScrollExample = `import { useRef } from "react";
import { VirtualizedScrollArea, type VirtualizedScrollAreaHandle } from "@tverderesi/tessellate/virtualized-scroll-area";
import "@tverderesi/tessellate/styles/virtualized-scroll-area.css";

const items = Array.from({ length: 10000 }, (_, index) => ({ id: index + 1, label: "Document " + (index + 1) }));
export function Example() {
  const list = useRef<VirtualizedScrollAreaHandle>(null);
  return <>
    <button onClick={() => list.current?.scrollToIndex(items.length - 1, "end")}>Jump to last</button>
    <VirtualizedScrollArea ref={list} items={items} label="Documents" height={256}
      estimateSize={40} getItemKey={item => item.id}
      renderItem={item => <div style={{ minHeight: 40, padding: 8, boxSizing: "border-box" }}>{item.label}</div>} />
  </>;
}`;
