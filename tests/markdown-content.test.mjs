import assert from 'node:assert/strict';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import test from 'node:test';
import { MarkdownContent } from '@tverderesi/tessellate/markdown-content';
const render = (markdown, props={}) => renderToStaticMarkup(h(MarkdownContent,{markdown,...props}));
test('renders semantic Markdown including GFM tables and code with scoped typography',()=>{
 const html=render('# Heading\n\n**Strong**\n\n- item\n\n| Key | Value |\n| --- | --- |\n| One | Two |\n\n```ts\nconst x=1\n```',{density:'compact',as:'div',className:'consumer'});
 for(const s of ['class="ds-typeset ds-markdown-content consumer"','data-density="compact"','<h1>Heading</h1>','<strong>Strong</strong>','<li>item</li>','<table>','<th>Key</th>','class="language-ts"','aria-label="Scrollable table"']) assert.ok(html.includes(s),s);
});
test('untrusted HTML, unsafe links and automatic images are excluded',()=>{
 const html=render('<script>alert(1)</script>\n\n<img src="https://example.com/tracker" onerror="evil()">\n\n[bad](javascript:alert%281%29)\n\n![remote](https://example.com/tracker.png)\n\n[good](https://example.com/reference)');
 assert.doesNotMatch(html,/<script|<img|javascript:|onerror=|https:\/\/example.com\/tracker/);assert.match(html,/<span>bad<\/span>/);assert.match(html,/remote<\/span>/);
 assert.match(html,/rel="noopener noreferrer" target="_blank"/);
});
test('line-break and images options are intentional and safe',()=>{
 assert.match(render('- [x] done\n- [ ] pending',{completedTaskLabel:'Complete',incompleteTaskLabel:'Open'}),/aria-label="Complete"/);
 assert.match(render('- [ ] pending',{incompleteTaskLabel:'Open'}),/aria-label="Open"/);
 assert.doesNotMatch(render('line one\nline two'),/<br/);
 assert.match(render('line one\nline two',{preserveLineBreaks:true}),/<br/);
 assert.match(render('![alt](https://example.com/a.png)',{allowImages:true}),/<img[^>]+referrerPolicy="no-referrer"/i);
 assert.doesNotMatch(render('![alt](javascript:evil)',{allowImages:true}),/<img/);
 assert.doesNotMatch(render('[link](https://example.com)',{externalLinksInNewTab:false}),/target="_blank"/);
});
