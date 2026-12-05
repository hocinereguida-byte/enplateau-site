import {chromium} from 'playwright';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const base='http://127.0.0.1:4321';
const server=spawn(process.execPath,['node_modules/astro/astro.js','preview','--host','127.0.0.1','--port','4321'],{stdio:'ignore'});
fs.mkdirSync('recette-v9/paquet4',{recursive:true});let browser;const report=[];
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
   if([393,1440].includes(width))await page.screenshot({path:'recette-v9/paquet4/page-'+width+'-'+i+'.png',fullPage:true});
   if(i===0){const filter=page.locator('#conversation-terrain');await filter.locator('summary').click();await page.locator('[data-terrain-filter="agriculture"]').click();assert.equal(await page.locator('[data-subject-id]:visible').count(),3);const href=await page.locator('[data-subject-id]:visible .su86-card').first().getAttribute('href');assert(href?.includes('#ctx-'));await page.goto(base+href);assert(await page.locator(href.slice(href.indexOf('#'))).count()===1);}
  }
  assert.deepEqual(errors,[]);report.push({width,pages:routes.length,errors});await page.close();
 }
}finally{fs.writeFileSync('recette-v9/paquet4/resultats.json',JSON.stringify(report,null,2));if(browser)await browser.close();server.kill();}
assert.equal(report.length,5);console.log('Paquet 4 : 35 rendus navigateur, filtre sectoriel et ancres contrôlés.');
