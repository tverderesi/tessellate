# Code Block contract

Based on [MIT shadcn Base UI Code Block](https://github.com/shadcn-ui/ui/blob/9e3d25c63d68a5ea920675164d574a1a7b495029/apps/v4/registry/bases/base/ui/code-block.tsx),
[its Rhea stylesheet](https://github.com/shadcn-ui/ui/blob/9e3d25c63d68a5ea920675164d574a1a7b495029/apps/v4/registry/styles/style-rhea.css)
and [interactive example](https://github.com/shadcn-ui/ui/blob/9e3d25c63d68a5ea920675164d574a1a7b495029/apps/v4/examples/base/code-block-demo.tsx).
Native scroll/selection and Button activation manage real keyboard behavior.
Tessellate adds `CodeSnippet` for recurring header, copy and controlled wrap
composition; compound parts remain usable separately.

| Entry | Owner | Observable invariant |
| --- | --- | --- |
| Render source / terminal output | Native pre/code | Literal source, never executed; left-to-right text; keyboard scroll |
| Toggle wrap | App state | Layout changes, source and copied text do not |
| Copy | Browser Clipboard API; local status | Success announces only after resolved write; denial is explicit, no insecure fallback |
| Change snippet during copy | Local request ownership | Previous write result cannot advertise success for new text |
| Number or mark lines | Component | Markers are not part of source; diff state also has non-color cues |
| Highlight | Optional Shiki entry | Local lazy grammar, unknown language falls back to plain; no HTML injection |

The separate `@tverderesi/tessellate/code-block/highlight` export uses locked
Shiki 3.23.0 and the JavaScript regex engine, no WASM; the plain source component
does not import that entry. App themes control color scheme and code tokens. Token colors mix with the active foreground for contrast rather than exactly copying the upstream code palette. Localize content, action, and optional per-line variant labels in the app.
The default story uses the pinned interactive layout, neutral example model name
and a downloadable fictional source; exact pixel parity is not claimed.
