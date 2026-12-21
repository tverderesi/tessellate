import assert from 'node:assert/strict';
import { test } from 'node:test';
import { builtStories, checkAccessibility } from './built-stories.mjs';

const variants = ['default','read-only','empty'];
const recipes = [['shadcn','light','default'],['daisyui','light','default'],['daisyui','dark','default'],['custom','light','default']];
const withStory = builtStories('components-diagram-canvas', variants);
for (const recipe of recipes) {
  for (const variant of variants) {
    test([...recipe, 'diagram canvas', variant].join(' / '), { timeout: 60000 }, () =>
      withStory(variant, recipe, async (frame, page) => {
        const region = frame.getByRole('region', { name: 'Review workflow' });
        await region.waitFor();
        await checkAccessibility(frame, '[data-storybook-preview-surface]', async (incomplete) => {
          // axe cannot infer the backing color of text in the transformed React Flow layer.
          // Accept no violations, and resolve only these specific manual-review findings.
          for (const { id, nodes } of incomplete) {
            assert.equal(id, 'color-contrast');
            for (const { target, failureSummary } of nodes) {
              assert.equal(target.length, 1);
              assert.match(target[0], / > \.ds-diagram-(title|description)$/);
              assert.match(failureSummary, /overlapped by another element/);
            }
          }
          const pairs = await region.locator('.ds-diagram-title, .ds-diagram-description').evaluateAll((labels) => {
            const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
            const luminance = (css) => {
              ctx.clearRect(0, 0, 1, 1);
              ctx.fillStyle = css;
              ctx.fillRect(0, 0, 1, 1);
              const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
              const linear = (n) => n / 255 <= .04045 ? n / 255 / 12.92 : ((n / 255 + .055) / 1.055) ** 2.4;
              return { y: .2126 * linear(r) + .7152 * linear(g) + .0722 * linear(b), opaque: a === 255 };
            };
            return labels.map(el => {
              const fg = luminance(getComputedStyle(el).color);
              const bg = luminance(getComputedStyle(el.parentElement).backgroundColor);
              const { x, y, width, height } = el.getBoundingClientRect();
              // Inspect paint order without permanently making read-only nodes hit-testable.
              const previousPointerEvents = el.style.pointerEvents;
              el.style.pointerEvents = 'auto';
              const hit = document.elementFromPoint(x + width / 2, y + height / 2);
              el.style.pointerEvents = previousPointerEvents;
              return { visible: el.checkVisibility() && (hit === el || el.contains(hit)), opaque: fg.opaque && bg.opaque,
                ratio: (Math.max(fg.y, bg.y) + .05) / (Math.min(fg.y, bg.y) + .05) };
            });
          });
          assert.equal(pairs.length, variant === 'empty' ? 0 : 4);
          for (const { visible, opaque, ratio } of pairs) {
            assert.ok(visible && opaque && ratio >= 4.5, 'Diagram node requires visible opaque text at WCAG AA contrast');
          }
        });
        if (variant === 'empty') {
          assert.equal(await region.getByRole('status').textContent(), 'No nodes yet.');
          return;
        }
        const draft = region.locator('.react-flow__node').filter({ hasText: 'Draft' });
        await draft.waitFor();
        assert.equal(await region.locator('.react-flow__edge').count(), 1);
        const initialPosition = await draft.getAttribute('style');
        const p = await draft.boundingBox();
        assert.ok(p);
        await page.mouse.move(p.x + p.width / 2, p.y + p.height / 2);
        await page.mouse.down();
        await page.mouse.move(p.x + p.width / 2 + 37, p.y + p.height / 2 + 29, { steps: 8 });
        await page.mouse.up();
        if (variant === 'read-only') {
          assert.equal(await draft.getAttribute('style'), initialPosition);
          return;
        }
        assert.ok((await draft.boundingBox()).x - p.x > 25);
        const q = await draft.getAttribute('style');
        await draft.focus();
        await page.keyboard.press('Enter');
        await page.keyboard.press('ArrowRight');
        assert.notEqual(await draft.getAttribute('style'), q);
        if (recipe[0] === 'shadcn') {
          const source = await region.locator('[data-id="review"] .react-flow__handle.source').boundingBox();
          const target = await region.locator('[data-id="draft"] .react-flow__handle.target').boundingBox();
          assert.ok(source && target);
          await page.mouse.move(source.x + source.width / 2, source.y + source.height / 2);
          await page.mouse.down();
          await page.mouse.move(target.x + target.width / 2, target.y + target.height / 2, { steps: 16 });
          await page.mouse.up();
          await frame.waitForFunction(() => document.querySelectorAll('.react-flow__edge').length === 2);
        }
        const viewport = region.locator('.react-flow__viewport');
        const t = await viewport.getAttribute('style');
        await region.getByRole('button', { name: 'Zoom in' }).press('Enter');
        await frame.waitForFunction((initial) => document.querySelector('.react-flow__viewport')?.getAttribute('style') !== initial, t);
        assert.notEqual(await viewport.getAttribute('style'), t);
      }),
    );
  }
}
test('Diagram Canvas manager Controls update the accessible canvas name', { timeout: 60000 }, () =>
  withStory('default', recipes[0], async (frame, page) => {
    await page.getByRole('tab', { name: /^Controls/ }).click();
    const editor = page.getByRole('tabpanel').locator('#control-label');
    await editor.fill('Release workflow');
    await editor.blur();
    await frame.getByRole('region', { name:'Release workflow' }).waitFor();
  }));
