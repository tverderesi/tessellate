# Trace

Based on the pinned MIT [Base Nova Trace](https://github.com/shadcn-ui/ui/blob/9e3d25c63d68a5ea920675164d574a1a7b495029/apps/v4/registry/bases/base/ui/trace.tsx) and [upstream examples](https://github.com/shadcn-ui/ui/blob/9e3d25c63d68a5ea920675164d574a1a7b495029/apps/v4/registry/bases/base/examples/trace-example.tsx). The compound parts present compact event rows; the existing Radix Collapsible adapter owns disclosure state, focus and keyboard activation. `TraceLog` maps caller-supplied observable events to rows, explicit status text, optional details and an empty state. No AI SDK, transport, tool execution, telemetry storage or generated reasoning.

Use stable event IDs, meaningful title and user-visible status, and pass only information intended for the viewer. Application owns event provenance, access control, execution lifecycle, networking, persistence, cancellation, and announcement policy. Default status is complete in the convenience component; compound status is optional. Keep tool outputs/links inside details, not nested inside a trigger button. Import trace.css. Custom themes can override local CSS variables; running motion respects reduced-motion preferences. Long content wraps rather than clipping silently.

| Entry | Owner | Observable invariant |
| --- | --- | --- |
| Static event / status | Application + TraceLog mapping | Stable ordered rows; visible status text distinct from icon/color; no implicit action |
| Expand / collapse | Radix Collapsible | Native button, accessible expanded state; Enter/Space toggle and collapsed details are hidden |
| Controlled disclosure | Caller and Radix | Open state and callback agree; component does not reset on other rows changing |
| Live event update | Application | Same ID updates text/status without replacing a disclosure or moving focus |
| Empty / narrow | Presentation | Explicit empty state; labels and details wrap, control reachable, reduced motion |

Run npm test, npm run build-site and the built Trace browser suite. Demo fixtures are invented build events, not private reasoning, real agent logs or backend data. No matched-pixel or screen-reader certification.
