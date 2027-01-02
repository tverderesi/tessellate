import assert from 'node:assert/strict';
import {test} from 'node:test';
import {builtStories,checkAccessibility,rerunStory} from './built-stories.mjs';
const variants=['default','shortcuts','controlled','empty'];
const recipes=[['shadcn','light','default'],['daisyui','light','default'],['daisyui','dark','default'],['custom','light','default']];
const withStory=builtStories('components-questionnaire',[...variants,'responsive']);
const surface='[data-storybook-preview-surface]';
async function settle(frame,page){
  await page.mouse.move(0,0);
  await frame.evaluate(()=>Promise.all(document.getAnimations().map(a=>a.finished.catch(()=>{}))));
}
for(const recipe of recipes)for(const variant of variants){
  test([...recipe,'questionnaire',variant].join(' / '),{timeout:60000},()=>withStory(variant,recipe,async(frame,page)=>{
    if(variant==='empty'){
      assert.equal(await frame.getByRole('status').innerText(),'No questions to answer.');
      assert.equal(await frame.locator('[data-slot="questionnaire"]').count(),0);
    }else{
      const first=frame.getByRole('radio',{name:/Delegation/});
      await first.waitFor();
      const next=frame.getByRole('button',{name:'Next',exact:true});
      assert.equal(await frame.getByRole('button',{name:'Previous'}).count(),0);
      await next.click();
      await frame.getByRole('alert').waitFor();
      assert.ok(await first.evaluate(e=>e===document.activeElement&&getComputedStyle(e.closest('label')).outlineStyle==='solid'),'validation focuses invalid choice visibly');
      await next.focus();
      await next.press('Shift+Tab');
      assert.ok(await frame.evaluate(()=>document.activeElement.matches('input[type=radio]')&&getComputedStyle(document.activeElement.closest('label')).outlineStyle==='solid'),'keyboard radio focus is visible');
      await first.press('Space');
      assert.ok(await first.isChecked());
      await next.click();
      await frame.getByRole('checkbox',{name:'Progress'}).waitFor();
      assert.ok(await frame.getByRole('checkbox',{name:'Risks'}).isDisabled());
      await frame.getByRole('checkbox',{name:'Progress'}).check();
      await frame.getByRole('checkbox',{name:'Decisions'}).check();
      await frame.getByRole('button',{name:'Previous'}).click();
      assert.ok(await first.isChecked());
      await next.click();
      assert.ok(await frame.getByRole('checkbox',{name:'Progress'}).isChecked());
      assert.ok(await frame.getByRole('checkbox',{name:'Decisions'}).isChecked());
      await next.click();
      const input=frame.getByRole('textbox',{name:'Prototype name'});
      await input.waitFor();
      await frame.getByRole('button',{name:'Submit'}).click();
      await frame.getByRole('alert').waitFor();
      await input.fill('Example');
      await frame.getByRole('button',{name:'Submit'}).click();
      const status=frame.getByRole('status').filter({hasText:'Submitted:'});
      await status.waitFor();
      assert.deepEqual(JSON.parse((await status.innerText()).replace('Submitted: ','')),
        [['direction','delegation'],['signals','progress'],['signals','decisions'],['notes','Example']]);
      await frame.getByRole('button',{name:'Start over'}).click();
      await first.waitFor();
      assert.equal(await frame.getByRole('button',{name:'Submit'}).count(),0);
      await settle(frame,page);
      await checkAccessibility(frame,surface);
    }
    if(variant==='empty')await checkAccessibility(frame,surface);
  }));
}
test('Number shortcut chooses a fixed choice, ignores typing in freeform, optional skip omits values',{timeout:60000},()=>withStory('shortcuts',recipes[0],async(frame,page)=>{
  const first=frame.getByRole('radio',{name:/Delegation/});
  await first.focus();
  await first.press('2');
  const prompts=frame.getByRole('radio',{name:/Question prompts/});
  await frame.waitForFunction(()=>document.querySelector('input[value="prompts"]').checked);
  assert.ok(await prompts.isChecked());
  await frame.getByRole('button',{name:'Next',exact:true}).click();
  await frame.getByRole('button',{name:'Skip'}).click();
  const input=frame.getByRole('textbox',{name:'Prototype name'});
  await input.pressSequentially('123');
  assert.equal(await input.inputValue(),'123');
  await frame.getByRole('button',{name:'Submit'}).click();
  const status=frame.getByRole('status').filter({hasText:'Submitted:'});
  await status.waitFor();
  assert.deepEqual(JSON.parse((await status.innerText()).replace('Submitted: ','')),[['direction','prompts'],['notes','123']]);
  await settle(frame,page);
  await checkAccessibility(frame,surface);
}));
test('Real Storybook Controls toggle empty state, shortcuts and controlled navigation',{timeout:60000},()=>withStory('default',recipes[0],async(frame,page,id)=>{
  await page.getByRole('tab',{name:/^Controls/}).click();
  const panel=page.getByRole('tabpanel');
  await panel.locator('#control-empty').focus();
  await panel.locator('#control-empty').press('Space');
  await frame.getByRole('status',{name:''}).filter({hasText:'No questions to answer.'}).waitFor();
  await panel.locator('#control-empty').press('Space');
  await frame.getByRole('radio',{name:/Delegation/}).waitFor();
  await panel.locator('#control-shortcuts').selectOption('letters');
  await frame.waitForFunction(()=>document.querySelector('[data-slot="questionnaire"]').getAttribute('data-shortcuts')==='letters');
  await panel.locator('#control-controlled').focus();
  await panel.locator('#control-controlled').press('Space');
  await rerunStory(page,id);
  await frame.getByRole('radio',{name:/Delegation/}).waitFor();
}));
test('Questionnaire uses full-width wrapped choices and reachable navigation at phone width',{timeout:60000},()=>withStory('responsive',recipes[0],async(frame,page)=>{
  await page.setViewportSize({width:390,height:844});
  const first=frame.getByRole('radio',{name:/Delegation/});
  await first.waitFor();
  const surface=frame.locator('[data-storybook-preview-surface]');
  assert.ok(await surface.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  assert.ok(await first.evaluate(e=>e.closest('label').getBoundingClientRect().height>=44));
  await first.check();
  await frame.getByRole('button',{name:'Next',exact:true}).click();
  await frame.getByRole('checkbox',{name:'Progress'}).waitFor();
  for(const name of ['Previous','Skip','Next']){
    const button=frame.getByRole('button',{name,exact:true});
    assert.ok(await button.evaluate(e=>e.getBoundingClientRect().height>=44));
  }
  assert.ok(await surface.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  await settle(frame,page);
  await checkAccessibility(frame,'[data-storybook-preview-surface]');
},{standaloneReady:'[data-slot="questionnaire"]'}));
