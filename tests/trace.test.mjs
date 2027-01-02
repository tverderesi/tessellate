import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createElement as h} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import * as trace from '@tverderesi/tessellate/trace';
import * as compat from '@tverderesi/tessellate/shadcn/trace';
test('Trace compound exports and accessible visible states on SSR',()=>{
 for(const name of ['Trace','TraceLine','TraceIcon','TraceTitle','TraceDescription','TraceCollapsible','TraceCollapsibleTrigger','TraceCollapsibleContent','TraceLog'])assert.equal(trace[name],compat[name]);
 const html=renderToStaticMarkup(h(trace.TraceLog,{label:'Build activity',entries:[
  {id:'a',title:'Prepare',description:'18 ms'},
  {id:'b',title:'Check',status:'error',details:'One check failed.'},
  {id:'c',title:'Queue',status:'pending'}
 ]}));
 assert.match(html,/role="list" aria-label="Build activity"/);
 assert.match(html,/data-status="error"/);assert.match(html,/>Error</);assert.match(html,/>Pending</);assert.match(html,/>Complete/);
 assert.match(html,/aria-expanded="false"/);assert.doesNotMatch(html,/One check failed\./);
 assert.match(renderToStaticMarkup(h(trace.TraceLog,{entries:[],label:'Build activity'})),/role="status"/);
});
