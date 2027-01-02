# Virtualized ScrollArea contract

The optional `@tverderesi/tessellate/virtualized-scroll-area` composition
uses [TanStack React Virtual](https://tanstack.com/virtual/latest/docs/framework/react/react-virtual)
3.15.7 and the existing Radix ScrollArea. The original ScrollArea has additive
viewportRef and viewportProps; its default rendering remains unchanged.

| Entry | Owner | Observable invariant |
| --- | --- | --- |
| Scroll long list | Radix native viewport + TanStack | Viewport and overscan render a bounded set, with logical position and set size |
| Jump to item | Component ref, TanStack geometry | Clamped index scrolls within the viewport; no domain changes |
| Resize or measured-height change | TanStack measurement | Actual item heights determine positions |
| Focus interactive child and scroll | Component focused key | Focused row stays mounted, bounded to one additional item |
| Remove focused item | App data / viewport fallback | If focus is lost, restore it to the viewport rather than an unrelated row |
| Render all | App controlled option | Native list contains every item rather than hiding rows from sequential navigation |
| Empty list | App data | Labeled region and empty status, no phantom rows |

Stable unique keys are required. Keep estimated item size positive and constrain
the viewport; the component measures actual row heights. Apps own selection,
content and navigation. Virtualized DOM is incomplete for browser Find,
screen-reader traversal and Tab through offscreen controls. Offer an app-owned
accessible alternative (filtered/paginated list or controlled `virtualize=false`
for a manageable number of items); this is not an ARIA grid or listbox.
