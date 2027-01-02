# Sidebar

Adapted from pinned MIT [Base Nova Sidebar](https://github.com/shadcn-ui/ui/blob/9e3d25c63d68a5ea920675164d574a1a7b495029/apps/v4/registry/bases/base/ui/sidebar.tsx) and its [example](https://github.com/shadcn-ui/ui/blob/9e3d25c63d68a5ea920675164d574a1a7b495029/apps/v4/registry/bases/base/examples/sidebar-example.tsx). The provider owns desktop collapse and separate mobile disclosure. Existing Sheet (Radix Dialog) owns the modal focus trap and Escape. Existing Tooltip owns delayed hints; Base UI useRender owns polymorphic link/button composition.

Import sidebar.css. Render the sidebar and main content under one provider; use normal application links with visible text, icon and an accessible label. Use controlled open/onOpenChange to persist desktop preferences yourself; unlike upstream, no implicit cookie or storage writes. SidebarInset is the main landmark; do not nest it within another main. App owns active route, links, subnavigation, permissions, localization and action handlers. Ctrl/Command+B toggles when focus is within the provider or the page body, not while editing text. Keep a visible trigger outside the collapsible region. Icon collapse is intended for icon-bearing entries; their labels remain accessible. Offcanvas hides the entire sidebar from focus and accessibility. Desktop is a sticky flex panel, not a page-global fixed overlay, so it can compose within application layouts. Mobile uses a modal sheet, including an accessible close control, makes the background inert, and restores focus to its opener.

| Entry | State owner | Observable invariant |
| --- | --- | --- |
| Desktop trigger / shortcut | Provider, controlled app when supplied | open change callback and accessible expanded state agree; no hidden focus in offcanvas |
| Icon collapse | Compound styling | Link name remains accessible and tooltip available; no app navigation is changed |
| Mobile trigger / Escape / close | Sheet and provider | Separate drawer state; focus trapped and restored; no desktop preference mutation |
| Navigation item / action | Application | Native link/button semantics; aria-current provided by app; no implicit routing |
| Responsive breakpoint | matchMedia + provider | Drawer below 768px; desktop state retained; no stale modal on desktop |
| Static / variant / side | Compound layout | No collapse for static sidebar; left/right and sidebar/floating/inset layouts |

Verification: npm test, npm run build-site and the built Sidebar browser suite across recipes and a mobile viewport. Synthetic navigation only. No screen-reader certification or matched-pixel claim.
