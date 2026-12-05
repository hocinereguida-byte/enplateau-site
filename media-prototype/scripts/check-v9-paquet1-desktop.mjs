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
  const routes=['/media/','/media/publications/','/media/conversations/','/media/articles/industrie/ind-c1-cst-01-brouillon/'];
  for(const width of [768,1024,1440]){
    const page=await browser.newPage({viewport:{width,height:900}});
    const errors=[],issues=[],measurements=[];page.on('pageerror',e=>errors.push(e.message));
    for(const route of routes){
      await page.goto(base+route);await page.evaluate(()=>document.fonts.ready);
      const nav=page.locator('#press-main-navigation');
      const summaries=nav.locator(':scope > details > summary');
      assert.equal(await summaries.count(),3);
      for(let i=0;i<3;i++){
        const summary=summaries.nth(i),name=(await summary.textContent()).trim();
        try{
          await nav.locator(':scope > details[open]').evaluateAll(els=>els.forEach(el=>el.open=false));
          await summary.click();
          const panel=nav.locator(':scope > details[open] > .press-dropdown-content');
          assert.equal(await panel.count(),1);
          await panel.waitFor({state:'visible'});
          const box=await panel.boundingBox();
          const rect=await panel.evaluate(el=>{
            const header=document.getElementById('press-site-header').getBoundingClientRect();
            const groups=el.querySelector('.press-cycle-groups');
            return {clientWidth:el.clientWidth,scrollWidth:el.scrollWidth,viewport:innerWidth,offsetParent:el.offsetParent?.id||el.offsetParent?.className||null,headerCenter:header.left+header.width/2,navPosition:getComputedStyle(document.getElementById('press-main-navigation')).position,columns:groups?getComputedStyle(groups).gridTemplateColumns:null};
          });
          measurements.push({route,name,box,...rect});
          if(route==='/media/')await page.screenshot({path:'recette-v9/menu-'+width+'-'+i+'.png'});
          assert(box&&box.x>=-1&&box.x+box.width<=width+1,'Menu déborde '+JSON.stringify(box));
          assert(rect.scrollWidth<=rect.clientWidth+1,'Débordement interne '+JSON.stringify(rect));
          assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Débordement de page');
          if(i===1){
            const expectedWidth=Math.min(980,width-64);
            assert(Math.abs(box.width-expectedWidth)<=2,'Largeur Explorer incorrecte : '+box.width+' attendue '+expectedWidth);
            assert(Math.abs(box.x+box.width/2-rect.headerCenter)<=2,'Explorer non centré sur le header '+JSON.stringify({box,rect}));
            assert.equal(rect.offsetParent,'press-site-header','Référentiel de positionnement Explorer incorrect');
            assert.equal(rect.navPosition,'static','Barre de navigation encore positionnée');
            const columns=rect.columns?.split(/\s+/).map(parseFloat)??[];
            assert(columns.length===3&&columns.every(w=>w>=180),'Colonnes sectorielles trop étroites '+rect.columns);
            const family=panel.locator('.press-cycle-family').first();
            await family.locator('summary').click();
            assert(await family.evaluate(el=>el.open),'Famille non ouverte');
            assert(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Famille ouverte déborde');
            if(route==='/media/')await page.screenshot({path:'recette-v9/explorer-famille-'+width+'.png'});
          }
          await panel.locator('a').first().focus();
          await page.keyboard.press('Escape');
          assert.equal(await nav.locator(':scope > details[open]').count(),0);
          assert(await summary.evaluate(el=>document.activeElement===el),'Focus fermeture');
        }catch(e){issues.push(route+' '+name+': '+e.message);}
      }
    }
    results.push({width,issues,errors,measurements});
    console.log(JSON.stringify(results.at(-1)));
    await page.close();
  }
}finally{
  fs.writeFileSync('recette-v9/resultats-desktop.json',JSON.stringify(results,null,2));
  if(browser)await browser.close();server.kill();
}
assert(results.length===3&&results.every(r=>!r.issues.length&&!r.errors.length),'Recette 1E.1 : anomalies, voir résultats');
