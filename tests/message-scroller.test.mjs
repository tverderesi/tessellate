import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createElement as h} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {MessageScrollerProvider, MessageTranscript, MessageScroller, MessageScrollerViewport,
  MessageScrollerContent, MessageScrollerItem, MessageScrollerButton, useMessageScroller} from '@tverderesi/tessellate/message-scroller';
import {componentDocumentation} from '../docs/component-documentation.mjs';

test('message transcript preserves upstream native region/log semantics and keyed anchors',()=>{
  const messages=[{id:'first',text:'hello'},{id:'second',text:'there'}];
  const html=renderToStaticMarkup(h(MessageScrollerProvider,null,h(MessageTranscript,{
    messages, getMessageId:m=>m.id,renderMessage:m=>m.text,isAnchor:m=>m.id==='first',
    label:'A conversation',busy:true,jumpToLatestLabel:'Return to latest',
  })));
  assert.match(html,/role="region" aria-label="A conversation" tabindex="0"/);
  assert.match(html,/role="log" aria-relevant="additions"/);
  assert.match(html,/aria-busy="true"/);
  assert.match(html,/data-message-id="first" data-scroll-anchor="true"/);
  assert.match(html,/data-message-id="second" data-scroll-anchor="false"/);
  assert.match(html,/inert=""[^>]*tabindex="-1"/);
  assert.match(html,/Return to latest/);
  assert.equal(typeof useMessageScroller,'function');
  assert.equal(componentDocumentation['shadcn/message-scroller'].importPath,'@tverderesi/tessellate/message-scroller');
});
test('compound adapters retain labelled viewport, native log and explicit jump direction',()=>{
  const html=renderToStaticMarkup(h(MessageScrollerProvider,null,h(MessageScroller,null,
    h(MessageScrollerViewport,{'aria-label':'Thread'},h(MessageScrollerContent,null,
      h(MessageScrollerItem,{messageId:'a'},'Text'))),
    h(MessageScrollerButton,{direction:'start'})
  )));
  assert.match(html,/aria-label="Thread"/);
  assert.match(html,/data-direction="start"/);
  assert.match(html,/Scroll to start/);
});
