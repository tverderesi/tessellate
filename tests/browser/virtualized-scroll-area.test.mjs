import assert from 'node:assert/strict';
import { test } from 'node:test';
import { builtStories, checkAccessibility, rerunStory } from './built-stories.mjs';

const variants = ['default','virtualized','variable-height','render-all','empty'];
const recipes = [['shadcn','light','default'],['daisyui','light','default'],['daisyui','dark','default'],['custom','light','default']];
const withStory = builtStories('components-scroll-area', variants);
const surface = '[data-storybook-preview-surface]';

async function expectVisible(frame, position) {
  const target = frame.locator('[aria-posinset="' + position + '"]');
  await target.waitFor();
  await frame.waitForFunction(index => {
    const element = document.querySelector('[aria-posinset="' + index + '"]');
    const viewport = document.querySelector('.ds-virtual-scroll-viewport');
    if (!element || !viewport) return false;
    const i = element.getBoundingClientRect(), v = viewport.getBoundingClientRect();
    return i.bottom > v.top && i.top < v.bottom;
  }, position);
}

for (const recipe of recipes) {
  for (const variant of variants) {
    test([...recipe,'scroll area',variant].join(' / '), {timeout:60_000}, () =>
      withStory(variant, recipe, async (frame, page) => {
        const region = frame.getByRole('region',{name:'Documents'});
        await region.waitFor();
        if (variant === 'virtualized' || variant === 'variable-height') {
          const count = variant === 'virtualized' ? 10000 : 5000;
          await expectVisible(frame, 1);
          assert.ok(await region.getByRole('listitem').count() < 50);
          await frame.getByRole('button',{name:'Jump to last'}).click();
          await expectVisible(frame,count);
          assert.equal(await frame.locator('[aria-posinset="'+count+'"]').getAttribute('aria-setsize'),String(count));
          assert.ok(await region.getByRole('listitem').count() < 50);
          if (variant === 'variable-height') {
            const sizes = await region.getByRole('listitem').evaluateAll(el => [...new Set(el.map(e=>e.getBoundingClientRect().height))]);
            assert.ok(sizes.length >= 2, 'actual variable heights are rendered');
          }
          await frame.getByRole('button',{name:'Jump to first'}).click();
          await expectVisible(frame,1);
        } else if (variant === 'render-all') {
          assert.equal(await region.getByRole('listitem').count(),30);
          await frame.getByRole('button',{name:'Jump to last'}).click();
          await expectVisible(frame,30);
          await frame.getByRole('button',{name:'Jump to first'}).click();
          await expectVisible(frame,1);
        } else if (variant === 'empty') {
          assert.equal(await region.getByRole('listitem').count(),0);
          await region.getByRole('status').waitFor();
        } else {
          await region.getByText('Document 12', {exact:true}).waitFor({state:'attached'});
          assert.ok(await region.evaluate(e => e.scrollHeight > e.clientHeight));
        }
        // Check the settled palette rather than the intermediate hover transition.
        await page.mouse.move(0, 0);
        await frame.evaluate(() => Promise.all(document.getAnimations().map(animation => animation.finished.catch(() => {}))));
        await checkAccessibility(frame,surface);
      })
    );
  }
}

test('Virtualized ScrollArea preserves focused row while scrolling, then releases it', {timeout:60000}, () =>
  withStory('virtualized', recipes[0], async (frame) => {
    await expectVisible(frame,1);
    const region = frame.getByRole('region',{name:'Documents'});
    const firstButton = region.getByRole('button',{name:'Open Document 1',exact:true});
    await firstButton.focus();
    await region.evaluate(el=>el.scrollTop=el.scrollHeight/2);
    await frame.waitForFunction(()=>Array.from(document.querySelectorAll('[aria-posinset]')).some(e=>Number(e.getAttribute('aria-posinset'))>1000));
    assert.ok(await firstButton.evaluate(e=>e===document.activeElement));
    assert.ok(await region.getByRole('listitem').count()<50);
    await region.focus();
    await firstButton.waitFor({state:'detached'});
    // The native viewport remains a real, independently keyboard-scrollable region.
    const before=await region.evaluate(e=>e.scrollTop);
    await region.press('PageDown');
    await frame.waitForFunction(offset=>document.querySelector('.ds-virtual-scroll-viewport').scrollTop>offset,before);
    await checkAccessibility(frame,surface);
  })
);

test('Virtualized ScrollArea real Controls shrink and resize a scrolled collection', {timeout:60000}, () =>
  withStory('virtualized', recipes[0], async (frame,page,id) => {
    await frame.getByRole('button',{name:'Jump to last'}).click();
    await expectVisible(frame,10000);
    await page.getByRole('tab',{name:/^Controls/}).click();
    const panel=page.getByRole('tabpanel');
    await panel.locator('#control-count').fill('25');
    await panel.locator('#control-count').blur();
    await frame.waitForFunction(()=>document.querySelector('[aria-setsize="25"]')!==null);
    const region=frame.getByRole('region',{name:'Documents'});
    assert.ok(await region.evaluate(e=>e.scrollTop<=e.scrollHeight-e.clientHeight+1));
    await panel.locator('#control-viewportHeight').fill('120');
    await panel.locator('#control-viewportHeight').blur();
    await frame.waitForFunction(()=>document.querySelector('.ds-virtual-scroll-viewport').clientHeight<=122);
    await frame.getByRole('button',{name:'Jump to last'}).click();
    await expectVisible(frame,25);
    await frame.getByRole('button',{name:'Jump to first'}).click();
    await rerunStory(page,id);
    await checkAccessibility(frame,surface);
  })
);
