import assert from 'node:assert/strict';
import {test} from 'node:test';
import {builtStories,checkAccessibility,rerunStory} from './built-stories.mjs';
const variants=['default','streaming','saved-thread','start'];
const recipes=[['shadcn','light','default'],['daisyui','light','default'],['daisyui','dark','default'],['custom','light','default']];
const withStory=builtStories('components-message-scroller',variants);
const regionSelector='[data-slot="message-scroller-viewport"]';

async function isVisible(frame,id) {
  await frame.waitForFunction(id=>{
    const r=document.querySelector('[data-slot="message-scroller-viewport"]');
    const m=document.querySelector('[data-message-id="'+id+'"]');
    if(!r||!m)return false;
    const a=r.getBoundingClientRect(),b=m.getBoundingClientRect();
    return b.bottom>a.top+1&&b.top<a.bottom-1;
  },id);
}
async function atEnd(frame){
  await frame.waitForFunction(()=>{
    const v=document.querySelector('[data-slot="message-scroller-viewport"]');
    const state=document.querySelector('[data-scroll-end]');
    return v&&state?.dataset.scrollEnd==='false'&&v.scrollTop>0;
  });
}
async function settled(frame,page){
  await page.mouse.move(0,0);
  await frame.evaluate(()=>Promise.all(document.getAnimations().map(a=>a.finished.catch(()=>{}))));
}
for(const recipe of recipes)for(const variant of variants){
  test([...recipe,'message-scroller',variant].join(' / '),{timeout:60000},()=>withStory(variant,recipe,async(frame,page)=>{
    const region=frame.getByRole('region',{name:'Conversation'});
    await region.waitFor();
    const log=region.getByRole('log');
    assert.equal(await log.getAttribute('aria-busy'),String(variant==='streaming'));
    await atEnd(frame);
    await isVisible(frame,'14');
    const jump=frame.locator('[data-slot="message-scroller-button"]');
    assert.equal(await jump.getAttribute('inert'),'');
    await frame.getByRole('button',{name:'Jump to message 6'}).click();
    await isVisible(frame,'6');
    await frame.waitForFunction(()=>document.querySelector('[data-slot="message-scroller-button"]').dataset.active==='true');
    await frame.getByRole('button',{name:'Jump to latest reply'}).click();
    await atEnd(frame);
    await isVisible(frame,'14');
    await settled(frame,page);
    await checkAccessibility(frame,'[data-storybook-preview-surface]');
  }));
}

test('Prepending history preserves the visible message and offset',{timeout:60000},()=>withStory('default',recipes[0],async(frame)=>{
  await frame.getByRole('button',{name:'Jump to message 6'}).click();
  await isVisible(frame,'6');
  const row=frame.locator('[data-message-id="6"]');
  const offset=()=>row.evaluate(e=>e.getBoundingClientRect().top-document.querySelector('[data-slot="message-scroller-viewport"]').getBoundingClientRect().top);
  const before=await offset();
  await frame.getByRole('button',{name:'Load earlier'}).click();
  await frame.locator('[data-message-id="history-1-a"]').waitFor({state:'attached'});
  await frame.waitForFunction(top=>{
    const m=document.querySelector('[data-message-id="6"]'),v=document.querySelector('[data-slot="message-scroller-viewport"]');
    return m&&v&&Math.abs(m.getBoundingClientRect().top-v.getBoundingClientRect().top-top)<6;
  },before);
  assert.equal(await frame.locator('[data-message-id]').count(),16);
}));

test('Streaming follows live growth, respects reader scroll intent, and resumes via jump',{timeout:60000},()=>withStory('streaming',recipes[0],async(frame,page)=>{
  const viewport=frame.getByRole('region',{name:'Conversation'});
  await atEnd(frame);
  const old=await viewport.evaluate(e=>e.scrollTop);
  await frame.getByRole('button',{name:'Grow reply'}).click();
  await frame.waitForFunction(n=>document.querySelector('[data-slot="message-scroller-viewport"]').scrollTop>n,old);
  await atEnd(frame);
  await viewport.focus();
  await viewport.evaluate(e=>{e.dataset.scrolled='false';e.addEventListener('scrollend',()=>{e.dataset.scrolled='true'},{once:true});});
  await viewport.press('Home');
  await frame.waitForFunction(()=>{const v=document.querySelector('[data-slot="message-scroller-viewport"]');return v.dataset.scrolled==='true'&&v.scrollTop<3&&document.querySelector('[data-scroll-end]').dataset.scrollEnd==='true';});
  const reading=await viewport.evaluate(e=>e.scrollTop);
  const last=frame.locator('[data-message-id="14"]');
  const oldText=await last.innerText();
  await frame.getByRole('button',{name:'Grow reply'}).click();
  await frame.waitForFunction(old=>document.querySelector('[data-message-id="14"]').innerText.length>old,oldText.length);
  await frame.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const afterGrowth=await viewport.evaluate(e=>e.scrollTop);
  assert.ok(Math.abs(afterGrowth-reading)<5,'stream must not yank reader: '+reading+' -> '+afterGrowth);
  await isVisible(frame,'1');
  await frame.getByRole('button',{name:'Jump to latest reply'}).click();
  await atEnd(frame);
  const resumed=await viewport.evaluate(e=>e.scrollTop);
  await frame.getByRole('button',{name:'Grow reply'}).click();
  await frame.waitForFunction(n=>document.querySelector('[data-slot="message-scroller-viewport"]').scrollTop>n,resumed);
  await atEnd(frame);
  await settled(frame,page);
  await checkAccessibility(frame,'[data-storybook-preview-surface]');
}));

test('Real Storybook Controls resize viewport and toggle busy and opening position',{timeout:60000},()=>withStory('default',recipes[0],async(frame,page,id)=>{
  await page.getByRole('tab',{name:/^Controls/}).click();
  const panel=page.getByRole('tabpanel');
  await panel.locator('#control-height').fill('200');
  await panel.locator('#control-height').blur();
  await frame.waitForFunction(()=>document.querySelector('[data-slot="message-scroller-viewport"]').clientHeight<=202);
  await panel.locator('#control-openingPosition').selectOption('start');
  await frame.waitForFunction(()=>document.querySelector('[data-slot="message-scroller-viewport"]').scrollTop<10);
  await panel.locator('#control-busy').focus();
  await panel.locator('#control-busy').press('Space');
  await frame.waitForFunction(()=>document.querySelector('[role="log"]').getAttribute('aria-busy')==='true');
  await rerunStory(page,id);
  await atEnd(frame);
}));
