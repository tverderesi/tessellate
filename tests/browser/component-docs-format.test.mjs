import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { checkAccessibility } from './built-stories.mjs';

let server, browser, base;
before(async () => {
  server = await preview({configFile:false, appType:'mpa', build:{outDir:resolve('site-static')},
    preview:{host:'127.0.0.1',port:0,strictPort:true}});
  base = new URL('storybook/',server.resolvedUrls.local[0]);
  browser = await chromium.launch(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {});
});
after(async () => {
  await browser?.close();
  if(server){server.httpServer.closeAllConnections();server.httpServer.close();}
});

async function visit(id, width, verify) {
  const page = await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
  try {
    await page.goto(new URL('iframe.html?id='+id+'&viewMode=docs',base).href);
    await page.locator('.ds-component-docs').first().waitFor();
    await page.evaluate(()=>document.fonts.ready);
    await verify(page);
  } finally {await page.close();}
}

async function checkTypography(section) {
  const measured=await section.evaluate(node=>{
    const paragraph=node.querySelector('.ds-docs-summary');
    const disclosure=node.querySelector('summary');
    const p=getComputedStyle(paragraph),s=getComputedStyle(disclosure);
    return {family:p.fontFamily,summary:s.fontFamily,size:p.fontSize,summarySize:s.fontSize,
      summaryWeight:s.fontWeight,summaryDisplay:s.display,color:s.color,textColor:p.color};
  });
  assert.ok(!measured.summary.includes('Times New Roman'),JSON.stringify(measured));
  assert.ok(measured.family.includes('Nunito Sans') && measured.summary.includes('Nunito Sans'));
  assert.equal(measured.summarySize,measured.size);
  assert.ok(Number(measured.summaryWeight)>=600);
  assert.equal(measured.summaryDisplay,'list-item');
  assert.equal(measured.color,measured.textColor);
}
test('Alert docs native headings share body typography and disclose by keyboard',{timeout:60000},()=>visit('components-alert--docs',1100,async page=>{
  const section=page.locator('#api-alert').locator('..');
  await section.scrollIntoViewIfNeeded();
  await checkTypography(section);
  const props=section.locator('summary').filter({hasText:'Key props'});
  await props.focus();
  assert.ok(await props.evaluate(e=>getComputedStyle(e).outlineStyle==='solid'),'visible focus');
  await props.press('Enter');
  assert.equal(await props.locator('..').getAttribute('open'),'');
  assert.ok(await section.getByRole('columnheader',{name:'Prop'}).isVisible());
  await props.press('Space');
  assert.equal(await props.locator('..').getAttribute('open'),null);
  const sample=section.locator('summary').filter({hasText:'Import and example'});
  await sample.press('Enter');
  assert.equal(await sample.locator('..').getAttribute('open'),'');
  await sample.press('Enter');
  await page.mouse.move(0,0);
  await checkAccessibility(page,'section[aria-labelledby="api-alert"]');
}));

test('Virtualized Table nested pattern uses shared typography and fits narrow docs',{timeout:60000},()=>visit('components-table--docs',390,async page=>{
  const section=page.locator('#api-table').locator('..');
  await section.scrollIntoViewIfNeeded();
  await checkTypography(section);
  const pattern=section.locator('summary').filter({hasText:'Virtualized rows'});
  await pattern.click();
  const props=pattern.locator('..').locator('summary').filter({hasText:'Key props'});
  await props.click();
  const table=pattern.locator('..').locator('.ds-docs-props-table');
  assert.ok(await table.isVisible());
  assert.ok(await section.evaluate(e=>e.scrollWidth<=e.clientWidth+2),'no docs section horizontal overflow');
  assert.ok(await table.evaluate(e=>e.scrollWidth<=e.clientWidth+2),'prop names and types wrap inside table');
}));

test('Shared component reference uses the same styles on every entry',{timeout:60000},()=>visit('component-reference--docs',1050,async page=>{
  const sections=page.locator('.ds-component-docs');
  assert.ok(await sections.count()>=60);
  const invalid=await sections.evaluateAll(nodes=>nodes.flatMap(node=>[...node.querySelectorAll('summary')].filter(e=>
    !getComputedStyle(e).fontFamily.includes('Nunito Sans')||getComputedStyle(e).fontSize!=='14px').map(e=>e.innerText)));
  assert.deepEqual(invalid,[]);
}));
