# Storybook documentation — verification PStack

This contract covers the **documentation surface**, not every component interaction.
Use the shared [PStack guide](https://github.com/tverderesi/arch_docs/blob/main/verification-pstack.md),
the [component recipe](./component-recipe.md) for the component itself, and the
[MCP documentation PStack](./mcp-documentation-pstack.md) for machine readers.

## Contract and ownership

The published entry is [Storybook](https://tessellate-ds.vercel.app/storybook/).
A reader should find one neutral component page, understand its supported API,
see and try actual variants, copy the right example, and find the same guidance
in MCP. The docs page is not a product screen; changing a component's recipe,
app theme, locale or data model must not alter unrelated documentation chrome.

| Entry point | State / content owner | Invariant | Observable proof |
| --- | --- | --- | --- |
| Component navigation and Docs route | Storybook index, story metadata, `docs/shadcn-coverage.json`, `docs/component-documentation.mjs` | One canonical entry for each available component; neutral name and stable route/anchor; planned entries and compatibility aliases are not separate pages | Built index and actual Docs page resolve; all-component reference matches canonical names, anchors and count |
| Summary, props, import, usage guidance and accessibility | `docs/shadcn-component-catalog.mjs`, `docs/component-catalog.mjs`, `docs/component-guidance.mjs`, shared documentation projection | The same source record feeds Docs and MCP; no duplicate copy, fabricated default or unregistered API | Rendered section matches canonical values; primary and nested patterns expose their own specific API and guidance |
| Key props, import and nested-pattern disclosures | `.storybook/ComponentDocs.tsx` and `.storybook/component-docs.css`; browser owns native details state | Consistent 14px docs typography, readable wrap, native marker and keyboard operation, visible focus, no unintended horizontal overflow; docs styling never leaks into component previews | Open/close via Enter/Space, focused disclosure visible, inspect 390px prop table and actual visual sample; run axe in the docs scope |
| Code panel and copy | Canonical record `example`; Storybook Canvas/Source owns syntax highlighting and Copy UI | Example and import path match the published package, not an incoherent generated snippet; copied source is exact even if syntax decoration differs | Type-check examples; open the Source block and verify displayed/copyable text for representative primary/nested records |
| Component canvas, Controls and Actions | Story's own args, play function and real component state | Controls actually change visible output; callbacks are observable; no claims based on screenshots alone; recipe/theme is selected, not replaced by docs CSS | Built Storybook manager and iframe interactions, keyboard/focus, appropriate axe/contrast, meaningful state/variant stories |
| Legacy links and deep links | `public/legacy-storybook-links.js` | Recognized old identifiers migrate while args, globals and unrelated hashes survive; unknown/external paths are not rewritten | Unit fixtures for valid and invalid links; verify relevant live deep link if routes changed |

## Required verification

Run in Node 24 from the repo, with synthetic example data only:

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm run build-site
npm exec -- playwright install --with-deps --only-shell chromium
npm run test:storybook
```

For a focused docs PR, run the following in addition to the package checks and
site build (set `CHROME_PATH` only when using an already installed Chromium).
The full browser suite remains the normal Package CI gate.

```sh
node --test tests/component-documentation.test.mjs tests/shadcn-coverage.test.mjs tests/storybook-links.test.mjs tests/storybook-font.test.mjs
node --test tests/browser/component-docs-format.test.mjs tests/browser/component-docs-contract.test.mjs
```

Use the final `site-static/storybook/` build, not just the dev server. Inspect at
least one changed Docs page at desktop and narrow width in the actual browser;
look for inherited font, clipped text, contrast, focus and overflowing code/table
content. Use the canonical reference to verify new and changed records, and
run the relevant component stories; no new canonical route for nested patterns.
For changes to example data, test a meaningful missing/invalid/denied path.

## Evidence and rollout

Record the exact PR head/base and output of package and browser tests; include
the relevant docs/story routes, actual responsive/keyboard/axe results and
before/after evidence when visual formatting matters. After authorized normal
merge, verify exact main CI and the live Storybook route/index; verify the live
artifact and distinguish that from a local visual inspection if browser access
is unavailable. A source/package change is not an npm release.

The existing [historical Storybook checklist](./storybook-checklist.md) records
prior sweeps, not current route totals. The [coverage manifest](./shadcn-coverage.json)
is authoritative. Chromium and representative recipe/app-theme checks do not
certify Firefox, Safari, every theme, screen reader hardware or pixel parity.
