import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const server=spawn(process.execPath,['node_modules/astro/astro.js','preview','--host','127.0.0.1','--port','4321'],{stdio:'ignore'});
const base='http://127.0.0.1:4321',pilot='/media/articles/culture-medias/cul-c5-u2-fin-01-caroline-guicheton/',control='/media/publications/';
let browser;
try{
 for(let i=0;i<60;i++){try{if((await fetch(base+pilot)).ok)break;}catch{}await new Promise(r=>setTimeout(r,500));}
 browser=await chromium.launch({headless:true});
 for(const viewport of [{width:390,height:844},{width:1440,height:900}]){
  const page=await browser.newPage({viewport});let errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+pilot);await page.locator('[data-reading-pilot][data-ready]').waitFor({timeout:8000}).catch(async e=>{throw Error('Initialisation du pilote : '+JSON.stringify({errors,html:await page.locator('[data-reading-pilot]').count(),url:page.url()})+' ; '+e.message)});await page.evaluate(()=>document.fonts.ready);assert.equal(await page.locator('[data-reading-return]').isVisible(),false);assert.equal(await page.locator('[data-reading-pilot] [data-reading-resume]').count(),0);
  assert.equal(await page.locator('article h2').count(),8);assert.equal(await page.locator('article [data-grand-turn]').count(),242);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Débordement horizontal');
  await page.locator('[data-reading-pilot] summary').click();await page.locator('[data-reading-pilot] nav a').nth(3).click();
  await page.waitForFunction(()=>Number(document.querySelector('[role=progressbar]').getAttribute('aria-valuenow'))>5);
  await page.waitForTimeout(700);
  const design=await page.evaluate(()=>{const root=document.querySelector('[data-reading-pilot]'),header=document.getElementById('press-site-header');return {headerPosition:getComputedStyle(header).position,headerBottom:header.getBoundingClientRect().bottom,toolbarPosition:getComputedStyle(root).position,toolbarTop:root.getBoundingClientRect().top,background:getComputedStyle(root).backgroundColor,foreground:getComputedStyle(root).color};});
  assert.equal(design.headerPosition,'relative');
  assert(design.headerBottom<=1,'En-tête encore visible au milieu de l’entretien');
  assert.equal(design.toolbarPosition,'sticky');
  assert(Math.abs(design.toolbarTop)<=2,'Bandeau pas en haut du viewport');
  assert.equal(design.background,'rgb(20, 43, 57)');
  assert.equal(design.foreground,'rgb(255, 255, 255)');
  await page.locator('[data-reading-pilot] summary').click();
  const menu=await page.locator('[data-reading-pilot] nav ul').evaluate(el=>({bg:getComputedStyle(el).backgroundColor,rect:el.getBoundingClientRect().toJSON(),w:innerWidth}));
  assert.equal(menu.bg,'rgb(255, 255, 255)');
  assert(menu.rect.left>=0&&menu.rect.right<=menu.w+1,'Sommaire déborde');
  const veil=page.locator('[data-reading-backdrop]');await veil.waitFor({state:'visible',timeout:3000});assert.equal(await veil.evaluate(el=>getComputedStyle(el).backgroundColor),'rgba(10, 18, 24, 0.55)');
  await page.keyboard.press('Escape');assert.equal(await veil.isVisible(),false);
  await page.locator('[data-reading-pilot] summary').click();await veil.waitFor({state:'visible',timeout:3000});await veil.click({position:{x:4,y:viewport.height-5}});assert.equal(await veil.isVisible(),false);
  await page.evaluate(()=>window.scrollBy({top:200,behavior:'instant'}));await page.waitForTimeout(700);
  const old=await page.evaluate(()=>Number(document.querySelector('[role=progressbar]').getAttribute('aria-valuenow')));
  assert(old>5&&old<100);
  await page.goto(base+control);assert.equal(await page.locator('[data-reading-pilot]').count(),0);assert.equal(await page.locator('#press-site-header').evaluate(el=>getComputedStyle(el).position),'sticky');
  const storageKey='sda-reading-position:culture-medias/cul-c5-u2-fin-01-caroline-guicheton:V2.5';
  const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),storageKey);assert(saved.index>0&&saved.percent>5);
  await page.goto(base+'/media/');await page.locator('a[href="'+pilot+'"]').first().click();await page.locator('[data-reading-return]').waitFor({state:'visible'});
  assert.deepEqual(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),storageKey),saved,'Position écrasée au retour');
  const modal=page.locator('dialog[data-reading-return]');
  assert(await modal.evaluate(el=>el.matches(':modal')),'Reprise non modale');
  const modalStyle=await modal.evaluate(el=>({bg:getComputedStyle(el).backgroundColor,backdrop:getComputedStyle(el,'::backdrop').backgroundColor,rect:el.getBoundingClientRect().toJSON(),w:innerWidth,h:innerHeight,focus:el.contains(document.activeElement)}));
  assert.equal(modalStyle.bg,'rgb(20, 43, 57)');
  assert.equal(modalStyle.backdrop,'rgba(10, 18, 24, 0.72)');
  assert(Math.abs(modalStyle.rect.left+modalStyle.rect.width/2-modalStyle.w/2)<3&&Math.abs(modalStyle.rect.top+modalStyle.rect.height/2-modalStyle.h/2)<3,'Modale non centrée');
  assert(modalStyle.focus,'Focus hors modale');
  assert.equal(await modal.locator('[data-reading-saved]').textContent(),'Vous avez déjà parcouru '+saved.percent+' % de cet entretien.');
  assert.equal(await modal.locator('#pilot-return-note').textContent(),'Vous pouvez quitter l’article et reprendre votre lecture plus tard.');
  await page.keyboard.press('Escape');await modal.waitFor({state:'hidden'});
  assert.deepEqual(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),storageKey),saved,'Échap efface la position');
  await page.goto(base+pilot);await modal.waitFor({state:'visible'});
  assert.equal(await page.locator('[data-reading-resume]').textContent(),'Continuer ma lecture');
  await page.locator('[data-reading-resume]').click();
  await page.waitForFunction(n=>Math.abs(Number(document.querySelector('[role=progressbar]').getAttribute('aria-valuenow'))-n)<=2,old);
  await page.waitForTimeout(500);
  const resumed=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),storageKey);assert(Math.abs(resumed.index-saved.index)<=1,'Paragraphe de reprise différent');
  assert.equal(await page.locator('[data-reading-return]').isVisible(),false);
  await page.goto(base+pilot);await page.locator('[data-reading-return]').waitFor({state:'visible'});await page.locator('[data-reading-restart]').click();await page.waitForTimeout(250);
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),storageKey),null);assert.equal(await page.evaluate(()=>scrollY),0);assert.equal(await page.locator('[data-reading-return]').isVisible(),false);
  assert.equal(errors.length,0,errors.join('; '));
  console.log('UX V6 parcours Caroline '+viewport.width+'×'+viewport.height+' : sommaire, progression, reprise locale, texte et témoin vérifiés.');
  await page.close();
 }
 // Verify every current article on mobile, and every format plus navigation on desktop.
 const fs=await import('node:fs'),path=await import('node:path');
 const visit=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?visit(path.join(dir,e.name)):e.name==='index.html'?[path.join(dir,e.name)]:[]);
 const routes=visit('dist/media/articles').map(f=>'/'+f.replace(/^dist\//,'').replace(/index\.html$/,''));
 const representatives=new Map(),types={};let noToc=0;
 const catalogues=['/media/','/media/publications/','/media/lectures/','/media/conversations/','/media/cycles/','/media/scenes/','/media/regards-croises/','/media/lectures/finance-investissement/','/media/cycles/industrie/','/media/cycles/industrie/conversations/C1/'];
 for(const viewport of [{width:390,height:844},{width:1440,height:900}]){
  const page=await browser.newPage({viewport});let errors=[];page.on('pageerror',e=>errors.push(e.message));
  const sample=viewport.width===390?routes:[...representatives.values()];
  for(const url of sample){
   await page.goto(base+url);await page.locator('[data-reading-pilot][data-ready]').waitFor({timeout:8000});
   const info=await page.evaluate(()=>{
    const root=document.querySelector('[data-reading-pilot]'),article=document.querySelector('article[data-article-id]'),header=document.getElementById('press-site-header'),nav=root.querySelector('nav');
    const headings=Array.from(article.querySelectorAll('h2,h3')).filter(h=>h.textContent.trim()&&h.getClientRects().length);
    const links=Array.from(nav.querySelectorAll('a[href^="#"]'));
    return {format:article.dataset.editorialFormat,id:article.dataset.articleId,key:root.dataset.readingKey,kind:root.dataset.readingKind,header:getComputedStyle(header).position,bar:getComputedStyle(root).position,headings:headings.length,links:links.length,visible:!nav.hidden,targets:links.every(a=>article.contains(document.getElementById(decodeURIComponent(a.hash.slice(1))))),modal:document.querySelector('[data-reading-return]').open};
   });
   assert.equal(info.header,'relative',url);assert.equal(info.bar,'sticky',url);assert(info.key.startsWith(info.id+':'),url);
   assert.equal(info.kind,info.format.includes('entretien')?'entretien':'article',url);
   assert(info.targets&&info.links===info.headings&&info.visible===(info.links>0),url+' '+JSON.stringify(info));
   assert(!info.modal,'Première visite : popup intempestif '+url);
   if(viewport.width===390){types[info.format]=(types[info.format]??0)+1;if(!info.visible)noToc++;if(!representatives.has(info.format))representatives.set(info.format,url);}
  }
  for(const url of catalogues){await page.goto(base+url);assert.equal(await page.locator('[data-reading-pilot]').count(),0,url);assert.equal(await page.locator('#press-site-header').evaluate(el=>getComputedStyle(el).position),'sticky',url);}
  await page.goto(base+'/media/');
  const expected={"strategie-gouvernance":"Stratégie & gouvernance","finance-investissement":"Finance & investissement","droit-regulation":"Droit & régulation","operations-organisation":"Opérations & organisation","technologie-innovation":"Technologie & innovation","ressources-humaines-competences":"Ressources humaines & compétences","energie-ressources":"Énergie & ressources","territoires-politiques-publiques":"Territoires & politiques publiques"};
  if(viewport.width===390)await page.locator('.press-menu-toggle').click();
  const menu=page.locator('#press-site-header details.press-dropdown').filter({has:page.locator('summary').filter({hasText:'Les angles morts'})});
  await menu.locator('summary').first().click();
  const items=menu.locator('a.press-perspective-link');
  assert.equal(await items.count(),8);
  for(const [code,label] of Object.entries(expected)){
   const link=menu.locator('a[href="/media/lectures/'+code+'/"]');
   assert.equal(await link.locator('small').innerText(),label);
   assert(await link.locator('small').isVisible());
   const styles=await link.evaluate(el=>({title:parseFloat(getComputedStyle(el.querySelector('span')).fontSize),detail:parseFloat(getComputedStyle(el.querySelector('small')).fontSize)}));
   assert(styles.detail<styles.title,'Sous-libellé pas plus petit '+code);
  }
  await menu.locator('summary').first().click();
  if(viewport.width===390)await page.locator('.press-menu-toggle').click();
  for(const url of ['/media/','/media/lectures/']){
   await page.goto(base+url);
   for(const [code,label] of Object.entries(expected))assert.equal(await page.locator('main [data-perspective-domain="'+code+'"]').innerText(),label);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Débordement '+url);
  }
  await page.goto(base+'/media/');
  const hierarchy=await page.locator('.sda-v5-family a.sda-taxonomy-pair').evaluateAll(nodes=>nodes.map((el,i)=>{
   const a=el.querySelector('.sda-taxonomy-public-name'),b=el.querySelector('.sda-taxonomy-subtitle'),s=getComputedStyle(a),t=getComputedStyle(b),r=a.getBoundingClientRect(),q=b.getBoundingClientRect(),n=el.nextElementSibling?.querySelector('.sda-taxonomy-public-name');
   return {name:a.textContent,detail:b.textContent,titleSize:parseFloat(s.fontSize),detailSize:parseFloat(t.fontSize),titleWeight:parseInt(s.fontWeight),detailWeight:parseInt(t.fontWeight),titleColor:s.color,detailColor:t.color,within:q.top-r.bottom,between:n?n.getBoundingClientRect().top-q.bottom:null};
  }));
  assert.equal(hierarchy.length,20);
  for(const p of hierarchy){assert(p.titleSize>=p.detailSize*1.3&&p.titleWeight>=600&&p.detailWeight<=400&&p.titleColor!==p.detailColor&&p.within>=0&&p.within<=6&&(p.between===null||p.between>=p.within+10),'Hiérarchie terrain '+JSON.stringify(p));}
  assert(hierarchy.some(p=>p.name==='La pierre et les promesses'&&p.detail==='Immobilier & fabrique des territoires'));
  const perspectiveHierarchy=await page.locator('.sda-v6-perspective-card').evaluateAll(nodes=>nodes.map(el=>{const a=getComputedStyle(el.querySelector('.sda-v6-perspective-title')),b=getComputedStyle(el.querySelector('.sda-taxonomy-subtitle'));return [parseFloat(a.fontSize),parseFloat(b.fontSize),parseInt(a.fontWeight),parseInt(b.fontWeight)];}));
  assert.equal(perspectiveHierarchy.length,8);for(const [a,b,c,d] of perspectiveHierarchy)assert(a>=b*1.3&&c>=600&&d<=400,'Hiérarchie perspective');
  console.log('UX hiérarchie '+viewport.width+'×'+viewport.height+' : 20 paires de terrains et 8 perspectives, tailles, graisses, contraste et regroupement contrôlés.');
  for(const [code,label] of Object.entries(expected)){
   await page.goto(base+'/media/lectures/'+code+'/');
   assert.equal(await page.locator('main [data-perspective-domain="'+code+'"]').innerText(),label);
   assert.equal(await page.locator('#press-site-header').evaluate(el=>getComputedStyle(el).position),'sticky');
  }
  const ministry='/media/articles/action-publique/cmd-naf-14/';
  const bus='/media/articles/mobilites/mob-c2-u3-str-01-michel-geai-de-cabrio/';
  for(const [url,href,kind] of [['/media/lectures/territoires-politiques-publiques/',ministry,'perspective'],['/media/cycles/action-publique/',bus,'cycle']]){
   await page.goto(base+url);
   const item=page.locator('[data-navigation-list="related"][data-navigation-kind="'+kind+'"] [data-navigation-link][href="'+href+'"]');
   assert.equal(await item.count(),1);assert(await item.isVisible());
   assert.equal(await page.locator('[data-navigation-list="primary"] [data-navigation-link][href="'+href+'"]').count(),0);
   assert(await item.locator('xpath=ancestor::article').locator('.sda-related-reason').isVisible());
   const columns=await page.locator('[data-navigation-list="related"]').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length);
   assert.equal(columns,viewport.width===390?1:2);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Débordement '+url);
  }
  await page.goto(base+'/media/publications/?lecture=territoires-politiques-publiques');
  const ministryRow=page.locator('.catalogue-result').filter({has:page.locator('a[href="'+ministry+'"]')});
  assert.equal(await ministryRow.count(),1);assert(await ministryRow.isVisible());assert(await ministryRow.locator('[data-associated-result]').isVisible());
  await page.goto(base+'/media/publications/?cycle=action-publique');
  const busRow=page.locator('.catalogue-result').filter({has:page.locator('a[href="'+bus+'"]')});
  assert.equal(await busRow.count(),1);assert(await busRow.isVisible());assert(await busRow.locator('[data-associated-result]').isVisible());
  await page.locator('#conversation').selectOption('C7');assert(!(await busRow.isVisible()),'Le sujet doit rester rattaché à son terrain propriétaire');
  console.log('Navigation transversale '+viewport.width+'×'+viewport.height+' : groupes, liens, grille et filtres interactifs vérifiés.');
  assert.equal(errors.length,0,errors.join('; '));await page.close();
  console.log('UX taxonomies '+viewport.width+'×'+viewport.height+' : huit perspectives, menu, accueil, annuaire et destinations vérifiés.');
  console.log('UX V6 '+viewport.width+'×'+viewport.height+' : '+sample.length+' articles et '+catalogues.length+' pages de navigation contrôlés.');
 }
 assert.equal(representatives.size,4);console.log('UX V6 formats : '+JSON.stringify(types)+' ; sans sommaire : '+noToc);
}finally{await browser?.close();server.kill();}
