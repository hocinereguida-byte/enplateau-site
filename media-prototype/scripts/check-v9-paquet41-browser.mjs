import {chromium} from 'playwright';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const base='http://127.0.0.1:4321';
const server=spawn(process.execPath,['node_modules/astro/astro.js','preview','--host','127.0.0.1','--port','4321'],{stdio:'ignore'});
fs.mkdirSync('recette-v9/paquet41',{recursive:true});let browser;const report=[];
const routes=['/media/conversations/','/media/cycles/industrie/','/media/cycles/immobilier/','/media/cycles/sante/','/media/cycles/numerique/','/media/cycles/agriculture/conversations/C1/','/media/cycles/industrie/contextes/CST/'];
try{
 let ready=false;for(let i=0;i<60;i++){try{if((await fetch(base+'/media/')).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,500));}assert(ready);
 browser=await chromium.launch();
 for(const width of [360,393,768,1024,1440]){
  const page=await browser.newPage({viewport:{width,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  for(const [i,route] of routes.entries()){
   assert((await page.goto(base+route)).ok());await page.evaluate(()=>document.fonts.ready);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Débordement : '+route+' '+width);
   assert.equal(await page.locator('main h1').count(),1);
   assert.equal(await page.locator('meta[name="sda-ux-revision"]').getAttribute('content'),'v9-paquet4.1');
   const compact=await page.locator('main [data-v941-thought]:visible').all();
   for(const t of compact){assert.equal(await t.locator('.pl83-format').innerText(),'PENSÉE');assert(await t.locator('blockquote').isVisible());assert.equal(await t.locator('.pl83-deeper').getAttribute('open'),null);await t.locator('.pl83-deeper summary').click();assert(await t.locator('.pl83-context').isVisible());await t.locator('.pl83-deeper summary').click();}
   if(i>=1&&i<=4){const article=page.locator('[data-cycle-article]').first();if(await article.count()&&compact.length){const a=await article.boundingBox(),b=await compact[0].boundingBox();assert(a.y<b.y,'Pensée avant la publication');}}
   if(i===1){assert.equal(await page.locator('main').getAttribute('data-v941-composition'),'rich');const more=page.locator('[data-cycle-more]:visible');if(await more.count())assert.equal(await more.first().innerText(),'Voir l’autre publication');}
   if(i===3){assert.equal(await page.locator('main').getAttribute('data-v941-composition'),'simple');assert.equal(await page.locator('.cy85-quick[aria-label="Explorer ce secteur"]').count(),0);}
   if([393,1440].includes(width))await page.screenshot({path:'recette-v9/paquet41/page-'+width+'-'+i+'.png',fullPage:true});
   if(i===0){
    const visible=page.locator('[data-subject-id]:visible');
    const waitCount=async n=>{await page.waitForFunction(n=>[...document.querySelectorAll('[data-subject-id]')].filter(e=>e.getClientRects().length>0).length===n,n,{timeout:5000});assert.equal(await visible.count(),n);};
    await waitCount(12);
    await page.locator('#su86-more').click();await waitCount(24);
    const filter=page.locator('#conversation-terrain');await filter.locator('summary').click();await page.locator('[data-terrain-filter="agriculture"]').click();await waitCount(3);
    assert.equal(await visible.locator('xpath=self::*[@data-cycle="agriculture"]').count(),3);
    const href=await visible.locator('.su86-card').first().getAttribute('href');assert(href?.includes('#ctx-'));
    await filter.locator('summary').click();await page.locator('[data-terrain-filter=""]').click();await waitCount(12);
    await page.goto(base+href);assert.equal(await page.locator(href.slice(href.indexOf('#'))).count(),1);
   }
  }
  assert.deepEqual(errors,[]);report.push({width,pages:routes.length,errors});await page.close();
 }
}finally{fs.writeFileSync('recette-v9/paquet41/resultats.json',JSON.stringify(report,null,2));if(browser)await browser.close();server.kill();}
assert.equal(report.length,5);console.log('Paquet 4.1 : 35 rendus navigateur, filtre sectoriel et ancres contrôlés.');
