import {chromium} from 'playwright';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const base='http://127.0.0.1:4321',before='http://127.0.0.1:4322';
const server=spawn(process.execPath,['node_modules/astro/astro.js','preview','--host','127.0.0.1','--port','4321'],{stdio:'ignore'});
const previous=spawn(process.execPath,['node_modules/astro/astro.js','preview','--host','127.0.0.1','--port','4322'],{cwd:'../baseline-5/media-prototype',stdio:'ignore'});
const folder='recette-v9/paquet51';fs.mkdirSync(folder,{recursive:true});let browser;const report=[];
const ready=async url=>{for(let i=0;i<60;i++){try{if((await fetch(url+'/media/')).ok)return true;}catch{}await new Promise(r=>setTimeout(r,500));}return false;};
const measure=async page=>page.evaluate(async()=>{await document.fonts.ready;return {height:document.documentElement.scrollHeight,main:document.querySelector('main').getBoundingClientRect().height,footer:document.querySelector('.media-global-footer').getBoundingClientRect().height};});
const wait=async page=>page.evaluate(()=>document.fonts.ready);
try{
 assert(await ready(base));assert(await ready(before));browser=await chromium.launch();
 for(const width of [360,393,768,1024,1440]){
  const context=await browser.newContext({viewport:{width,height:900},permissions:['clipboard-read','clipboard-write']});const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  assert((await page.goto(before+'/media/')).ok());await wait(page);assert.equal(await page.locator('meta[name="sda-ux-revision"]').getAttribute('content'),'v9-paquet5');
  const old=await measure(page);if([393,1440].includes(width))await page.screenshot({path:folder+'/avant-'+width+'.png',fullPage:true});
  assert((await page.goto(base+'/media/')).ok());await wait(page);assert.equal(await page.locator('meta[name="sda-ux-revision"]').getAttribute('content'),'v9-paquet5.1');
  const after=await measure(page),reduction=100*(old.height-after.height)/old.height;
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Débordement '+width);
  assert.equal(await page.locator('main h1').count(),1);assert.equal(await page.locator('main [data-ux7-card="lead"]').count(),1);
  const a=page.locator('[data-v9-home-section="headline"] [data-home-content-kind]');assert.equal(await a.count(),5);assert.equal(await a.first().getAttribute('data-home-content-id'),'sante/cmd-naf-10');assert((await a.first().boundingBox()).y<900);
  for(const t of await page.locator('main .v941-thought:visible').all()){
   assert.equal(await t.evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(241, 199, 76)');
   await t.locator('.pl83-deeper summary').click();assert(await t.locator('.pl83-context').isVisible());assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await t.locator('.pl83-deeper summary').click();
   const id=await t.getAttribute('data-permanent-id'),url=new URL(await t.getAttribute('data-share-url'),base).href,expected=(await t.getAttribute('data-copy-text')).trim()+' — '+await t.getAttribute('data-author')+', Scènes d’Arbitrage';
   const save=t.locator('[data-pl83-action="save"]');assert.equal(await save.getAttribute('aria-pressed'),'false');await save.click();assert.equal(await save.getAttribute('aria-pressed'),'true');assert(await page.evaluate(id=>JSON.parse(localStorage.getItem('sda-punchline-favorites-v1')).includes(id),id));
   await page.reload();await wait(page);assert.equal(await save.getAttribute('aria-pressed'),'true');await save.click();assert.equal(await save.getAttribute('aria-pressed'),'false');assert(!(await page.evaluate(id=>JSON.parse(localStorage.getItem('sda-punchline-favorites-v1')).includes(id),id)));
   await t.locator('[data-pl83-action="copy"]').click();await page.waitForFunction(text=>document.querySelector('#pl83-toast')?.textContent==='Pensée et lien copiés',null);assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),expected+'\n'+url);
   await page.evaluate(()=>Object.defineProperty(navigator,'share',{configurable:true,value:undefined}));await page.evaluate(()=>navigator.clipboard.writeText(''));
   await t.locator('[data-pl83-action="share"]').click();await page.waitForFunction(()=>document.querySelector('#pl83-toast')?.textContent==='Lien et pensée copiés');assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),expected+'\n'+url);
   // Contrôle du contrat transmis à la feuille native ; la feuille système elle-même n'existe pas dans Chromium headless.
   await page.evaluate(()=>Object.defineProperty(navigator,'share',{configurable:true,value:async payload=>{window.__sharePayload=payload;}}));
   await t.locator('[data-pl83-action="share"]').click();await page.waitForFunction(()=>!!window.__sharePayload);assert.deepEqual(await page.evaluate(()=>window.__sharePayload),{title:'Scènes d’Arbitrage — Pensée',text:expected,url});await page.evaluate(()=>{delete window.__sharePayload;});
  }
  assert.equal(await page.locator('[data-home-sector]:visible').count(),20);assert.equal(await page.locator('[data-home-author]:visible').count(),6);assert.equal(await page.locator('[data-home-placement="elsewhere"]:visible').count(),2);assert.equal(await page.locator('[data-home-placement="more"]:visible').count(),5);
  const links=await page.locator('main a[href],.media-global-footer a[href]').evaluateAll(els=>[...new Set(els.map(e=>e.getAttribute('href')))]);
  for(const href of links){const url=new URL(href,base);if(url.origin!==base)continue;const file='dist'+url.pathname+(url.pathname.endsWith('/')?'index.html':'');assert(fs.existsSync(file),'Lien absent : '+href);if(url.hash){const target=fs.readFileSync(file,'utf8');assert(target.includes('id="'+decodeURIComponent(url.hash.slice(1))+'"'),'Ancre absente : '+href);}}
  await page.evaluate(()=>window.scrollTo(0,0));if([393,1440].includes(width)){await page.screenshot({path:folder+'/apres-'+width+'.png',fullPage:true});await page.screenshot({path:folder+'/premier-ecran-'+width+'.png'});}
  assert.deepEqual(errors,[]);const row={width,old,after,reduction:Number(reduction.toFixed(2)),links:links.length,actions:'favoris persistants, presse-papiers réel, partage de secours réel et contrat Web Share simulé'};report.push(row);console.log('5.1 mesure '+JSON.stringify(row));await context.close();
 }
}finally{fs.writeFileSync(folder+'/resultats.json',JSON.stringify(report,null,2));if(browser)await browser.close();server.kill();previous.kill();}
assert.equal(report.length,5);assert(report.filter(r=>r.width<=393).every(r=>r.reduction>=30),'Objectif de réduction mobile inférieur à 30 %');
console.log('5.1 : 5 comparaisons navigateur, 10 contrôles de chaque action ; objectif de réduction mobile atteint.');
