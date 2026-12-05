import fs from 'node:fs';
import assert from 'node:assert/strict';
import {reserveHomeSources} from '../src/lib/home-uniqueness-v81.mjs';
const html=fs.readFileSync('dist/media/index.html','utf8');
const main=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1]??'';
assert(main,'Accueil absent');
if((html.includes('name="sda-ux-revision" content="v9-paquet5.1"')||html.includes('name="sda-ux-revision" content="v9-paquet5.2"'))){
 await import('./check-home-v951.mjs');
}else if(html.includes('name="sda-ux-revision" content="v9-paquet5"')){
 await import('./check-home-v9.mjs');
}else{
const cards=[...main.matchAll(/<article\b[^>]*data-ux8-feed="[^"]+"[^>]*>/g)].map(m=>{const attr=k=>m[0].match(new RegExp(k+'="([^"]*)"'))?.[1]??'';return {id:attr('data-ux8-feed'),format:attr('data-ux-format'),author:attr('data-author'),sector:attr('data-sector'),source:attr('data-source'),featured:m[0].includes('data-ux7-card="lead"')}});
assert.equal(cards.length,12,'Douze cartes dans la une');
assert.equal(new Set(cards.map(x=>x.id)).size,cards.length,'Doublon dans la une');
assert.equal(new Set(cards.slice(0,5).map(x=>x.format)).size,5,'Cinq formats dès les premières cartes');
assert.equal(cards[0].format,'punchline');
assert(cards[1].featured,'Article prioritaire en deuxième position');
assert(!cards.some((x,i)=>i>0&&x.format===cards[i-1].format),'Deux formats consécutifs');
assert(!cards.some((x,i)=>i>0&&x.author&&x.author===cards[i-1].author),'Deux signatures consécutives');
assert.equal(cards.filter(x=>x.format==='regard-croise').length,2);
assert.equal(cards.filter(x=>x.format==='punchline').length,3);
assert.equal(new Set(cards.filter(x=>x.format==='punchline').map(x=>x.source)).size,3);
for(const id of ['home-title','home-latest','home-collections','home-theme','home-doors','home-authors','home-news'])assert(main.includes('id="'+id+'"'),'Section absente : '+id);
const corpus=JSON.parse(fs.readFileSync('../content/punchlines/preprod.json','utf8')).items;
const contentCards=[...main.matchAll(/<(?:article|a)\b[^>]*data-home-content-kind="[^"]+"[^>]*>/g)].map(m=>{const attr=k=>m[0].match(new RegExp(k+'="([^"]*)"'))?.[1]??'';return {kind:attr('data-home-content-kind'),id:attr('data-home-content-id'),source:attr('data-home-source'),placement:attr('data-home-placement')}});
assert(contentCards.every(c=>c.id&&c.source&&c.placement),'Carte sans identité éditoriale');
const keys=contentCards.map(c=>c.kind+'|'+c.id);
assert.equal(new Set(keys).size,keys.length,'Contenu répété sur l’ensemble de l’accueil');
const sources=new Map();
for(const c of contentCards){
 if(!sources.has(c.source))sources.set(c.source,[]);
 sources.get(c.source).push(c);
}
for(const [id,items] of sources){
 if(items.length===1)continue;
 assert(items.every(c=>c.placement==='theme'),'Source répétée hors dossier thématique : '+id);
 assert.deepEqual(items.map(c=>c.kind).sort(),['article','punchline','recueil'],'Rapprochement thématique incomplet');
}
const theme=contentCards.filter(c=>c.placement==='theme');
assert.equal(theme.length,3,'Dossier thématique incomplet');
const recueilIds=contentCards.filter(c=>c.kind==='recueil'&&c.placement==='mediter').map(c=>c.id);
const stockSources=[...new Set(corpus.map(p=>p.articleId))];
const plan=reserveHomeSources(stockSources.map(id=>({id})),corpus);
assert.deepEqual(recueilIds,plan.collectionIds,'Recueils de la section À méditer incorrects');
assert.deepEqual(cards.filter(c=>c.format==='punchline').map(c=>c.id).sort(),plan.homePunchlines.map(p=>p.key).sort(),'Punchlines de la une incorrectes');
assert.equal(theme.find(c=>c.kind==='article').id,plan.themeId);
assert.equal(theme.find(c=>c.kind==='punchline').id,plan.thematicQuote.key);
assert.equal(theme.find(c=>c.kind==='recueil').id,plan.themeId);
for(const c of contentCards.filter(c=>c.kind==='article')){
 const href='/media/articles/'+c.id+'/';
 assert(main.includes(href),'Lien article absent : '+c.id);
 // Une carte peut contenir deux liens vers le même article : titre et flèche.
 const cardLinksOnly=main.replace(/<details class="pl83-deeper"[^>]*>[\s\S]*?<\/details>/g,'');
 const links=[...cardLinksOnly.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/g)].filter(m=>m[1]===href);
 assert(links.length>=1&&links.length<=2,'Lien article répété dans une autre carte : '+c.id);
}
assert.equal(contentCards.length,cards.length+recueilIds.length+theme.length,'Carte non recensée');
assert.equal([...main.matchAll(/data-home-door="([^"]+)"/g)].length,6);
assert.equal([...main.matchAll(/data-home-author="([^"]+)"/g)].length,6);
assert(!/<img\b/i.test(main),'Photo active');
assert(!main.includes('Un média qui s’enrichit chaque semaine.'),'Ancien pavé générique');

console.log('V8.1 : unicité des articles, Punchlines, recueils et origines sur l’intégralité de l’accueil vérifiée.');

 // Les quatre Punchlines de l'accueil emploient le composant commun, sans carte imbriquée.
 const quoteCards=[...main.matchAll(/<article\b[^>]*data-card-revision="ux-punchline-v1"[^>]*>([\s\S]*?)<\/article>/g)];
 assert.equal(quoteCards.length,4,'Trois Punchlines de la une et une du dossier thématique');
 for(const [tag,body] of quoteCards){
  assert(body.includes('class="pl83-label pl83-format">PUNCHLINE</p>'),'Intitulé commun absent');
  assert.deepEqual([...body.matchAll(/data-context-step="([^"]+)"/g)].map(m=>m[1]),['context','article','collection','permalink'],'Extension accueil non conforme');
  for(const action of ['save','copy','share'])assert(body.includes('data-pl83-action="'+action+'"'),'Action absente '+action);
  assert(!/<article\b/.test(body),'Carte imbriquée');
 }
 assert(!main.includes('La pensée · Punchline'),'Ancien intitulé hybride');
 assert.equal(new Set(quoteCards.map(m=>m[0].match(/\sid="(p\d+)"/)?.[1])).size,4,'Identifiants des Punchlines non uniques');
 assert(html.includes('id="pl83-toast"'),'Actions partagées absentes');
 console.log('Accueil : quatre cartes Punchline communes, extensions et actions vérifiées ; sélection et unicité conservées.');

}
