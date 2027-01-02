# MCP documentation — verification PStack

The public documentation endpoint [`/mcp`](https://tessellate-ds.vercel.app/mcp)
rewrites to `/api/mcp` in `vercel.json`. It is a read-only, stateless, HTTP MCP
server, not a design-system installer, application backend, or data connector.
Use the shared [PStack guide](https://github.com/tverderesi/arch_docs/blob/main/verification-pstack.md)
and the separate [Storybook documentation PStack](./storybook-documentation-pstack.md).

## Contract and ownership

The source of truth is the same `componentDocumentation` projection consumed
by Storybook: `docs/component-catalog.mjs`, `docs/shadcn-component-catalog.mjs`,
`docs/component-guidance.mjs`, and `docs/component-documentation.mjs`.
`api/mcp.mjs` owns the transport, schema, and response envelope only. Do not
load application data, secrets, prompts from users, or executable content as
documentation. Do not give an agent permission to write or publish.

| Entry point | State / content owner | Invariant | Observable proof |
| --- | --- | --- | --- |
| MCP initialize and tool discovery | Official MCP SDK and `api/mcp.mjs` | Stateless Web Standard Streamable HTTP; exactly `list_components` and `get_component`; both read-only, idempotent, non-destructive, not open world | Official SDK client initializes through actual loopback HTTP handler, sees correct server name/version and only the two annotated tools |
| `list_components({})` | Canonical records and coverage manifest | Stable canonical name, summary and import path; exactly the available official records plus admitted original Tessellate components; no duplicate legacy aliases or planned entries | Complete listing equals canonical projection; unique names, supported package paths, no leaked planned entries |
| `get_component({name})` | Canonical record projection | Full props/defaults, imports, CSS, example, style choices, do/don’t, accessibility and nested patterns exactly match canonical records; text JSON equals structuredContent | Fetch every listed record via SDK, compare both output representations and actual exports; compile published examples against package declarations |
| Unknown name, alias or invented tool/extra arguments | Strict Zod tool schema and MCP SDK | Explicit error, never a guessed record, partial docs, dynamic execution or a silent fallback | Use known-invalid, planned, nested-only and unknown tool inputs; assert error and no success record |
| HTTP boundary | `handleMcpRequest` and bounded UTF-8 JSON reader | POST only; same-origin or no Origin; application/json (parameters allowed); at most 16 KiB by byte count; malformed JSON/UTF-8, unsupported methods and other origins rejected; responses are no-store | Assert 403/405/415/413/400 status and JSON-RPC error shapes on local fixtures, valid request returns no-store; no external effects |
| Deployment, aliases and availability | Normal main CI, Vercel rewrite, published build | Public endpoint exposes the matching deployed canonical records, not stale or unshipped paths | After exact main CI, call production `list_components` and representative `get_component` with read-only requests; compare names and changed records, including nested patterns; no deployment settings altered |

## Required verification

Use Node 24 and the actual official SDK integration test, not merely imported
objects or a mocked MCP response. The local HTTP fixture binds loopback only,
uses the real Web Request/Response handler, and never invokes app services.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm test
node --test tests/mcp.test.mjs tests/component-documentation.test.mjs tests/shadcn-coverage.test.mjs
npm run build-site
npm run test:storybook
```

Run build-site and the docs browser contract when records, names, links,
examples or documentation rendering change; verify both consumers.
If a new canonical component is admitted, validate import and CSS subpaths,
update the coverage record and Storybook example in the same change.
Compatibility patterns stay nested with their own genuine import path;
context-dependent snippets must declare the required local fixture or be
rewritten as compilable examples. Do not present placeholder or speculative
props as implemented.

## Production smoke (read-only)

```sh
curl -fsS 'https://tessellate-ds.vercel.app/mcp' \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  --data '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"list_components","arguments":{}}}'
curl -fsS 'https://tessellate-ds.vercel.app/api/mcp' \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  --data '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"get_component","arguments":{"name":"shadcn/alert"}}}'
```

Check HTTP success **and** parsed result, not merely status 200. The official
SDK test is the protocol evidence; these small calls only verify deployment
content and availability. Replace the component name with the changed canonical
record. No secret, user data or destructive requests belong in production smoke.

Record exact PR head/base, test results, package exports, canonical data
comparison, negative fixtures and production response evidence after merge.
If production is stale, report it separately and verify later rather than
changing hosting or weakening checks. This does not certify every third-party
MCP client or load/security limits beyond the tested contract.
