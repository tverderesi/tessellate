# Data Table
Use the flat Data Table import for a complete, in-memory result set. The app owns
stable row IDs, column accessors, cell formatting and all data writes. TanStack
owns sorting, filtering and pagination; shared Table, Input and Button render
the state. Use plain, labelled column headings when sorting is enabled.

| State | Event | Result |
| --- | --- | --- |
| Any page | Filter text changes | Filter the named column and go to the first page. |
| Unsorted or sorted | Activate a sortable heading | Update one active sort with semantic aria-sort. |
| First or last page | Use pagination | Move within bounds; the unavailable direction is disabled. |
| No matching rows | Render | Keep the headers, show the empty message and disable navigation. |

This is based on the [Radix Data Table tutorial](https://ui.shadcn.com/docs/components/radix/data-table) and its
[pinned payments demo source](https://github.com/shadcn-ui/ui/blob/b37b8de86abf8da35698ac8a0249118959330ed6/apps/v4/examples/radix/data-table-demo.tsx),
with a pinned stable TanStack v8 API. The visual benchmark is the payments
example's table/filter/pagination regions; selection, column menus and actions
are not included in this first slice. The DaisyUI recipe follows the standard
table's base-surface, row-divider and cell-spacing conventions. Custom styles
can override the component tokens without changing browser semantics.
