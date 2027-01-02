import assert from 'node:assert/strict';
import { test } from 'node:test';
import { builtStories, checkAccessibility, rerunStory } from './built-stories.mjs';
const variants=['default','virtualized','variable-height','render-all','empty'];
const recipes=[['shadcn','light','default'],['daisyui','light','default'],['daisyui','dark','default'],['custom','light','default']];
const withStory=builtStories('components-table',variants);
const surface='[data-storybook-preview-surface]';
const scroll='.ds-virtual-table-container';
async function visible(frame,id){
  await frame.waitForFunction(number=>{
    const row=document.querySelector('tr[data-index="'+(number-1)+'"]');
    const container=document.querySelector('.ds-virtual-table-container');
    const header=document.querySelector('.ds-virtual-table thead');
    if(!row||!container||!header)return false;
    const r=row.getBoundingClientRect(),c=container.getBoundingClientRect(),h=header.getBoundingClientRect();
    return r.bottom>Math.max(c.top,h.bottom)+1 && r.top<c.bottom-1;
  },id);
}
async function settled(frame,page) {
  await page.mouse.move(0,0);
  await frame.evaluate(()=>Promise.all(document.getAnimations().map(a=>a.finished.catch(()=>{}))));
}
for(const recipe of recipes)for(const variant of variants){
  test([...recipe,'table',variant].join(' / '),{timeout:60000},()=>withStory(variant,recipe,async(frame,page)=>{
    if(variant==='default'){
      await frame.getByRole('table',{name:'Documents'}).waitFor();
      await frame.getByRole('cell',{name:'Plan'}).waitFor();
    }else{
      const table=frame.getByRole('table',{name:'Documents'});
      await table.waitFor();
      const region=frame.getByRole('region',{name:'Documents scrolling region'});
      await region.waitFor();
      if(variant==='empty'){
        await table.getByRole('status').waitFor();
        assert.equal(await frame.locator('tr[data-index]').count(),0);
      }else{
        const count=variant==='virtualized'?10000:variant==='variable-height'?5000:30;
        const width=await table.getByRole('columnheader',{name:'Title'}).evaluate(e=>e.getBoundingClientRect().width);
        await visible(frame,1);
        assert.equal(await table.getAttribute('aria-rowcount'),String(count+1));
        const dataRows=frame.locator('tr[data-index]');
        if(variant==='render-all') assert.equal(await dataRows.count(),count);
        else assert.ok(await dataRows.count()<50);
        await frame.getByRole('button',{name:'Jump to last'}).click();
        await visible(frame,count);
        assert.equal(await frame.locator('tr[data-index="'+(count-1)+'"]').getAttribute('aria-rowindex'),String(count+1));
        if(variant!=='render-all') assert.ok(await dataRows.count()<50);
        assert.ok(Math.abs(await table.getByRole('columnheader',{name:'Title'}).evaluate(e=>e.getBoundingClientRect().width)-width)<1);
        assert.ok(await region.evaluate(e=>{
          const h=e.querySelector('thead').getBoundingClientRect(),v=e.getBoundingClientRect();
          return Math.abs(h.top-v.top-e.clientTop)<2;
        }), 'header remains sticky');
        if(variant==='variable-height'){
          const heights=await dataRows.evaluateAll(es=>new Set(es.map(e=>Math.round(e.getBoundingClientRect().height))).size);
          assert.ok(heights>1);
        }
        await frame.getByRole('button',{name:'Jump to first'}).click();
        await visible(frame,1);
      }
    }
    await settled(frame,page);
    await checkAccessibility(frame,surface);
  }));
}
test('VirtualizedTable preserves focused native row across a distant scroll, then unpins it',{timeout:60000},()=>withStory('virtualized',recipes[0],async(frame,page)=>{
  await visible(frame,1);
  const viewport=frame.getByRole('region',{name:'Documents scrolling region'});
  const button=frame.getByRole('button',{name:'Open Document 1',exact:true});
  await button.focus();
  await viewport.evaluate(e=>e.scrollTop=e.scrollHeight/2);
  await frame.waitForFunction(()=>Array.from(document.querySelectorAll('tr[data-index]')).some(e=>Number(e.dataset.index)>1000));
  assert.ok(await button.evaluate(e=>e===document.activeElement));
  assert.ok(await frame.locator('tr[data-index]').count()<50);
  await viewport.focus();
  await button.waitFor({state:'detached'});
  const offset=await viewport.evaluate(e=>e.scrollTop);
  await viewport.evaluate(element=>{
    element.dataset.pageScrollEnded='false';
    element.addEventListener('scrollend',()=>{element.dataset.pageScrollEnded='true';},{once:true});
  });
  await viewport.press('PageDown');
  await frame.waitForFunction(n=>document.querySelector('.ds-virtual-table-container').scrollTop>n,offset);
  await frame.waitForFunction(()=>document.querySelector('.ds-virtual-table-container').dataset.pageScrollEnded==='true');
  // PageDown need not align a row boundary. The sticky header can legally
  // cover the clipped top row; return to the aligned start for the strict axe pass.
  await frame.getByRole('button',{name:'Jump to first'}).click();
  await visible(frame,1);
  await settled(frame,page);
  await checkAccessibility(frame,surface);
}));
test('VirtualizedTable real Controls shrink rows and viewport without stale indices',{timeout:60000},()=>withStory('virtualized',recipes[0],async(frame,page,id)=>{
  await frame.getByRole('button',{name:'Jump to last'}).click();
  await visible(frame,10000);
  await page.getByRole('tab',{name:/^Controls/}).click();
  const panel=page.getByRole('tabpanel');
  await panel.locator('#control-count').fill('25');
  await panel.locator('#control-count').blur();
  await frame.waitForFunction(()=>document.querySelector('table[aria-rowcount="26"]')!==null);
  await panel.locator('#control-viewportHeight').fill('160');
  await panel.locator('#control-viewportHeight').blur();
  await frame.waitForFunction(()=>document.querySelector('.ds-virtual-table-container').clientHeight<=162);
  await frame.getByRole('button',{name:'Jump to last'}).click();
  await visible(frame,25);
  assert.ok(await frame.locator(scroll).evaluate(e=>e.scrollTop<=e.scrollHeight-e.clientHeight+1));
  await frame.getByRole('button',{name:'Jump to first'}).click();
  await rerunStory(page,id);
  await settled(frame,page);
  await checkAccessibility(frame,surface);
}));
test('VirtualizedTable preserves native horizontal scroll in a narrow viewport',{timeout:60000},()=>withStory('virtualized',recipes[0],async(frame,page)=>{
  await page.setViewportSize({width:390,height:844});
  await visible(frame,1);
  const region=frame.getByRole('region',{name:'Documents scrolling region'});
  assert.ok(await region.evaluate(e=>e.scrollWidth>e.clientWidth));
  await region.evaluate(e=>e.scrollLeft=e.scrollWidth);
  assert.ok(await region.evaluate(e=>e.scrollLeft>0));
  await frame.getByRole('button',{name:'Jump to last'}).click();
  await visible(frame,10000);
  assert.ok(await frame.locator('tr[data-index]').count()<50);
},{standaloneReady:scroll}));
