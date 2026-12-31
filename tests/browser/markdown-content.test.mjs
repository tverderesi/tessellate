import assert from 'node:assert/strict';
import { test } from 'node:test';
import { builtStories, checkAccessibility } from './built-stories.mjs';
const withStory = builtStories('components-markdown-content', ['default','compact','untrusted-content']);
for (const presentation of [['shadcn','light','default'],['daisyui','dark','default'],['custom','light','default']]) {
 for(const variant of ['default','compact','untrusted-content']) {
  test([...presentation,'markdown',variant].join(' / '),{timeout:60_000},()=>withStory(variant,presentation,async(frame)=>{
   const article=frame.getByRole('article',{name:'Example Markdown'});
   assert.equal(await article.getByRole('img').count(),0);
   assert.equal(await article.locator('script').count(),0);
   if(variant!=='untrusted-content') {
    assert.equal(await article.getByRole('table').count(),1);
    const scroll=article.getByRole('region',{name:'Scrollable table'});
    assert.equal(await scroll.getAttribute('tabindex'),'0');
    await scroll.focus(); assert.equal(await scroll.evaluate(el=>el===el.ownerDocument.activeElement),true);
   }
   await checkAccessibility(frame,'[data-storybook-preview-surface]');
  }));
 }
}
