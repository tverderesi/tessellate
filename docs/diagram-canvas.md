# Diagram Canvas

Use the flat `@tverderesi/tessellate/diagram-canvas` import and its opt-in
`styles/diagram-canvas.css`. This is a Tessellate composition inspired by the
React Flow UI shadcn registry, not an official shadcn core catalog entry.

| Boundary | Owner |
| --- | --- |
| Pan, zoom, coordinates, pointer capture and keyboard movement | React Flow |
| Default node, theme tokens and Button-based controls | Tessellate |
| Node and edge arrays, persistence, valid connections and actions | App |

The component emits node changes and connection intents and never persists
data. Without an edit handler, that gesture is unavailable. Read-only mode
disables movement and connection creation but preserves exploration and zoom.
The app may set `--ds-diagram-ink`, `--ds-diagram-surface`,
`--ds-diagram-card`, `--ds-diagram-border`, `--ds-diagram-focus`, and
`--ds-diagram-radius` on an ancestor. The standard recipes supply defaults.

Node IDs must stay stable. Custom domain renderers belong in `nodeTypes` and
`edgeTypes`; use the app's accessible controls for any link-creation operation
that otherwise requires dragging. Do not enable diagram gestures as a
substitute for domain validation.
