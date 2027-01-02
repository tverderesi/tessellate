import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import test from 'node:test';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import endpoint from '../api/mcp.mjs';
import { componentDocumentation } from '../docs/component-documentation.mjs';

async function listen() {
  const requests = [];
  const listener = createServer(async (req, res) => {
    try {
      const request = new Request('http://127.0.0.1' + req.url, {
        method: req.method,
        headers: req.headers,
        ...(req.method === 'POST' ? { body: Readable.toWeb(req), duplex: 'half' } : {}),
      });
      const response = await endpoint.fetch(request);
      requests.push({ method: req.method, status: response.status });
      res.writeHead(response.status, Object.fromEntries(response.headers));
      if (response.body) await pipeline(Readable.fromWeb(response.body), res);
      else res.end();
    } catch {
      res.destroy();
    }
  });
  listener.listen(0, '127.0.0.1');
  await once(listener, 'listening');
  return {
    requests,
    url: new URL(`http://127.0.0.1:${listener.address().port}/api/mcp`),
    close: () => new Promise((resolve, reject) => {
      listener.close((err) => err ? reject(err) : resolve());
      listener.closeAllConnections();
    }),
  };
}

test('official MCP client initializes over HTTP and reads only known component docs', async () => {
  const fixture = await listen();
  const client = new Client({ name: 'shared-ds-integration-test', version: '0.1.0' });
  try {
    await client.connect(new StreamableHTTPClientTransport(fixture.url));
    assert.deepEqual(client.getServerVersion(), { name: 'shared-design-system-docs', version: '0.1.0' });
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map(({ name }) => name).sort(), ['get_component', 'list_components']);
    assert.ok(tools.every(({ annotations }) => annotations.readOnlyHint && !annotations.openWorldHint && !annotations.destructiveHint));
    const listing = await client.callTool({ name: 'list_components', arguments: {} });
    const admitted = JSON.parse(readFileSync(new URL('../docs/shadcn-coverage.json', import.meta.url))).items.filter(({ status }) => status === 'available');
    const expectedPaths = {
      ...Object.fromEntries(admitted.map(({ name, importPath }) => ['shadcn/' + name, importPath.slice('@tverderesi/tessellate/'.length)])),
      'markdown-content': 'markdown-content',
      'diagram-canvas': 'diagram-canvas',
      'keyboard-grid': 'keyboard-grid',
      stepper: 'stepper',
    };
    assert.deepEqual(listing.structuredContent.components.map(({ name }) => name), Object.keys(expectedPaths));
    const expectedListing = { components: Object.values(componentDocumentation).map(({ name, summary, importPath }) => ({ name, summary, importPath })) };
    assert.deepEqual(listing.structuredContent, expectedListing);
    assert.deepEqual(JSON.parse(listing.content[0].text), expectedListing);
    for (const [name, path] of Object.entries(expectedPaths)) {
      const reply = await client.callTool({ name: 'get_component', arguments: { name } });
      assert.deepEqual(reply.structuredContent, componentDocumentation[name]);
      assert.deepEqual(JSON.parse(reply.content[0].text), componentDocumentation[name]);
      assert.equal(reply.structuredContent.importPath, '@tverderesi/tessellate/' + path);
      assert.ok(reply.structuredContent.example.includes('/' + path));
    }
    const menu = await client.callTool({ name: 'get_component', arguments: { name: 'shadcn/dropdown-menu' } });
    assert.equal(menu.structuredContent.patterns[0].title, 'List-driven actions');
    assert.match(menu.structuredContent.patterns[0].example, /items=/);
    for (const name of ['field', 'button', 'dropdown-menu', 'command-palette', 'popup-select', 'tooltip-sdk', 'pane-resize-handle', 'disclosure']) {
      const duplicate = await client.callTool({ name: 'get_component', arguments: { name } });
      assert.equal(duplicate.isError, true, name);
    }
    // Every planned record and nested compatibility name is excluded as a top-level lookup.
    const planned = JSON.parse(readFileSync(new URL('../docs/shadcn-coverage.json', import.meta.url))).items.filter(({status})=>status!=='available');
    const nested = Object.values(componentDocumentation).flatMap(({patterns=[]})=>patterns.map(({name})=>name));
    for (const name of [...planned.map(({name})=>'shadcn/'+name), ...nested]) {
      const rejected=await client.callTool({name:'get_component',arguments:{name}});
      assert.equal(rejected.isError,true,name);
      assert.equal(rejected.structuredContent,undefined,name);
    }
    for (const args of [{name:'shadcn/alert',extra:true}, {}, {name:1}]) {
      const rejected=await client.callTool({name:'get_component',arguments:args});
      assert.equal(rejected.isError,true);
      assert.equal(rejected.structuredContent,undefined);
    }
    // An invented tool must not become executable surface.
    const unknownTool=await client.callTool({name:'install_component',arguments:{name:'shadcn/alert'}});
    assert.equal(unknownTool.isError,true);
    assert.equal(unknownTool.structuredContent,undefined);
    const invalidList=await client.callTool({name:'list_components',arguments:{extra:true}});
    assert.equal(invalidList.isError,true);
    const invalid = await client.callTool({ name: 'get_component', arguments: { name: '../unknown' } });
    assert.equal(invalid.isError, true);
    assert.equal(invalid.structuredContent, undefined);
    assert.ok(fixture.requests.some(({ method, status }) => method === 'POST' && status === 202));
  } finally {
    await client.close();
    await fixture.close();
  }
});

