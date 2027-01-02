# Chart contract

Adapted from [the pinned MIT shadcn Chart component](https://github.com/shadcn-ui/ui/blob/c666d3cf934de461faf5ebfb24717cf06ab3bbd5/apps/v4/registry/new-york-v4/ui/chart.tsx) and [interactive bar demo](https://github.com/shadcn-ui/ui/blob/b19754fa65a9b47d361d1c4c3d4167505fdaf41c/apps/v4/examples/base/chart-demo.tsx).
Recharts 3.11.3 owns responsive geometry, tooltip interaction, chart accessibility
and keyboard navigation. Tessellate owns scoped config/presentation of colors,
tooltip and legend, not data fetching or selection meaning.

| Entry | State owner | Observable invariant |
| --- | --- | --- |
| Chart mounts or resizes | Recharts | Geometry responds to available width; data is unchanged |
| Choose desktop or mobile in demo | App | Chosen series and pressed button match; no domain writes |
| Focus chart and move with arrows | Recharts | Precise values are also represented in accessible text/data |
| Change theme | App palette / Tessellate | Each chart's series colors are scoped; labels do not change |
| Invalid CSS config | Tessellate | Invalid keys/values cannot add CSS declarations or selectors |

Use a chart-specific accessible title and equivalent plain-text summary or data
table. The default interactive bar demo shares the upstream sample data and
layout, with explicitly accurate date description and accessible data table.
Not all Recharts layouts have been tested; no general chart or pixel-parity claim.
