import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright';
const base='http://127.0.0.1:4321';
const publicBase='https://ux-v7.enplateau-site.pages.dev';
const id='mobilites/mob-c2-u3-tec-02-vincent-roulemapoule';
const article='/media/articles/'+id+'/';
const collection='/media/punchlines/recueils/'+id+'/';
const server=spawn(process.execPath,['node_modules/astro/astro.js','preview','--host','127.0.0.1','--port','4321'],{stdio:'ignore'});
let browser;
try{
 let ready=false;
 for(let i=0;i<60&&!ready;i++){try{ready=(await fetch(base+'/media/')).ok;}catch{}if(!ready)await new Promise(r=>setTimeout(r,250));}
 assert(ready,'Serveur local indisponible');
 browser=await chromium.launch();
 for(const width of [320,393,768,1440]){
  const page=await browser.newPage({viewport:{width,height:900}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const open=async path=>{assert((await page.goto(base+path)).ok(),path);await page.evaluate(()=>document.fonts.ready);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement '+path+' '+width);};
  await open('/media/');
  assert.equal(await page.locator('meta[name="sda-ux-revision"]').getAttribute('content'),'v9-paquet5.2');
  assert.equal(await page.locator('main [data-ux7-card="lead"]').count(),1);
  assert.equal(await page.locator('main [data-home-sector]').count(),20);
  await open(article);
  assert.equal(await page.locator('h1').innerText(),'Des voitures partout. Et des gens qui ne peuvent pas se déplacer.');
  assert.equal(await page.locator('article [data-grand-turn]').count(),245);
  assert.equal(await page.locator('article [data-grand-continuation]').count(),1);
  assert.equal(await page.locator('article h2').count(),13);
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),publicBase+article);
  assert.equal(await page.locator('meta[name="robots"]').getAttribute('content'),'noindex,nofollow');
  const bibliography=page.locator('section[aria-labelledby="ge-sources"] details');
  await bibliography.locator('summary').click();
  assert.equal(await page.locator('[data-frozen-bibliography] > :is(p,h3)').count(),21);
  assert(await page.locator('[data-frozen-bibliography]').isVisible());
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Bibliographie débordante');
  assert(await page.locator('a[href="'+collection+'"]').count()>0,'Recueil inaccessible');
  await open(collection);
  assert((await page.locator('main').innerText()).includes('18 pensées · 6 signatures'));
  assert(await page.locator('a[href="'+article+'"]').count()>0,'Retour au Décryptage absent');
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),publicBase+collection);
  for(const path of ['/media/cycles/mobilites/','/media/cycles/mobilites/conversations/C2/','/media/cycles/mobilites/contextes/C2-U3/','/media/lectures/technologie-innovation/','/media/auteurs/oscar-sansfroid/']){
   await open(path);assert(await page.locator('a[href="'+article+'"]').count()>0,'Article absent '+path);
  }
  const pet='/media/articles/sante/san-c5-u1-dro-01-etienne-petimplon/';
  await open(pet);
  assert.equal(await page.locator('h1').innerText(),"Vous êtes sûr que quelqu'un s'en occupe ?");
  assert.equal(await page.locator('article [data-explicit-turn]').count(),49);
  assert.equal(await page.locator('article h2').count(),6);
  for(const [name,n] of Object.entries({"Lola Genzed":18,"Étienne Petimplon":22,"Nadia Angaj":4,"Julien Fricomlère":1,"Nicolas Planningue":4}))assert.equal(await page.locator('article [data-explicit-speaker="'+name+'"]').count(),n);
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),publicBase+pet);
  assert.equal(await page.locator('meta[name="robots"]').getAttribute('content'),'noindex,nofollow');
  const petRefs=page.locator('section[aria-labelledby="pe-sources"] details');
  await petRefs.locator('summary').click();
  assert.equal(await petRefs.locator('a').count(),7);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Repères documentaires débordants');
  assert.equal(await page.locator('a[href="/media/punchlines/recueils/sante/san-c5-u1-dro-01-etienne-petimplon/"]').count(),0);
  assert(!(await page.locator('main').innerText()).includes('Note interne — hors publication'));
  for(const p of ['/media/cycles/sante/','/media/cycles/sante/conversations/C5/','/media/cycles/sante/contextes/C5-U1/','/media/lectures/droit-regulation/','/media/auteurs/lola-genzed/']){await open(p);assert(await page.locator('a[href="'+pet+'"]').count()>0,'Interview absente '+p);}
  console.log('SAN DRO : '+width+' px — cinq voix, 49 répliques, 6 H2, 7 liens, parcours et absence de recueil vérifiés.');
  for(const s of [{"id":"sante/san-c5-u1-str-01-helene-hefecilos","title":"Un hôpital peut aller mieux sans que son territoire aille mieux.","turns":191,"cont":0,"h2":7,"links":11,"cycle":"sante","conv":"C5","ctx":"C5-U1","persp":"strategie-gouvernance","author":"thierry-chmonfils"},{"id":"industrie/ind-c1-cst-tec-02-benoit-cadenciel","title":"Une usine peut manquer de capacité sans manquer de machines.","turns":156,"cont":5,"h2":6,"links":4,"cycle":"industrie","conv":"C1","ctx":"CST","persp":"technologie-innovation","author":"lola-genzed"},{"id":"industrie/ind-c1-cst-fin-02-mathieu-fondroulant","title":"Une entreprise peut avoir besoin d'argent sans avoir besoin de n'importe quel argent.","turns":198,"cont":0,"h2":7,"links":13,"cycle":"industrie","conv":"C1","ctx":"CST","persp":"finance-investissement","author":"emma-santhune"},{"id":"sante/san-c5-u1-tec-eric-sanschaine-perspective","title":"En 2040, les hôpitaux pourront-ils encore changer de logiciel ?","turns":56,"cont":0,"h2":3,"links":2,"cycle":"sante","conv":"C5","ctx":"C5-U1","persp":"technologie-innovation","author":"winnie-bouba"},{"id":"mobilites/mob-c2-u3-tec-vincent-roulemapoule-benchmark","title":"Peut-on importer une solution de mobilité sans importer les gens qui la font fonctionner ?","turns":53,"cont":0,"h2":5,"links":8,"cycle":"mobilites","conv":"C2","ctx":"C2-U3","persp":"technologie-innovation","author":"oscar-sansfroid"},{"id":"mobilites/mob-c2-u3-tec-vincent-roulemapoule-perspective","title":"En 2040, votre GPS vous demandera-t-il de prendre un passager ?","turns":53,"cont":0,"h2":4,"links":6,"cycle":"mobilites","conv":"C2","ctx":"C2-U3","persp":"technologie-innovation","author":"oscar-sansfroid"},{"id":"industrie/ind-c1-cst-fin-mathieu-fondroulant-benchmark","title":"Les usines n'empruntent pas toutes le même argent.","turns":51,"cont":0,"h2":5,"links":7,"cycle":"industrie","conv":"C1","ctx":"CST","persp":"finance-investissement","author":"emma-santhune"},{"id":"industrie/ind-c1-cst-fin-mathieu-fondroulant-perspective","title":"En 2040, qui prêtera de l'argent à une usine qui n'a pas encore commencé à produire ?","turns":45,"cont":0,"h2":4,"links":4,"cycle":"industrie","conv":"C1","ctx":"CST","persp":"finance-investissement","author":"emma-santhune"},{"id":"industrie/ind-c1-cst-tec-benoit-cadenciel-benchmark","title":"Une usine allemande et une usine française ont-elles vraiment besoin des mêmes robots ?","turns":32,"cont":0,"h2":3,"links":4,"cycle":"industrie","conv":"C1","ctx":"CST","persp":"technologie-innovation","author":"lola-genzed"},{"id":"industrie/ind-c1-cst-tec-benoit-cadenciel-perspective","title":"En 2040, faudra-t-il pouvoir modifier une usine aussi facilement qu'un dessin ?","turns":34,"cont":0,"h2":3,"links":5,"cycle":"industrie","conv":"C1","ctx":"CST","persp":"technologie-innovation","author":"lola-genzed"},{"id":"sante/san-c5-u1-str-helene-hefecilos-benchmark","title":"Peut-on rapporter d'Angleterre une organisation des soins à domicile ?","turns":55,"cont":0,"h2":4,"links":11,"cycle":"sante","conv":"C5","ctx":"C5-U1","persp":"strategie-gouvernance","author":"thierry-chmonfils"},{"id":"sante/san-c5-u1-str-helene-hefecilos-perspective","title":"En 2040, faudra-t-il encore un hôpital près de chez soi ?","turns":49,"cont":0,"h2":3,"links":12,"cycle":"sante","conv":"C5","ctx":"C5-U1","persp":"strategie-gouvernance","author":"thierry-chmonfils"},{"id":"industrie/ind-c4-rss-ter-philippe-lardelaguere-benchmark","title":"Le paradis des industriels existe-t-il quelque part ?","turns":54,"cont":2,"h2":3,"links":10,"cycle":"industrie","conv":"C4","ctx":"RSS","persp":"territoires-politiques-publiques","author":"lola-genzed"},{"id":"industrie/ind-c4-rss-ter-philippe-lardelaguere-perspective","title":"En 2035, qu'est-ce qui fera encore la différence entre deux territoires industriels ?","turns":56,"cont":1,"h2":4,"links":5,"cycle":"industrie","conv":"C4","ctx":"RSS","persp":"territoires-politiques-publiques","author":"lola-genzed"},{"id":"culture-medias/cul-c5-u2-fin-caroline-guicheton-benchmark","title":"Pourquoi les Anglais plafonnent-ils certains billets que les Américains font varier ?","turns":64,"cont":0,"h2":3,"links":11,"cycle":"culture-medias","conv":"C5","ctx":"C5-U2","persp":"finance-investissement","author":"lola-genzed"},{"id":"culture-medias/cul-c5-u2-fin-caroline-guicheton-perspective","title":"En 2035, qui décidera du prix de votre place au stade ?","turns":53,"cont":0,"h2":4,"links":4,"cycle":"culture-medias","conv":"C5","ctx":"C5-U2","persp":"finance-investissement","author":"lola-genzed"}]){
   const route='/media/articles/'+s.id+'/';
   await open(route);
   assert.equal(await page.locator('h1').innerText(),s.title);
   assert.equal(await page.locator('article [data-grand-turn]').count(),s.turns);
   assert.equal(await page.locator('article [data-grand-continuation]').count(),s.cont);
   assert.equal(await page.locator('article h2').count(),s.h2);
   assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),publicBase+route);
   assert.equal(await page.locator('meta[name="robots"]').getAttribute('content'),'noindex,nofollow');
   const refs=page.locator('section[aria-labelledby="ge-sources"] details');
   await refs.locator('summary').click();
   assert.equal(await refs.locator('a').count(),s.links);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Bibliographie débordante '+s.id);
   assert.equal(await page.locator('a[href="/media/punchlines/recueils/'+s.id+'/"]').count(),0);
   for(const p of ['/media/cycles/'+s.cycle+'/','/media/cycles/'+s.cycle+'/conversations/'+s.conv+'/','/media/cycles/'+s.cycle+'/contextes/'+s.ctx+'/','/media/lectures/'+s.persp+'/','/media/auteurs/'+s.author+'/']){
    await open(p);assert(await page.locator('a[href="'+route+'"]').count()>0,'Décryptage absent '+p+' '+s.id);
   }
   console.log('Décryptage : '+s.id+' '+width+' px — texte, dialogues, références et parcours conformes ; aucun recueil.');
  }
  const rc='/media/articles/industrie/ind-c1-cst-regard-croise-01-brouillon/';
  await open(rc);
  assert.equal(await page.locator('h1').innerText(),"Une usine peut prendre cinq bonnes décisions et faire un mauvais choix.");
  assert.equal(await page.locator('p.lead').innerText(),"Lorsque les commandes augmentent plus vite que les moyens de les exécuter, chaque direction peut défendre une décision parfaitement rationnelle. Reste à savoir si l'entreprise peut les mettre en œuvre ensemble, qui devra attendre et qui supportera le coût de cette croissance.");
  const rcStory=page.locator('article.article[aria-label="Texte intégral"][data-article-id="industrie/ind-c1-cst-regard-croise-01-brouillon"]');
  assert.equal(await rcStory.count(),1,'Corps intégral unique');
  const rcStructure=await rcStory.evaluate(n=>Array.from(n.children).map(e=>[e.tagName,e.className,e.textContent.trim().slice(0,100)]));
  console.log('RC DOM structure : '+JSON.stringify(rcStructure.filter(x=>!['P','H2','H3'].includes(x[0]))));
  const rcBlocks=await rcStory.locator(':scope > p, :scope > h2, :scope > h3').evaluateAll(nodes=>nodes.map(n=>[n.tagName.toLowerCase(),n.textContent.trim().replace(/’/g,"'")]));
  const rcLinks=await rcStory.locator(':scope > p a[href], :scope > h2 a[href], :scope > h3 a[href]').evaluateAll(nodes=>nodes.map(n=>[n.textContent.trim().replace(/’/g,"'"),n.getAttribute('href')]));
  const fp=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return h.toString(16).padStart(8,'0')};
  assert.equal(rcBlocks.length,125,JSON.stringify(rcStructure));
  assert.equal(fp(JSON.stringify(rcBlocks)),'2d172402','Texte DOM divergent');
  assert.equal(fp(JSON.stringify(rcLinks)),'42aba3f8','Liens DOM divergents');
  assert.equal(await rcStory.locator(':scope > p a[href], :scope > h2 a[href], :scope > h3 a[href]').count(),61);
  assert.equal(await rcStory.locator(':scope > h2, :scope > h3').count(),10);
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),publicBase+rc);
  assert.equal(await page.locator('meta[name="robots"]').getAttribute('content'),'noindex,nofollow');
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Regard croisé débordant');
  for(const p of ['/media/','/media/publications/','/media/regards-croises/','/media/cycles/industrie/','/media/cycles/industrie/conversations/C1/','/media/cycles/industrie/contextes/CST/']){
   await open(p);
   const dynamicHome=p==='/media/' && await page.locator('main [data-home-conversation-state]').count()>0;
   if(dynamicHome){
    const selected=page.locator('main [data-home-content-kind="article"][data-home-content-id="industrie/ind-c1-cst-regard-croise-01-brouillon"]');
    if(await selected.count()>0)assert(await selected.locator('a[href="'+rc+'"]').count()>0,'Lien du Regard croisé sélectionné absent');
   }else assert(await page.locator('a[href="'+rc+'"]').count()>0,'Regard croisé absent '+p);
  }
  console.log('RC Industrie V4.1 : '+width+' px — 125 blocs, 61 hyperliens, 10 intertitres, navigation et non-indexation conformes.');
  assert.deepEqual(errors,[],'Erreurs navigateur '+width);
  console.log('MOB : '+width+' px — accueil 5.2, article, 245 prises de parole, 1 continuation, 13 H2, bibliographie, recueil et parcours conformes.');
  await page.close();
 }
}finally{await browser?.close();server.kill();}
