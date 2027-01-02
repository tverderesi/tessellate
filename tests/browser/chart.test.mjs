import assert from 'node:assert/strict';
import { test } from 'node:test';
import { builtStories, checkAccessibility, rerunStory } from './built-stories.mjs';
import { chartData } from '../../docs/chart-example.mjs';

const variants = ['default', 'mobile-with-legend'];
const recipes = [['shadcn', 'light', 'default'], ['daisyui', 'light', 'default'], ['daisyui', 'dark', 'default'], ['custom', 'light', 'default']];
const withStory = builtStories('components-chart', variants);
const surface = '[data-storybook-preview-surface]';

async function checkChartAccessibility(frame) {
  await checkAccessibility(frame, surface, async incomplete => {
    // axe cannot resolve SVG tick-background contrast. Check the actual
    // computed SVG fill against the nearest opaque painted ancestor.
    for (const issue of incomplete) {
      assert.equal(issue.id, 'color-contrast');
      for (const node of issue.nodes) {
        const tick = frame.locator(node.target.join(' '));
        const contrast = await tick.evaluate(element => {
          const isTick = !!element.closest('.ds-chart .recharts-cartesian-axis-tick-value');
          const isLegend = !!element.closest('.ds-chart-legend') && !!element.textContent.trim();
          if (!isTick && !isLegend) return { reason: 'outside tick/legend', html: element.outerHTML };
          const canvas = document.createElement('canvas');
          canvas.width = canvas.height = 1;
          const ctx = canvas.getContext('2d');
          const rgba = color => {
            ctx.clearRect(0, 0, 1, 1);
            ctx.fillStyle = color;
            ctx.fillRect(0, 0, 1, 1);
            return Array.from(ctx.getImageData(0, 0, 1, 1).data);
          };
          const luminance = ([r, g, b]) => [r, g, b].map(x => {
            x /= 255;
            return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4;
          }).reduce((sum, x, i) => sum + x * [.2126, .7152, .0722][i], 0);
          const foreground = rgba(isTick ? getComputedStyle(element).fill : getComputedStyle(element).color);
          let background;
          for (let parent = element; parent; parent = parent.parentElement) {
            const rgbaValue = rgba(getComputedStyle(parent).backgroundColor);
            if (rgbaValue[3] === 255) { background = rgbaValue; break; }
            if (rgbaValue[3] !== 0) return { reason: 'translucent', rgbaValue, color: getComputedStyle(parent).backgroundColor };
          }
          if (!background || foreground[3] !== 255) return { reason: 'no opaque color', background, foreground, fill: getComputedStyle(element).fill };
          const a = luminance(foreground), b = luminance(background);
          return (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
        });
        assert.ok(contrast >= 4.5, JSON.stringify({ node, contrast }));
      }
    }
  });
}

async function verifySeries(frame, name) {
  const chart = frame.locator('[data-slot="chart"]');
  await chart.locator('.recharts-bar-rectangle').first().waitFor();
  await frame.waitForFunction(n => document.querySelectorAll('.recharts-bar-rectangle').length === n, chartData.length);
  assert.equal(await frame.getByRole('button', { name: new RegExp(name) }).getAttribute('aria-pressed'), 'true');
  const bar = chart.locator('.recharts-bar-rectangle path').first();
  await bar.waitFor();
  const values = await bar.evaluate(el => ({ fill: getComputedStyle(el).fill, width: el.getBoundingClientRect().width }));
  assert.ok(values.fill && values.fill !== 'none');
  assert.ok(values.width > 0);
  return values.fill;
}

for (const recipe of recipes) {
  for (const variant of variants) {
    test([...recipe, 'chart', variant].join(' / '), { timeout: 60_000 }, () =>
      withStory(variant, recipe, async (frame) => {
        const initial = variant === 'default' ? 'Desktop' : 'Mobile';
        const other = initial === 'Desktop' ? 'Mobile' : 'Desktop';
        await verifySeries(frame, initial);
        const button = frame.getByRole('button', { name: new RegExp(other) });
        await button.focus();
        await button.press('Enter');
        await frame.waitForFunction(label => Array.from(document.querySelectorAll('button[aria-pressed="true"]')).some(b => b.textContent.includes(label)), other);
        await verifySeries(frame, other);
        const summary = frame.locator('summary').filter({ hasText: 'View visitor data' });
        await summary.focus();
        await summary.press('Enter');
        const table = frame.getByRole('table', { name: 'Daily visitors in April 2024' });
        await table.waitFor();
        assert.equal(await table.getByRole('row').count(), chartData.length + 1);
        assert.equal(await table.getByRole('cell', { name: String(chartData[0].desktop), exact: true }).count() >= 1, true);
        await checkChartAccessibility(frame);
        const chart = frame.locator('.recharts-surface').first();
        await chart.focus();
        assert.ok(await chart.evaluate(el => el === document.activeElement));
        await chart.press('ArrowRight');
        await frame.locator('.ds-chart-tooltip').waitFor();
        assert.ok((await frame.locator('.ds-chart-tooltip').textContent()).includes(other));
        await checkChartAccessibility(frame);
        if (variant === 'mobile-with-legend') await frame.locator('.ds-chart-legend').getByText(other, { exact: true }).waitFor();
      })
    );
  }
}

test('Chart reacts to actual manager Controls and reruns the story', { timeout: 60_000 }, () =>
  withStory('default', recipes[0], async (frame, page, id) => {
    await page.getByRole('tab', { name: /^Controls/ }).click();
    const controls = page.getByRole('tabpanel');
    await controls.locator('#control-title').fill('Revised visitor chart');
    await controls.locator('#control-title').blur();
    await frame.getByRole('heading', { name: 'Revised visitor chart' }).waitFor();
    await controls.getByText('mobile', { exact: true }).click();
    await verifySeries(frame, 'Mobile');
    await rerunStory(page, id);
  })
);

test('Chart responds to a narrow viewport without losing the data table', { timeout: 60_000 }, () =>
  withStory('default', recipes[0], async (frame, page) => {
    const chart = frame.locator('.recharts-surface').first();
    await chart.waitFor();
    const before = (await chart.boundingBox()).width;
    assert.ok(before > 300);
    await page.setViewportSize({width: 390, height: 844});
    await frame.waitForFunction(width => {
      const svg = document.querySelector('.recharts-surface');
      return svg && svg.getBoundingClientRect().width < width;
    }, before);
    const plot = frame.locator('.ds-chart');
    assert.ok(await plot.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
    assert.equal(await frame.locator('.recharts-bar-rectangle').count(), chartData.length);
    await frame.getByText('View visitor data', {exact: true}).click();
    await frame.getByRole('table', {name: 'Daily visitors in April 2024'}).waitFor();
    await checkChartAccessibility(frame);
  }, { standaloneReady: '[data-storybook-preview-surface]' })
);
