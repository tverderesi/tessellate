import assert from 'node:assert/strict';
import {test} from 'node:test';
import {builtStories,checkAccessibility} from './built-stories.mjs';
const variants=['default','error','pending','controlled','empty','responsive'];
const recipes=[['shadcn','light','default'],['daisyui','light','default'],['daisyui','dark','default'],['custom','light','default']];
const withStory=builtStories('components-trace',variants);
const surface='[data-storybook-preview-surface]';
for(const recipe of recipes)for(const variant of variants.slice(0,5)){
 test([...recipe,'trace',variant].join(' / '),{timeout:60000},()=>withStory(variant,recipe,async(frame,page)=>{
  if(variant==='empty'){
   assert.equal(await frame.getByRole('status').innerText(),'No recorded activity.');
   assert.equal(await frame.getByRole('list',{name:'Build activity'}).count(),0);
  }else{
   const list=frame.getByRole('list',{name:'Build activity'});await list.waitFor();
   assert.equal(await list.getByRole('listitem').count(),3);
   const row=list.locator('[data-trace-entry="test"]');
   assert.match(await row.innerText(),variant==='error'?/Error/:variant==='pending'?/Pending/:/Running/);
   const trigger=list.getByRole('button',{name:/Run component checks/});
   await trigger.focus();await page.keyboard.press('Tab');await page.keyboard.press('Shift+Tab');
   assert.ok(await trigger.evaluate(e=>document.activeElement===e&&getComputedStyle(e).outlineStyle==='solid'));
   await trigger.press('Enter');await frame.getByText(/Keyboard, layout/).waitFor();
   assert.equal(await trigger.getAttribute('aria-expanded'),'true');
   await frame.getByRole('button',{name:'Mark checks complete'}).click();
   assert.match(await row.innerText(),/Complete/);
   assert.equal(await trigger.getAttribute('aria-expanded'),'true');
   await trigger.press('Space');await frame.getByText(/Keyboard, layout/).waitFor({state:'hidden'});
   assert.equal(await trigger.getAttribute('aria-expanded'),'false');
   const compound=frame.getByRole('button',{name:/Inspect artifact/});
   await compound.press('Enter');await frame.getByRole('link',{name:'Artifact details'}).waitFor();
   if(variant==='controlled')assert.equal(await compound.getAttribute('aria-expanded'),'true');
   await compound.press('Enter');await frame.getByRole('link',{name:'Artifact details'}).waitFor({state:'hidden'});
   assert.equal(await compound.getAttribute('aria-expanded'),'false');
   assert.equal(await frame.locator('.ds-trace-spinner').count(),0);
  }
  await page.mouse.move(0,0);
  await checkAccessibility(frame,surface);
 }));
}
for(const recipe of recipes)test([...recipe,'trace','responsive'].join(' / '),{timeout:60000},()=>withStory('responsive',recipe,async(frame,page)=>{
 await page.setViewportSize({width:390,height:844});
 const trigger=frame.getByRole('button',{name:/Run component checks/});
 assert.ok(await trigger.evaluate(e=>e.getBoundingClientRect().height>=44&&e.scrollWidth<=e.clientWidth+1));
 assert.equal(await frame.locator('.ds-trace-spinner').evaluate(e=>getComputedStyle(e).animationName),'none','reduced motion disables spinner');
 await trigger.click();await frame.getByText(/Keyboard, layout/).waitFor();
 assert.ok(await frame.locator('[data-slot=trace-collapsible-content-inner]').evaluateAll(els=>els.every(e=>e.scrollWidth<=e.clientWidth+1)));
 await checkAccessibility(frame,surface);
},{standaloneReady:'[data-slot="trace"][role="list"]'}));
test('manager Controls update empty, controlled and status without rewriting evidence',{timeout:60000},()=>withStory('default',recipes[0],async(frame,page)=>{
 await page.getByRole('tab',{name:/^Controls/}).click();const panel=page.getByRole('tabpanel');
 await panel.locator('#control-status').selectOption('error');
 await frame.waitForFunction(()=>document.querySelector('[data-trace-entry="test"] [data-slot=trace-line]').dataset.status==='error');
 await panel.locator('#control-controlled').focus();await panel.locator('#control-controlled').press('Space');
 await frame.getByRole('button',{name:/Inspect artifact/}).click();
 await frame.getByRole('link',{name:'Artifact details'}).waitFor();
 await panel.locator('#control-empty').focus();await panel.locator('#control-empty').press('Space');
 await frame.getByRole('status').filter({hasText:'No recorded activity.'}).waitFor();
}));
