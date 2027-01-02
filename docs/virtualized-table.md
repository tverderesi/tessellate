# Virtualized Table

Use when a large, already-loaded dataset should scroll with bounded DOM cost. This pattern wraps the existing native Table primitives and uses TanStack Virtual for measured rows. Import the flat component and its CSS. Rows and column renderers are controlled by the application; filtering, sorting, editing, selection, fetching, pagination and business logic remain app-owned.

- Supply unique, stable row keys. Do not use a positional index for mutable or reordered records.
- Use a constrained height (default 320), estimated positive row height (default 44), and stable column widths. Variable rows are measured after rendering.
- The containing region is focusable and natively scrollable in both axes; the header stays sticky by default. A single focused row remains mounted outside the visible window. If a focused row disappears and focus falls back to the document body, focus returns to the scroll region.
- Native table and header associations are retained. Logical row counts and indices include the header; spacer rows are hidden from the accessibility tree. This is not an interactive ARIA grid and does not provide grid-keyboard navigation.
- Offscreen rows are not mounted, so neither browser Find nor linear assistive-technology navigation can reach them until rendered. Offer a filtered, paginated nonvirtual view when needed; `virtualize={false}` renders all supplied rows with the same columns.
- Use the imperative `scrollToIndex` and `focus` handle for application-owned jumps. Keep server-side query behavior outside the component.
- Horizontal virtualization and grouped/merged rows are not implemented.
