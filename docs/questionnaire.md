# Questionnaire

Based on the pinned MIT [Base Nova adapter](https://github.com/shadcn-ui/ui/blob/9e3d25c63d68a5ea920675164d574a1a7b495029/apps/v4/registry/bases/base/ui/questionnaire.tsx) and [example](https://github.com/shadcn-ui/ui/blob/9e3d25c63d68a5ea920675164d574a1a7b495029/apps/v4/registry/bases/base/examples/questionnaire-example.tsx).
The official `@shadcn/react/questionnaire` 0.3.1 engine owns active item,
native answer controls, validation, shortcuts, progress and navigation.
Tessellate styles those parts without implementing a second state machine.

Use compound parts when the app needs custom composition. The optional
`QuestionnaireSurvey` accepts a single descriptive question collection and
maps it to native parts; application owns persistence, transport, branching,
cancellation, copy and submission. Pass stable unique names and choice values;
the collection passed to the root also enables server-rendered progress.
Use native FormData on submit (`getAll` for multiple choices). An optional item
can be explicitly skipped. Pass localized navigation labels and each input's
accessible label. The convenience wrapper exposes `onItemChange` and controlled
`item` as the primitive does. To perform domain-specific validation, use
compound items and controlled navigation instead of inventing hidden form state.

| Entry point | Owner | Invariant / observable proof |
| --- | --- | --- |
| Question and choices | Official root/items and browser inputs | Radio is exclusive; checkbox choices can coexist; disabled choice cannot commit; labels and focus visible |
| Next/Previous/Skip | Official navigation | Required item blocks advancement with visible error; optional skip omits an answer; back preserves selected values |
| Text and submission | Browser FormData, official primitive; caller handler | Native input name is the item name; selected values and text appear as entries; no implicit network or persistence |
| Letter/number shortcuts | Official primitive | Shortcut selects enabled choice; input typing remains input; native navigation buttons remain keyboard reachable |
| Empty data | Convenience wrapper | Explicit empty status and no misleading navigation |

Use `npm test`, `npm run build-site`, and built browser Questionnaire checks.
Fictional fixtures only; no clinical/customer data, transport, branching
service, or custom external schema is included. Native accessibility automated
evidence is not a screen-reader device certification; no matched-pixel claim.
