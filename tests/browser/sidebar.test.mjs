import assert from 'node:assert/strict';
import {test} from 'node:test';
import {builtStories,checkAccessibility} from './built-stories.mjs';
const variants=['default','offcanvas','floating','inset','static','responsive'];
const recipes=[['shadcn','light','default'],['daisyui','light','default'],['daisyui','dark','default'],['custom','light','default']];
const withStory=builtStories('components-sidebar',variants);
const surface='[data-storybook-preview-surface]';
const trigger=frame=>frame.locator('[data-slot="sidebar-trigger"]');
const desktop=frame=>frame.locator('.ds-sidebar-desktop');
async function settle(frame,page){await page.mouse.move(0,0);await frame.evaluate(()=>Promise.all(document.getAnimations().map(a=>a.finished.catch(()=>{}))));}
for(const recipe of recipes)for(const variant of ['default','offcanvas','floating','inset','static']){
 test([...recipe,'sidebar',variant].join(' / '),{timeout:60000},()=>withStory(variant,recipe,async(frame,page)=>{
  await frame.getByRole('link',{name:'Home',exact:true}).waitFor();
  assert.equal(await frame.getByRole('link',{name:'Home',exact:true}).getAttribute('aria-current'),'page');
  if(variant!=='static'){
   await trigger(frame).click();await frame.waitForFunction(()=>document.querySelector('[data-slot=sidebar-trigger]').getAttribute('aria-expanded')==='false');
   if(variant==='offcanvas'){
    assert.equal(await frame.locator('[inert][data-slot="sidebar-container"]').count(),1);
    assert.equal(await frame.getByRole('link',{name:'Home',exact:true}).count(),0);
   }else{
    await frame.getByRole('link',{name:'Home',exact:true}).waitFor();
    assert.equal(await desktop(frame).getAttribute('data-collapsible'),'icon');
    await frame.getByRole('link',{name:'Home',exact:true}).focus();
    await page.keyboard.press('Tab');await page.keyboard.press('Shift+Tab');
    assert.ok(await frame.getByRole('link',{name:'Home',exact:true}).evaluate(e=>getComputedStyle(e).outlineStyle==='solid'));
   }
   await trigger(frame).focus();await trigger(frame).press('Control+b');
   await frame.waitForFunction(()=>document.querySelector('[data-slot=sidebar-trigger]').getAttribute('aria-expanded')==='true');
   const input=frame.getByRole('textbox',{name:'Search navigation'});
   await input.focus();await input.press('Control+b');
   assert.equal(await trigger(frame).getAttribute('aria-expanded'),'true');
  }else assert.equal(await trigger(frame).count(),0);
  await frame.getByRole('link',{name:'Inbox',exact:true}).click();
  await frame.getByRole('heading',{name:'Inbox'}).waitFor();
  assert.equal(await frame.getByRole('link',{name:'Inbox',exact:true}).getAttribute('aria-current'),'page');
  await settle(frame,page);await checkAccessibility(frame,surface);
 }));
}
for(const recipe of recipes)test([...recipe,'sidebar','mobile drawer'].join(' / '),{timeout:60000},()=>withStory('responsive',recipe,async(frame,page)=>{
 await page.setViewportSize({width:390,height:844});
 await frame.waitForFunction(()=>!document.querySelector('.ds-sidebar-desktop'));
 await trigger(frame).click();
 const dialog=frame.getByRole('dialog',{name:'Sidebar'});
 await dialog.waitFor();assert.equal(await trigger(frame).getAttribute('aria-expanded'),'true');
 await dialog.getByRole('link',{name:'Home',exact:true}).focus();
 await page.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});
 await frame.waitForFunction(()=>document.activeElement?.matches('[data-slot=sidebar-trigger]'));
 await trigger(frame).click();await dialog.waitFor();
 await dialog.getByRole('link',{name:'Inbox',exact:true}).click();
 await dialog.waitFor({state:'hidden'});await frame.getByRole('heading',{name:'Inbox'}).waitFor();
 await trigger(frame).click();await dialog.waitFor();await settle(frame,page);
 assert.equal(await frame.locator('.ds-sidebar-wrapper').getAttribute('inert'),'');
 // Radix's invisible focus guards intentionally redirect keyboard focus; axe cannot
 // prove this statically. Reject all other incomplete rules and exercise the trap.
 await checkAccessibility(frame,'body',async incomplete=>{
  for(const issue of incomplete){
   assert.equal(issue.id,'aria-hidden-focus');
   for(const node of issue.nodes) assert.ok(await frame.locator(node.target.join(' ')).evaluate(el=>el.hasAttribute('data-radix-focus-guard') && el.getAttribute('aria-hidden')==='true'),JSON.stringify(node));
  }
 });
 const close=dialog.getByRole('button',{name:'Close',exact:true});
 assert.ok(await close.evaluate(el=>el.getBoundingClientRect().width>=44&&el.getBoundingClientRect().height>=44));
 await close.focus();
 for(let step=0;step<16;step++){
  await page.keyboard.press('Tab');
  assert.ok(await dialog.evaluate(el=>el.contains(document.activeElement)),'Tab cannot leave the drawer');
 }
 for(let step=0;step<16;step++){
  await page.keyboard.press('Shift+Tab');
  assert.ok(await dialog.evaluate(el=>el.contains(document.activeElement)),'Shift+Tab cannot leave the drawer');
 }
 await page.setViewportSize({width:1200,height:900});await dialog.waitFor({state:'hidden'});
 await desktop(frame).waitFor();assert.equal(await trigger(frame).getAttribute('aria-expanded'),'true');
},{standaloneReady:'[data-slot="sidebar-trigger"]'}));
test('manager Controls update side, variant and collapsible mode',{timeout:60000},()=>withStory('default',recipes[0],async(frame,page)=>{
 await page.getByRole('tab',{name:/^Controls/}).click();
 const panel=page.getByRole('tabpanel');
 await panel.locator('#control-side').selectOption('right');
 await frame.waitForFunction(()=>document.querySelector('.ds-sidebar-desktop').dataset.side==='right');
 await panel.locator('#control-variant').selectOption('floating');
 await frame.waitForFunction(()=>document.querySelector('.ds-sidebar-desktop').dataset.variant==='floating');
 await panel.locator('#control-collapsible').selectOption('offcanvas');
 await trigger(frame).click();
 await frame.waitForFunction(()=>document.querySelector('.ds-sidebar-desktop').dataset.collapsible==='offcanvas');
}));
