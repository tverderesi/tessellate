import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { componentDocumentation, componentAnchorId, componentDisplayName } from '../../docs/component-documentation.mjs';

let browser, server, base;
before(async()=>{
  server=await preview({configFile:false,appType:'mpa',build:{outDir:resolve('site-static')},preview:{host:'127.0.0.1',port:0,strictPort:true}});
  base=new URL('storybook/',server.resolvedUrls.local[0]);
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{});
});
after(async()=>{await browser?.close();if(server){server.httpServer.closeAllConnections();server.httpServer.close();}});
async function visit(id,verify) {
  const page=await browser.newPage({viewport:{width:1100,height:900},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  try {
    await page.goto(new URL('iframe.html?id='+id+'&viewMode=docs',base).href);
    await page.locator('.ds-component-docs').first().waitFor();
    await verify(page);
    assert.deepEqual(errors,[]);
  }finally{await page.close();}
}
const records=Object.values(componentDocumentation);
function expectedRecord(doc){
  return {summary:doc.summary,importPath:doc.importPath,
    guidance:[...doc.guidance.do.map(note=>'Do: '+note),...doc.guidance.dont.map(note=>'Don’t: '+note)],
    accessibility:'Accessibility: '+doc.accessibility,
    props:doc.props.map(prop=>[prop.name,prop.type,prop.default==null?'Not set':JSON.stringify(prop.default)]),
    cssPath:doc.cssPath?'Styles: '+doc.cssPath:null};
}
test('Rendered reference records and nested patterns match canonical documentation exactly',{timeout:60000},()=>visit('component-reference--docs',async page=>{
  const actual=await page.locator('.ds-component-docs').evaluateAll(sections=>{
    function extract(root){
      const select=selector=>root.querySelector(':scope > '+selector);
      const disclosure=title=>[...root.querySelectorAll(':scope > details')].find(e=>e.querySelector(':scope > summary')?.textContent===title);
      const props=disclosure('Key props'),example=disclosure('Import and example');
      return {
        summary:select('.ds-docs-summary')?.textContent,
        importPath:select('.ds-docs-import')?.querySelector('code')?.textContent,
        guidance:[...(select('.ds-docs-guidance')?.querySelectorAll('li')??[])].map(li=>li.textContent),
        accessibility:select('.ds-docs-accessibility')?.textContent,
        props:[...(props?.querySelectorAll('tbody tr')??[])].map(tr=>[...tr.cells].map(cell=>cell.textContent)),
        cssPath:example?.querySelector(':scope > p')?.textContent??null
      };
    }
    return sections.map(section=>({id:section.getAttribute('aria-labelledby'),title:section.querySelector(':scope > h2')?.textContent,
      record:extract(section),patterns:[...section.querySelectorAll(':scope > details.ds-docs-pattern')].map(pattern=>({title:pattern.querySelector(':scope > summary')?.textContent,record:extract(pattern)}))}));
  });
  assert.equal(actual.length,records.length);
  const byId=new Map(actual.map(record=>[record.id,record]));
  assert.equal(byId.size,records.length,'duplicate visible canonical documentation ID');
  for(const doc of records){
    const id=componentAnchorId(doc.name);
    assert.deepEqual(byId.get(id),{id,title:componentDisplayName(doc.name),record:expectedRecord(doc),
      patterns:(doc.patterns??[]).map(pattern=>({title:pattern.title,record:expectedRecord(pattern)}))},doc.name);
  }
}));
async function checkCopy(page,container,record){
  const details=container.locator(':scope > details').filter({has:page.locator('summary',{hasText:'Import and example'})});
  await details.locator(':scope > summary').click();
  const copy=details.getByRole('button',{name:'Copy',exact:true});
  await copy.waitFor();
  await page.context().grantPermissions(['clipboard-read','clipboard-write'],{origin:new URL(page.url()).origin});
  await copy.click();
  await page.waitForFunction(async expected=>(await navigator.clipboard.readText())===expected,record.example);
}
test('Primary Alert Docs and nested Virtualized Table Source copy equal canonical examples',{timeout:60000},async()=>{
  await visit('components-alert--docs',async page=>{
    const section=page.locator('section[aria-labelledby="api-alert"]');
    await checkCopy(page,section,componentDocumentation['shadcn/alert']);
  });
  await visit('components-table--docs',async page=>{
    const section=page.locator('section[aria-labelledby="api-table"]');
    const pattern=section.locator(':scope > details.ds-docs-pattern');
    await pattern.locator(':scope > summary').click();
    await checkCopy(page,pattern,componentDocumentation['shadcn/table'].patterns[0]);
  });
});
