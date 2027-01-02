import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ScrollArea } from '@tverderesi/tessellate/scroll-area';
import { VirtualizedScrollArea } from '@tverderesi/tessellate/virtualized-scroll-area';
import { componentDocumentation } from '../docs/component-documentation.mjs';

test('existing ScrollArea keeps children and accepts additive viewport semantics', () => {
  const before = renderToStaticMarkup(h(ScrollArea, null, 'Original'));
  assert.match(before, /data-slot="scroll-area"/);
  assert.match(before, /data-slot="scroll-area-viewport"/);
  assert.match(before, /Original/);
  assert.doesNotMatch(before, /aria-label="Test"/);
  const named = renderToStaticMarkup(h(ScrollArea, {viewportProps:{role:'region','aria-label':'Test',tabIndex:0}}, 'Original'));
  assert.match(named, /data-slot="scroll-area-viewport" role="region" aria-label="Test" tabindex="0"/);
});

test('nonvirtual fallback exposes all native list items and their logical positions', () => {
  const items = [{id:'a', label:'Alpha'}, {id:'b', label:'Beta'}];
  const html = renderToStaticMarkup(h(VirtualizedScrollArea, {
    items, label:'Documents', getItemKey:x=>x.id, renderItem:x=>x.label, virtualize:false,
  }));
  assert.match(html, /aria-label="Documents"/);
  assert.match(html, /role="listitem" aria-posinset="1" aria-setsize="2"/);
  assert.match(html, /role="listitem" aria-posinset="2" aria-setsize="2"/);
  assert.match(html, /Alpha/);
  assert.match(html, /Beta/);
  assert.doesNotMatch(html, /translateY/);
  const empty = renderToStaticMarkup(h(VirtualizedScrollArea, {items:[],label:'Documents',getItemKey:x=>x.id,renderItem:x=>x.label}));
  assert.match(empty, /role="status"[^>]*>No items/);
  assert.doesNotMatch(empty, /role="listitem"/);
  assert.equal(componentDocumentation['shadcn/scroll-area'].patterns[0].importPath, '@tverderesi/tessellate/virtualized-scroll-area');
});
