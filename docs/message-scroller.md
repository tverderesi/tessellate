# Message Scroller

The matching [Base Rhea adapter](https://github.com/shadcn-ui/ui/blob/9e3d25c63d68a5ea920675164d574a1a7b495029/apps/v4/registry/bases/base/ui/message-scroller.tsx) and [example](https://github.com/shadcn-ui/ui/blob/9e3d25c63d68a5ea920675164d574a1a7b495029/apps/v4/registry/bases/base/examples/message-scroller-example.tsx) are pinned MIT upstream references. Tessellate uses official `@shadcn/react/message-scroller` from version 0.3.1, not a rewritten scroll engine.

Import the flat package subpath plus `styles/message-scroller.css`. Use a constrained height. A provider owns scroll state; retain it across updates to a conversation. Stable message IDs are needed to jump to a record and preserve the visible row on prepend. Mark deliberate turn anchors through `scrollAnchor` or the convenience `isAnchor` callback, not through CSS.

- Use `autoScroll` only when following live output is wanted. When readers scroll away, they can return with the native jump control.
- `defaultScrollPosition` is a one-time opening position for saved threads; remount for a different transcript. Choices: start, end, last-anchor.
- `preserveScrollOnPrepend` is the upstream viewport option. Keep old IDs stable when adding history.
- Use `useMessageScroller`, `useMessageScrollerScrollable` and `useMessageScrollerVisibility` within the provider for navigation, visibility and state. App owns messages, network, pagination, transport, and persistence.
- `MessageTranscript` is an optional data-driven composition. Provide locale-appropriate transcript and jump labels, mark the log busy while streaming, and keep authors legible. The upstream region is focusable and content is a live log restricted to additions. A hidden jump control is inert and not a tab stop.
- This is not row virtualization: use the compound component when specialized transcript layout is needed. The official content-visibility optimization retains DOM records.
- The example uses fictional in-memory text, not a network/chat service. It preserves the core upstream layout and behavior but does not claim pixel parity or screen-reader device certification.
