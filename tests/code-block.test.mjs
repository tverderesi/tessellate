import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { CodeSnippet, CodeBlockContent, CodeBlockLine } from '@tverderesi/tessellate/code-block';
import { highlightCode } from '@tverderesi/tessellate/code-block/highlight';

test('Code Block renders supplied code as text with focus, direction and numbering', () => {
  const html = renderToStaticMarkup(h(CodeSnippet, {code: '<img src=x onerror=alert(1)>\n\nreturn 0;', title: 'example', startLine: 7}));
  assert.match(html, /data-numbered="true"/);
  assert.match(html, /dir="ltr" tabindex="0" role="region"/);
  assert.match(html, /counter-reset:line 6/);
  assert.match(html, /&lt;img src=x onerror=alert\(1\)&gt;/);
  assert.doesNotMatch(html, /<img /);
  assert.equal((html.match(/data-slot="code-block-line"/g) ?? []).length, 3);
  assert.match(html, /aria-label="Copy"/);
});

test('Code Block preserves a cheap plain text path and identifies diff states', () => {
  const plain = renderToStaticMarkup(h(CodeBlockContent, {wrap: true}, 'foo\nbar'));
  assert.match(plain, /data-wrap="true"/);
  assert.doesNotMatch(plain, /data-slot="code-block-line"/);
  const diff = renderToStaticMarkup(h(CodeBlockLine, {variant: 'removed'}, '<example>'));
  assert.match(diff, /data-variant="removed"/);
  assert.match(diff, /Removed line:/);
  assert.match(diff, /&lt;example&gt;/);
  const localized = renderToStaticMarkup(h(CodeBlockLine, {variant: "added", variantLabel: "Linha adicionada: "}, "a"));
  assert.match(localized, /Linha adicionada:/);
});

test('optional Shiki highlighting preserves code text, never injects HTML, and has a plain fallback', async () => {
  const code = 'const name = "<img>";';
  const lines = await highlightCode(code, 'ts');
  assert.equal(lines?.length, 1);
  const html = renderToStaticMarkup(h('code', null, lines[0]));
  assert.match(html, /ds-code-block-token/);
  assert.match(html, /&lt;img&gt;/);
  assert.doesNotMatch(html, /<img/);
  assert.equal(await highlightCode(code, 'constructor'), null);
  assert.equal(await highlightCode(code, 'unknown-language'), null);
});
