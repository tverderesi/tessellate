import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ChartStyle, ChartContainer } from '@tverderesi/tessellate/chart';

test('chart style scopes series tokens and rejects unsafe keys and values', () => {
  const output = renderToStaticMarkup(h(ChartStyle, {
    id: 'chart-one',
    config: {
      desktop: { color: 'var(--chart-1)' },
      mobile: { theme: { light: '#246', dark: 'oklch(75% 0.1 240)' } },
      'bad} body': { color: 'red' },
      bad: { color: 'red; background: url(https://example.invalid)' },
      url: { color: 'url(https://example.invalid)' },
    },
  }));
  assert.match(output, /\[data-chart="chart-one"\]/);
  assert.match(output, /--color-desktop: var\(--chart-1\)/);
  assert.match(output, /--color-mobile: #246/);
  assert.match(output, /--color-mobile: oklch\(75% 0.1 240\)/);
  assert.doesNotMatch(output, /background:|example.invalid|--color-bad|body/);
  assert.equal(renderToStaticMarkup(h(ChartStyle, { id: 'bad"]{}', config: { a: { color: 'red' } } })), '');
  assert.equal(typeof ChartContainer, 'function');
});
