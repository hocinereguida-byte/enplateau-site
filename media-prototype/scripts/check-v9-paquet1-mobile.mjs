import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawn } from 'node:child_process';
const base='http://127.0.0.1:4321';
const server=spawn(process.execPath,['node_modules/astro/astro.js','preview','--host','127.0.0.1','--port','4321'],{stdio:'ignore'});
fs.mkdirSync('recette-v9',{recursive:true});
const results=[];
let browser;
try {
  let ready=false;
  for(let i=0;i<60;i++){try{if((await fetch(base+'/media/')).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,500));}
  assert(ready,'Serveur local indisponible');
  browser=await chromium.launch();
  const routes=['/media/','/media/articles/industrie/ind-c1-cst-01-brouillon/'];
  for(const width of [360,393]){
    const page=await browser.newPage({viewport:{width,height:800}});
    const errors=[],issues=[],trials=[];page.on('pageerror',e=>errors.push(e.message));
    for(const route of routes){
      await page.goto(base+route);await page.evaluate(()=>document.fonts.ready);
      for(const mode of ['Escape','button','native']){
        for(let i=0;i<4;i++){
          const trial={route,mode,iteration:i+1};
          try{
            const dialog=page.locator('#ux82-menu'),toggle=page.locator('.press-menu-toggle');
            await toggle.click();
            assert(await dialog.isVisible(),'Dialogue invisible');
            assert.equal(await toggle.getAttribute('aria-expanded'),'true');
            assert(await dialog.locator('[data-ux82-close]').evaluate(el=>document.activeElement===el),'Focus ouverture');
            assert(await dialog.evaluate(el=>el.scrollWidth<=innerWidth+1),'Débordement menu');
            await dialog.locator('[data-ux82-go="formats"]').click();
            assert(await dialog.locator('[data-ux82-panel="formats"]').isVisible(),'Panneau histoires absent');
            assert(await dialog.locator('[data-ux82-panel="formats"] h2').evaluate(el=>document.activeElement===el),'Focus sous-menu');
            await dialog.locator('[data-ux82-panel="formats"] [data-ux82-back]').click();
            assert(await dialog.locator('[data-ux82-go="formats"]').evaluate(el=>document.activeElement===el),'Focus retour');
            if(i===0&&mode==='Escape'&&route==='/media/')await page.screenshot({path:'recette-v9/mobile-'+width+'-ouvert.png'});
            await page.evaluate(()=>{
              const d=document.getElementById('ux82-menu'),t=document.querySelector('.press-menu-toggle');
              const start=performance.now(),events=[];
              const snapshot=kind=>events.push({kind,ms:Math.round((performance.now()-start)*100)/100,open:d.open,expanded:t.getAttribute('aria-expanded'),locked:document.documentElement.classList.contains('ux82-menu-open'),focus:document.activeElement===t});
              const observer=new MutationObserver(()=>{if(!d.open){snapshot('open-retire');observer.disconnect();}});
              observer.observe(d,{attributes:true,attributeFilter:['open']});
              d.addEventListener('cancel',()=>snapshot('cancel'),{once:true});
              d.addEventListener('close',()=>snapshot('close'),{once:true});
              window.__sdaMobileTrace={events,snapshot};
              snapshot('avant');
            });
            if(mode==='Escape')await page.keyboard.press('Escape');
            else if(mode==='button')await dialog.locator('[data-ux82-close]').click();
            else await dialog.evaluate(el=>el.close());
            await dialog.waitFor({state:'hidden',timeout:2000});
            await page.evaluate(()=>window.__sdaMobileTrace.snapshot('hidden-observe'));
            await page.waitForFunction(()=>{
              const trace=window.__sdaMobileTrace;
              const d=document.getElementById('ux82-menu'),t=document.querySelector('.press-menu-toggle');
              return trace.events.some(e=>e.kind==='close')&&!d.open&&t.getAttribute('aria-expanded')==='false'&&!document.documentElement.classList.contains('ux82-menu-open')&&document.activeElement===t;
            },null,{timeout:2000});
            await page.evaluate(()=>window.__sdaMobileTrace.snapshot('stabilise'));
            if(i===0&&mode==='Escape'&&route==='/media/')await page.screenshot({path:'recette-v9/mobile-'+width+'-ferme.png'});
          }catch(e){trial.issue=e.message;issues.push(route+' '+mode+' #'+(i+1)+': '+e.message);}
          trial.events=await page.evaluate(()=>window.__sdaMobileTrace?.events??[]);
          trial.transient=trial.events.some(e=>!e.open&&e.expanded==='true');
          trials.push(trial);
          if(trial.issue)await page.goto(base+route);
        }
      }
    }
    const report={width,issues,errors,trials,transientCount:trials.filter(t=>t.transient).length};
    results.push(report);
    console.log(JSON.stringify({width,issues,errors,trials:trials.length,transientCount:report.transientCount,closeEvents:trials.filter(t=>t.events.some(e=>e.kind==='close')).length,settled:trials.filter(t=>t.events.some(e=>e.kind==='stabilise')).length,examples:trials.filter(t=>t.transient).slice(0,3)}));
    await page.close();
  }
}finally{
  fs.writeFileSync('recette-v9/resultats-mobile.json',JSON.stringify(results,null,2));
  if(browser)await browser.close();server.kill();
}
assert(results.length===2&&results.every(r=>r.trials.length===24&&!r.issues.length&&!r.errors.length),'Diagnostic 1E.2 : anomalie persistante ou test incomplet');
