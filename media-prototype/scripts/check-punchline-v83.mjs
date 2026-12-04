import fs from 'node:fs';
import assert from 'node:assert/strict';
const corpus=JSON.parse(fs.readFileSync('../content/punchlines/preprod.json','utf8')).items;
const source=fs.readFileSync('src/lib/punchline-identities.ts','utf8');
const ids=JSON.parse(source.match(/permanentIds: Record<string,string> = (\{[\s\S]*?\});/)[1]);
assert.equal(Object.keys(ids).length,corpus.length);
assert.equal(new Set(Object.values(ids)).size,corpus.length);
const read=route=>fs.readFileSync('dist'+route+'index.html','utf8');
const catalogue=read('/media/punchlines/');
const tags=[...catalogue.matchAll(/<article\b[^>]*data-punchline="[^"]+"[^>]*>/g)].map(m=>{const attr=k=>m[0].match(new RegExp(k+'="([^"]*)"'))?.[1];return {key:attr('data-punchline'),id:attr('data-permanent-id'),source:attr('data-article-id')};});
assert.equal(tags.length,corpus.length);
assert.equal(new Set(tags.map(x=>x.key)).size,corpus.length);
for(const p of corpus){
 const id=ids[p.key];assert(id&&/^p\d+$/.test(id),'Identifiant absent : '+p.key);
 assert(tags.some(t=>t.key===p.key&&t.id===id&&t.source===p.articleId),'Identité de carte incorrecte');
 const html=read('/media/punchlines/'+id+'/');
 assert(html.includes('name="robots" content="noindex,nofollow"'),'Indexation interdite');
 assert(html.includes('data-permanent-id="'+id+'"'),'Identifiant absent du permalien');
 assert(html.includes('data-punchline="'+p.key+'"'),'Pensée incorrecte sur le permalien');
 assert(html.includes('href="/media/punchlines/recueils/'+p.articleId+'/"'),'Recueil absent du permalien');
}
for(const articleId of new Set(corpus.map(p=>p.articleId))){
 const html=read('/media/punchlines/recueils/'+articleId+'/');
 assert(html.includes('name="robots" content="noindex,nofollow"'),'Indexation interdite');
 assert.deepEqual([...html.matchAll(/data-punchline="([^"]+)"/g)].map(m=>m[1]).sort(),corpus.filter(p=>p.articleId===articleId).map(p=>p.key).sort(),'Contenu du recueil incorrect');
 assert(html.includes('href="/media/articles/'+articleId+'/"'),'Article source absent');
}
for(const mode of ['discover','explore','collections'])assert(catalogue.includes('data-pl83-mode="'+mode+'"'),'Mode absent');
for(const facet of ['author','sector','subject','perspective'])assert(catalogue.includes('data-facet-key="'+facet+'"'),'Facette absente');
for(const action of ['copy','share','save'])assert(catalogue.includes('data-pl83-action="'+action+'"'),'Commande absente');
assert(catalogue.includes('id="pl83-more"'),'Chargement progressif absent');
assert(catalogue.includes('name="sda-punchline-revision" content="ux-v8.3"'),'Révision absente');
console.log('V8.3 : '+corpus.length+' identifiants et permaliens, '+new Set(corpus.map(p=>p.articleId)).size+' recueils, trois modes et garde-fous de diffusion.');

 // Chaque page possède des ancres permanentes, et seulement les alias historiques univoques localement.
 const legacy=p=>p.author.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-'+p.key.split('|').at(-1)?.toLowerCase();
 function checkAnchors(html,entries,route){
  const count=new Map();for(const p of entries){const a=legacy(p);count.set(a,(count.get(a)??0)+1);}
  const occurrences=new Map();for(const m of html.matchAll(/\sid="([^"]+)"/g))occurrences.set(m[1],(occurrences.get(m[1])??0)+1);
  const cards=[...html.matchAll(/<article\b[^>]*data-punchline="[^"]+"[^>]*>/g)].map(m=>{const attr=k=>m[0].match(new RegExp('(?:^|\\s)'+k+'="([^"]*)"'))?.[1];return {key:attr('data-punchline'),id:attr('id'),alias:attr('data-legacy-anchor')};});
  const byKey=new Map(cards.map(c=>[c.key,c]));
  assert.equal(cards.length,entries.length,'Nombre de cartes: '+route);
  assert.equal(byKey.size,entries.length,'Clés dupliquées: '+route);
  for(const p of entries){
   const c=byKey.get(p.key),id=ids[p.key],alias=legacy(p);
   assert.equal(c?.id,id,'Ancre permanente incorrecte: '+route+' '+p.key);
   assert.equal(occurrences.get(id),1,'Ancre permanente non unique: '+route+' '+id);
   if(count.get(alias)===1){assert.equal(c?.alias,alias,'Alias historique perdu: '+route+' '+alias);assert.equal(occurrences.get(alias),1,'Alias historique non unique: '+route+' '+alias);}
   else{assert.equal(c?.alias,undefined,'Alias ambigu actif: '+route+' '+alias);assert.equal(occurrences.get(alias)??0,0,'Alias ambigu présent: '+route+' '+alias);}
  }
 }
 checkAnchors(catalogue,corpus,'catalogue');
 for(const p of corpus)checkAnchors(read('/media/punchlines/'+ids[p.key]+'/'),[p],ids[p.key]);
 for(const articleId of new Set(corpus.map(p=>p.articleId)))checkAnchors(read('/media/punchlines/recueils/'+articleId+'/'),corpus.filter(p=>p.articleId===articleId),articleId);
 console.log('Ancres : 674 permaliens, catalogue et 35 recueils ; alias historiques univoques préservés.');

 // Contrat de présentation commun : titre unique, contexte, récit, recueil, permalien.
 function checkCardOrder(html,expected,route){
  const cards=[...html.matchAll(/<article\b[^>]*data-card-revision="ux-punchline-v1"[^>]*>([\s\S]*?)<\/article>/g)];
  assert(cards.length,'Composant harmonisé absent : '+route);
  for(const [,body] of cards){
   assert.equal([...body.matchAll(/class="pl83-label pl83-format">PUNCHLINE<\/p>/g)].length,1,'Intitulé PUNCHLINE : '+route);
   const steps=[...body.matchAll(/data-context-step="([^"]+)"/g)].map(m=>m[1]);
   assert.deepEqual(steps,expected,'Ordre ou redondance de l’extension : '+route);
  }
 }
 checkCardOrder(catalogue,['context','article','collection','permalink'],'catalogue');
 for(const p of corpus)checkCardOrder(read('/media/punchlines/'+ids[p.key]+'/'),['context','article','collection'],ids[p.key]);
 for(const articleId of new Set(corpus.map(p=>p.articleId)))checkCardOrder(read('/media/punchlines/recueils/'+articleId+'/'),['context','article','permalink'],articleId);
 console.log('Présentation commune : intitulé PUNCHLINE et ordre contextuel vérifiés sur le catalogue, les 674 permaliens et les 35 recueils.');
