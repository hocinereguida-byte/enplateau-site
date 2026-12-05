import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawn } from 'node:child_process';
const base='http://127.0.0.1:4321';
const server=spawn(process.execPath,['node_modules/astro/astro.js','preview','--host','127.0.0.1','--port','4321'],{stdio:'ignore'});
const baseline='Les décisions qui façonnent nos vies.';
const description='Des histoires satiriques, des décryptages, des analyses de situations réelles et des pensées pour rire, comprendre et réfléchir librement.';
const tagline='Tout le monde a ses raisons. C’est bien là le problème.';
fs.mkdirSync('recette-v9',{recursive:true});
const results=[];
let browser;
try {
  let ready=false;
  for(let i=0;i<60;i++){try{if((await fetch(base+'/media/')).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,500));}
  assert(ready,'Serveur local indisponible');
  browser=await chromium.launch();
  const routes=['/media/','/media/publications/','/media/conversations/','/media/cycles/industrie/','/media/punchlines/','/media/articles/industrie/ind-c1-cst-01-brouillon/'];
  for(const width of [360,393,768,1024,1440]){
    const page=await browser.newPage({viewport:{width,height:900}});
    const errors=[];const issues=[];page.on('pageerror',e=>errors.push(e.message));
    const check=async(label,fn)=>{try{await fn();}catch(e){issues.push(label+': '+e.message);}};
    for(const route of routes){
      await check(route,async()=>{
        const response=await page.goto(base+route);
        assert(response?.ok(),'HTTP');
        await page.evaluate(()=>document.fonts.ready);
        assert.equal(await page.locator('meta[name=robots]').getAttribute('content'),'noindex,nofollow');
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Débordement horizontal');
        assert((await page.locator('.media-global-footer').textContent()).includes(baseline),'Baseline footer');
      });
    }
    await page.goto(base+'/media/');
    await page.evaluate(()=>document.fonts.ready);
    await check('Métadonnées',async()=>{
      assert((await page.title()).includes(baseline));
      assert.equal(await page.locator('meta[name=description]').getAttribute('content'),description);
      assert.equal(await page.locator('meta[property="og:description"]').getAttribute('content'),description);
      assert((await page.locator('.media-footer-bottom').textContent()).includes(tagline));
    });
    await page.screenshot({path:'recette-v9/accueil-'+width+'.png'});
    await check('Liens et ancres de navigation',async()=>{
      const links=await page.locator('#press-main-navigation a[href], #ux82-menu a[href], .media-global-footer a[href]').evaluateAll(els=>[...new Set(els.map(e=>e.getAttribute('href')))]);
      for(const href of links){
        const url=new URL(href,base);
        if(url.origin!==base)continue;
        const file='dist'+url.pathname+(url.pathname.endsWith('/')?'index.html':'');
        assert(fs.existsSync(file),'Route absente '+href);
        if(url.hash){const target=await browser.newPage();try{await target.goto(url.href);assert(await target.evaluate(id=>!!document.getElementById(id),decodeURIComponent(url.hash.slice(1))),'Ancre absente '+href);}finally{await target.close();}}
      }
    });
    if(width<=760){
      await check('Menu mobile et focus',async()=>{
        const toggle=page.locator('.press-menu-toggle');await toggle.click();
        const dialog=page.locator('#ux82-menu');assert(await dialog.isVisible());
        assert((await dialog.locator('[data-ux82-panel="main"]').textContent()).includes(baseline));
        assert.equal(await toggle.getAttribute('aria-expanded'),'true');
        await page.screenshot({path:'recette-v9/menu-'+width+'.png'});
        await dialog.locator('[data-ux82-go="formats"]').click();
        assert(await dialog.locator('[data-ux82-panel="formats"]').isVisible());
        assert.equal(await dialog.locator('[data-ux82-panel="formats"] h2').textContent(),'Les histoires');
        await dialog.locator('[data-ux82-panel="formats"] [data-ux82-back]').click();
        assert(await dialog.locator('[data-ux82-go="formats"]').evaluate(el=>document.activeElement===el),'Focus retour');
        assert(await dialog.evaluate(el=>el.scrollWidth<=innerWidth+1),'Menu déborde');
        await page.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});
        // 1E.2 : la fermeture native précède parfois l'événement close.
        // Attendre les états observables, sans délai fixe ni suppression d'assertion.
        await page.waitForFunction(()=>{
          const d=document.getElementById('ux82-menu');
          const t=document.querySelector('.press-menu-toggle');
          return d instanceof HTMLDialogElement&&!d.open&&t!==null
            &&t.getAttribute('aria-expanded')==='false'
            &&document.activeElement===t
            &&!document.documentElement.classList.contains('ux82-menu-open');
        },null,{timeout:2000});
        assert(await dialog.evaluate(el=>!el.open),'Dialogue encore ouvert');
        assert.equal(await toggle.getAttribute('aria-expanded'),'false');
        assert(await toggle.evaluate(el=>document.activeElement===el),'Focus fermeture');
        assert(await page.evaluate(()=>!document.documentElement.classList.contains('ux82-menu-open')),'Défilement encore verrouillé');
      });
    }else{
      await check('Navigation ordinateur et focus',async()=>{
        const nav=page.locator('#press-main-navigation');
        assert(await nav.isVisible());
        const summaries=nav.locator(':scope > details > summary');
        assert.equal(await summaries.count(),3);
        for(let i=0;i<3;i++){
          const summary=summaries.nth(i);await summary.click();
          const panel=nav.locator(':scope > details[open] > .press-dropdown-content');
          assert.equal(await panel.count(),1);
          const box=await panel.boundingBox();
          assert(box&&box.x>=-1&&box.x+box.width<=width+1,'Menu déborde');
          await page.screenshot({path:'recette-v9/menu-'+width+'-'+i+'.png'});
          await panel.locator('a').first().focus();
          await page.keyboard.press('Escape');
          assert.equal(await nav.locator(':scope > details[open]').count(),0);
          assert(await summary.evaluate(el=>document.activeElement===el),'Focus fermeture');
        }
      });
    }
    results.push({width,issues,errors});console.log(JSON.stringify(results.at(-1)));await page.close();
  }
}finally{
  fs.writeFileSync('recette-v9/resultats.json',JSON.stringify(results,null,2));
  if(browser)await browser.close();server.kill();
}
assert(results.length===5&&results.every(r=>!r.issues.length&&!r.errors.length),'Recette V9 : anomalies, voir résultats');
