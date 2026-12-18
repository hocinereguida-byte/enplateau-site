import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>fs.readFileSync('dist/media/'+p+'index.html','utf8');
for(const p of ['', 'publications/', 'punchlines/', 'conversations/', 'lectures/', 'auteurs/', 'articles/industrie/ind-c1-cst-01-brouillon/', 'recherche/', 'scenes/', ...['reportages','interviews','decryptages','benchmarks','perspectives'].map(s=>'scenes/'+s+'/')]){
 const html=read(p);
 assert(html.includes('id="ux82-menu"'),'Menu mobile absent : '+p);
 assert(html.includes('aria-controls="ux82-menu"'),'Commande du menu absente : '+p);
 assert(html.includes('href="/media/recherche/"'),'Recherche transversale absente : '+p);
 const menu=html.match(/<dialog\b[^>]*id="ux82-menu"[^>]*>([\s\S]*?)<\/dialog>/)?.[1];
 assert(menu,'Panneau de navigation absent : '+p);
 const panels=[...menu.matchAll(/data-ux82-panel="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(panels.length,10,'Nombre de panneaux inattendu');
 assert.equal(new Set(panels).size,10,'Panneaux manquants ou dupliqués');
 for(const name of ['main','sectors','angles','authors'])assert(panels.includes(name),'Panneau absent : '+name);
 for(const m of menu.matchAll(/data-ux82-go="([^"]+)"/g))assert(panels.includes(m[1]),'Destination interne inconnue : '+m[1]);
 assert.equal([...menu.matchAll(/class="ux82-row ux82-author-row"/g)].length,6);
 assert(!/<img\b/i.test(menu),'Photographie dans le menu');
 const main=menu.match(/<nav\b[^>]*data-ux82-panel="main"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
 assert(main,'Menu principal absent');
 const directLinks=[["/media/scenes/reportages/","Reportages"],["/media/scenes/interviews/","Interviews"],["/media/scenes/decryptages/","Décryptages"],["/media/scenes/benchmarks/","Benchmarks"],["/media/scenes/perspectives/","Perspectives"],["/media/regards-croises/","Le fond du problème"],["/media/punchlines/","Les pensées"],["/media/punchlines/#recueils-title","Les recueils"]];
 for(const [url,label] of directLinks){
  assert(main.includes('href="'+url+'">'+label+'</a>'),'Accès direct mobile absent : '+label);
  assert(html.includes('href="'+url+'"><span class="press-editorial-cycle-name">'+label+'</span>'),'Accès direct ordinateur absent : '+label);
  const [route,anchor]=url.split('#');
  if(anchor)assert(fs.readFileSync('dist'+route+'index.html','utf8').includes('id="'+anchor+'"'),'Ancre absente : '+url);
 }
 assert(main.includes('href="/media/publications/"'),'Toutes les publications absentes');
 assert(!/\b0[123]\s*[—–-]/.test(main),'Numérotation décorative');
 assert(!/class="[^"]*ux82-(?:tile|monograms|initials)\b/.test(menu),'Tuiles ou monogrammes présents');
 assert(main.includes('Conversations nouvelles, en cours et terminées'),'États éditoriaux invisibles');
 assert(main.includes('Huit angles de lecture'),'Confusion entre angles et format Perspectives');
 for(const m of menu.matchAll(/href="(\/media\/[^"]*)"/g)){
  const route=m[1].split(/[?#]/)[0];
  assert(fs.existsSync('dist'+route+'index.html'),'Lien mobile rompu : '+route);
 }
}
const search=read('recherche/');
assert(search.includes('name="robots" content="noindex,nofollow"'),'Indexation interdite');
const items=[...search.matchAll(/data-search-entry="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(items).size,items.length,'Résultats dupliqués');
for(const type of ['article','punchline','recueil','sujet','auteur']){
 assert(items.some(x=>x.startsWith(type+'|')),'Catégorie absente : '+type);
 assert(search.includes('data-search-kind="'+type+'"'),'Filtre absent : '+type);
}
const corpus=JSON.parse(fs.readFileSync('../content/punchlines/preprod.json','utf8')).items;
assert.equal(items.filter(x=>x.startsWith('punchline|')).length,corpus.length,'Corpus Punchlines incomplet');
assert.equal(items.filter(x=>x.startsWith('recueil|')).length,new Set(corpus.map(x=>x.articleId)).size,'Recueils incomplets');
assert.equal(items.filter(x=>x.startsWith('auteur|')).length,6);
assert(!read('conversations/').includes('id="conversation-search"'),'Filtre sectoriel historique altéré');
console.log('Menu compact : cinq pages de format dédiées sur mobile et ordinateur, ancres, routes, recherche et garde-fous vérifiés.');
