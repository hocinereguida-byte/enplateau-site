import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const read=p=>fs.readFileSync(path.join('dist/media',p,'index.html'),'utf8');
const main=p=>read(p).match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1]??'';
const core=['','punchlines','conversations','publications','cycles','lectures','scenes','regards-croises','cycles/industrie','cycles/industrie/conversations/C1','cycles/industrie/contextes/CST','lectures/strategie-gouvernance','auteurs/jean-toksik','articles/industrie/ind-c1-cst-01-brouillon'];
for(const p of core){
 const html=main(p);
 assert(html,'Gabarit principal absent : '+p);
 assert(!/<img\b/i.test(html),'Photographie dans le contenu V8 : '+p);
 assert(read(p).includes('name="robots"'),'Garde-fou robots absent : '+p);
}
const home=read('');
assert(home.includes('name="sda-ux-revision" content="ux-v8.1-unique-20261202"')||home.includes('name="sda-ux-revision" content="v9-paquet5"')||(home.includes('name="sda-ux-revision" content="v9-paquet5.1"')||home.includes('name="sda-ux-revision" content="v9-paquet5.2"')),'Révision UX absente');
assert(!/data-ux7-card="photo"/.test(home),'Ancienne carte photo active');
assert(home.includes('data-ux-format="punchline"'),'Punchline absente de la mosaïque');
const punchlines=read('punchlines');
const corpus=JSON.parse(fs.readFileSync('../content/punchlines/preprod.json','utf8')).items;
assert.equal([...punchlines.matchAll(/data-punchline="([^"]+)"/g)].length,corpus.length);
const expectedCollections=new Set(corpus.map(p=>p.articleId));
const actualCollections=new Set([...punchlines.matchAll(/data-collection="([^"]+)"/g)].map(m=>m[1]));
assert.deepEqual(actualCollections,expectedCollections,'Recueil absent ou en trop');
assert(punchlines.includes('data-author-filter='),'Filtres par signature absents');
assert(read('conversations').includes('data-terrain-filter='),'Filtres par secteur absents');
assert(!read('conversations').includes('id="conversation-search"'),'Recherche par mot-clé non retirée des sujets');
assert(read('conversations').includes('Le spectacle a un prix'),'Libellé culture-sport absent des sujets');
assert(home.includes('press-family-technical'),'Sous-titres du menu absents');
console.log('V8 : '+core.length+' gabarits, '+corpus.length+' Punchlines, '+actualCollections.size+' recueils ; charte sans photographies vérifiée.');
