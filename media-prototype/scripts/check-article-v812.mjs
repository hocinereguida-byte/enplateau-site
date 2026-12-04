import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
const root='dist/media/articles';
const visit=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?visit(path.join(d,e.name)):e.name==='index.html'?[path.join(d,e.name)]:[]);
const corpus=JSON.parse(fs.readFileSync('../content/punchlines/preprod.json','utf8')).items;
const files=visit(root);assert(files.length>0);
for(const file of files){const h=fs.readFileSync(file,'utf8');
assert(h.includes('name="sda-article-ux-revision" content="ux-v8.12"'),file);
assert(/<div class="reading-stage"><dialog[\s\S]*?<section class="reading-pilot"[\s\S]*?<article\b[^>]*data-article-id=[\s\S]*?<\/article><\/div>/.test(h),'Périmètre lecture : '+file);
const rec=[...h.matchAll(/<a href="([^"]+)" class="recommendation-card"/g)].map(m=>m[1]);assert(rec.length<=5);assert.equal(rec.length,new Set(rec).size);
const thought=h.match(/data-article-thought="([^"]+)" data-thought-source="([^"]+)"/);if(thought)assert(corpus.some(p=>p.key===thought[1]&&p.articleId===thought[2]),file);
assert(h.includes('class="ar812-explore"'),file);
if(h.includes('class="panel ar812-documentation"'))assert(/class="panel ar812-documentation"[\s\S]*?<details><summary>Consulter les \d+ sources/.test(h),file);
}
console.log('V8.12 : '+files.length+' pages articles ; périmètre de lecture, pensées et recommandations contrôlés.');

 // Contrat UX commun, sans modification du manuscrit ni de la sélection éditoriale.
 let harmonised=0,own=0,related=0;
 for(const file of files){
  const html=fs.readFileSync(file,'utf8');
  const current=file.replace(/^dist\/media\/articles\//,'').replace(/\/index\.html$/,'');
  const selected=html.match(/data-article-thought="([^"]+)" data-thought-source="([^"]+)"/);
  const cards=[...html.matchAll(/<article\b[^>]*data-card-revision="ux-punchline-v1"[^>]*>([\s\S]*?)<\/article>/g)];
  assert.equal(cards.length,selected?1:0,'Nombre de cartes Punchline : '+file);
  if(!selected)continue;
  const [,key,source]=selected;
  const [tag,body]=cards[0];
  assert(tag.includes('data-punchline="'+key+'"'),'Identité : '+file);
  assert(body.includes('class="pl83-label pl83-format">PUNCHLINE</p>'));
  const steps=[...body.matchAll(/data-context-step="([^"]+)"/g)].map(m=>m[1]);
  const expected=source===current?['collection','permalink']:['context','article','collection','permalink'];
  // Pour une source du même secteur, sujet et perspective, le contexte complémentaire est vide.
  assert.deepEqual(steps.filter(s=>s!=='context'),expected.filter(s=>s!=='context'));
  assert.equal(new Set(steps).size,steps.length);
  assert(!body.includes('href="/media/articles/'+current+'/"'),'Lien vers soi-même : '+file);
  assert(body.includes('href="/media/punchlines/recueils/'+source+'/"'),'Recueil absent');
  assert(body.includes('Les signatures du recueil'),'Contributeurs absents');
  assert(html.includes('id="pl83-toast"'),'Actions absentes');
  if(source===current){assert(body.includes('Associée à cet article'));own++;}
  else{assert(body.includes('Éclairage issu d’un autre article de la même perspective'));assert(body.includes('href="/media/articles/'+source+'/"'));related++;}
  harmonised++;
 }
 assert.equal(own,new Set(corpus.map(p=>p.articleId)).size,'Tous les articles avec recueil doivent conserver leur bloc');
 console.log('Articles : '+harmonised+' cartes communes ('+own+' associées, '+related+' complémentaires), liens et signatures vérifiés.');
