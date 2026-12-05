import {chromium} from 'playwright';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const base='http://127.0.0.1:4321';
const server=spawn(process.execPath,['node_modules/astro/astro.js','preview','--host','127.0.0.1','--port','4321'],{stdio:'ignore'});
let browser;const report=[];fs.mkdirSync('recette-v9/paquet5',{recursive:true});
try{
 let ready=false;for(let i=0;i<60;i++){try{if((await fetch(base+'/media/')).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,500));}assert(ready);
 browser=await chromium.launch();
 for(const width of [360,393,768,1024,1440]){
  const page=await browser.newPage({viewport:{width,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  assert((await page.goto(base+'/media/')).ok());await page.evaluate(()=>document.fonts.ready);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Débordement '+width);
  assert.equal(await page.locator('main h1').count(),1);
  assert.equal(await page.locator('main [data-ux7-card="lead"]').count(),1);
  const a=page.locator('[data-v9-home-section="headline"] [data-home-content-kind]');assert.equal(await a.count(),5);
  assert.equal(await a.first().getAttribute('data-ux7-card'),'lead');
  const lead=await a.first().boundingBox();assert(lead&&lead.y<900,'Vedette sous le premier écran');
  for(const t of await page.locator('main .v941-thought:visible').all()){await t.locator('.pl83-deeper summary').click();assert(await t.locator('.pl83-context').isVisible());assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await t.locator('.pl83-deeper summary').click();}
  const more=page.locator('[data-v9-home-section="news"] details');await more.locator('summary').click();assert(await more.locator('[data-home-content-kind="article"]').first().isVisible());await more.locator('summary').click();
  assert.equal(await page.locator('[data-home-sector]:visible').count(),20);assert.equal(await page.locator('[data-home-author]:visible').count(),6);
  const links=await page.locator('main a[href]').evaluateAll(els=>[...new Set(els.map(e=>e.getAttribute('href')))]);
  for(const href of links){const url=new URL(href,base);if(url.origin!==base)continue;const file='dist'+url.pathname+(url.pathname.endsWith('/')?'index.html':'');assert(fs.existsSync(file),'Lien absent : '+href);if(url.hash){const target=fs.readFileSync(file,'utf8');assert(target.includes('id="'+decodeURIComponent(url.hash.slice(1))+'"'),'Ancre absente : '+href);}}
  if([393,1440].includes(width)){await page.screenshot({path:'recette-v9/paquet5/accueil-'+width+'.png',fullPage:true});await page.screenshot({path:'recette-v9/paquet5/premier-ecran-'+width+'.png'});}
  assert.deepEqual(errors,[]);report.push({width,links:links.length,errors});await page.close();
 }
}finally{fs.writeFileSync('recette-v9/paquet5/resultats.json',JSON.stringify(report,null,2));if(browser)await browser.close();server.kill();}
assert.equal(report.length,5);console.log('Paquet 5 : accueil vérifié aux 5 largeurs, liens, ancres, pensées dépliables et vedette unique.');
