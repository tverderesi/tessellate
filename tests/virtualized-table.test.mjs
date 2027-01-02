import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Table } from '@tverderesi/tessellate/table';
import { VirtualizedTable } from '@tverderesi/tessellate/virtualized-table';
import { componentDocumentation } from '../docs/component-documentation.mjs';

const rows=[{id:'a',name:'Alpha'},{id:'b',name:'Beta'}];
const columns=[{id:'name',header:'Name',rowHeader:true,cell:x=>x.name},{id:'id',header:'ID',cell:x=>x.id}];
const props={rows,columns,label:'Documents',getRowKey:x=>x.id};

test('Table keeps its default native structure and supports additive container props',()=>{
  const ordinary=renderToStaticMarkup(h(Table,{'aria-label':'Old table'}));
  assert.match(ordinary,/data-slot="table-container" class="relative w-full overflow-x-auto"/);
  assert.match(ordinary,/<table[^>]*aria-label="Old table"/);
  const named=renderToStaticMarkup(h(Table,{containerProps:{role:'region','aria-label':'Scrolling container',tabIndex:0}}));
  assert.match(named,/data-slot="table-container" role="region" aria-label="Scrolling container" tabindex="0"/);
});

test('VirtualizedTable render-all preserves meaningful native headers and logical row indices',()=>{
  const html=renderToStaticMarkup(h(VirtualizedTable,{...props,virtualize:false}));
  assert.match(html,/<table[^>]*aria-label="Documents" aria-rowcount="3"/);
  assert.match(html,/aria-rowindex="1"/);
  assert.match(html,/aria-rowindex="2"/);
  assert.match(html,/aria-rowindex="3"/);
  assert.match(html,/<th[^>]*scope="col">Name/);
  assert.match(html,/<th[^>]*scope="row"[^>]*>Alpha/);
  assert.match(html,/>Beta</);
  assert.doesNotMatch(html,/role="grid"|ds-virtual-table-spacer/);
  const empty=renderToStaticMarkup(h(VirtualizedTable,{...props,rows:[]}));
  assert.match(empty,/role="status"[^>]*>No rows/);
  assert.equal(componentDocumentation['shadcn/table'].patterns[0].importPath,'@tverderesi/tessellate/virtualized-table');
});
