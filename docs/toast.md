# Toast contract

The [shadcn Toast reference](https://ui.shadcn.com/docs/components/toast) is the
catalog entry; the [Base UI Toast primitive](https://base-ui.com/react/components/toast)
(locked package 1.9.0) owns timer, focus, action and dismissal lifecycle. The app
provides localizable notification text and owns domain side effects. Tessellate
composes the stack, status icons and reusable Button close/action controls;
the compound primitives and global manager factory remain available.

| State | Event | Owner | Observable invariant |
| --- | --- | --- | --- |
| Empty | add | Base UI manager | Toast announces once and does not steal trigger focus |
| Displayed | F6 | Base UI viewport | Keyboard focus reaches the notifications |
| Displayed | close | Base UI manager | Only the chosen toast is removed |
| Displayed | action | App callback | App chooses whether to close; no implicit domain side effect |

The default example mirrors the shadcn event-created message and shows a
compact popover idiom; this is not a pixel-matched upstream visual claim.
Unlike the upstream collapsed stack, Tessellate presents readable full cards
within the viewport, including dismiss controls which remain exposed to assistive technology even when not focused. CSS is theme-local: shadcn popover tokens, DaisyUI alert
semantic tint and base tokens, plus optional custom `--ds-toast-*` variables.
Promise/timer timing and full swipe/limit behavior are not yet verified by
Tessellate. Avoid critical expiring actions and keep the equivalent app action
available.