test('invalid origins, unsupported methods, and oversized or malformed requests are refused', async () => {
  const contentType = { 'Content-Type': 'application/json' };
  const url = 'https://shared-ds.example/api/mcp';
  const make = (method, headers = {}, body) => new Request(url, { method, headers, body });
  const handle = (request) => endpoint.fetch(request);
  assert.equal((await handle(make('POST', { ...contentType, Origin: 'https://unrelated.example' }, '{}'))).status, 403);
  assert.equal((await handle(make('GET'))).status, 405);
  assert.equal((await handle(make('DELETE'))).status, 405);
  assert.equal((await handle(make('POST', {}, '{}'))).status, 415);
  assert.equal((await handle(make('POST', contentType, '{'))).status, 400);
  assert.equal((await handle(make('POST', contentType, 'x'.repeat(16 * 1024 + 1)))).status, 413);
});

test('HTTP MCP boundary counts actual bytes, accepts same origin, and returns no-store',async()=>{
  const url='https://shared-ds.example/api/mcp';
  const headers={'Content-Type':'application/json; charset=utf-8','Accept':'application/json, text/event-stream'};
  const handle=(body,extra={})=>endpoint.fetch(new Request(url,{method:'POST',headers:{...headers,...extra},body}));
  const init=JSON.stringify({jsonrpc:'2.0',id:1,method:'initialize',params:{protocolVersion:'2025-06-18',capabilities:{},clientInfo:{name:'boundary-test',version:'1'}}});
  for(const extra of [{},{Origin:new URL(url).origin}]){
    const response=await handle(init,extra);
    assert.equal(response.status,200);
    assert.equal(response.headers.get('Cache-Control'),'no-store');
    const parsed=await response.json();
    assert.equal(parsed.result.serverInfo.name,'shared-design-system-docs');
  }
  const errors=[
    [init,{'Content-Length':String(16*1024+1)},413],
    [JSON.stringify({value:'é'.repeat(8200)}),{},413],
    [new Uint8Array([0xff]),{},400],
  ];
  for(const [body,extra,status] of errors){
    const response=await handle(body,extra);
    assert.equal(response.status,status);
    assert.equal(response.headers.get('Cache-Control'),'no-store');
    const error=await response.json();
    assert.equal(error.jsonrpc,'2.0');
    assert.ok(error.error);
    assert.equal(error.result,undefined);
  }
});
