import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { planHomeV81 } from '../src/lib/home-uniqueness-v81.mjs';
import {historicalHomeFixture} from './fixtures/home-v9.mjs';
import {planHome51} from '../src/lib/home-edition-51.mjs';
import { finalManuscripts } from '../src/lib/home-final-manuscripts.mjs';
import { matchesFinal,homeRevision } from '../src/lib/home-selection.mjs';

const ids=new Set();
const articles=[];
for(const entry of finalManuscripts){
 assert(!ids.has(entry.id),'Doublon registre accueil : '+entry.id);
 ids.add(entry.id);
 if(entry.status==='pending')continue;
 assert.equal(entry.status,'integrated');
 const text=fs.readFileSync(path.resolve('../content/articles/'+entry.id+'.md'),'utf8').replace(/\r\n/g,'\n');
 const m=text.match(/^---\n([\s\S]*?)\n---\n\n([\s\S]*)$/);
 assert(m,'Frontmatter absent : '+entry.id);
 const data={};
 for(const line of m[1].split('\n')){
  const match=line.match(/^([a-z_0-9]+): (.+)$/);
  if(match){try{data[match[1]]=JSON.parse(match[2])}catch{data[match[1]]=match[2]}}
 }
 const article={id:entry.id,data,body:m[2]};
 assert(matchesFinal(article,entry),'Manuscrit intégré différent du registre définitif : '+entry.id);
 assert.equal(data.published,true);
 assert.equal(data.autorisation_publication,'preproduction_uniquement');
 articles.push(article);
}
const corpus=JSON.parse(fs.readFileSync('../content/punchlines/preprod.json','utf8')).items;
const html=fs.readFileSync(process.argv[2]??'dist/media/index.html','utf8');
assert(html.includes('name="sda-home-selection" content="'+homeRevision+'"'),'Révision accueil absente');
const rendered=[...html.matchAll(/<a\b[^>]*data-home-selection="(featured|latest)"[^>]*href="\/media\/articles\/([^"]+)\/"[^>]*>/g)].map(m=>({type:m[1],id:m[2]}));
assert.equal(rendered.filter(a=>a.type==='featured').length,1,'Une seule une requise');
assert.equal(new Set(rendered.map(a=>a.id)).size,rendered.length,'Doublon accueil');
const selected=rendered.map(({id})=>{const a=articles.find(a=>a.id===id);assert(a,'Article hors registre définitif : '+id);return a;});
assert(rendered.filter(a=>a.type==='latest').length<=6,'Capacité secondaire et complémentaire dépassée');

// Les analyses figées sous réserves restent distinctes du registre des fictions.
// Ce contrôle s'applique également à la page d'accueil servie par Cloudflare.
const expectedAnalyses=[
 'immobilier/imm-c1-rc-regard-01',
 'industrie/ind-c1-cst-regard-croise-01-brouillon'
];
for(const id of expectedAnalyses){
 assert(!ids.has(id),'Regard croisé inscrit au registre des fictions : '+id);
 const source=fs.readFileSync(path.resolve('../content/articles/'+id+'.md'),'utf8').replace(/\r\n/g,'\n');
 const front=source.match(/^---\n([\s\S]*?)\n---\n/);
 assert(front,'Frontmatter analyse absent : '+id);
 for(const field of ['format: "regard-croise"','statut_editorial: "prepublication"','autorisation_publication: "preproduction_uniquement"','published: true']){
  assert(front[1].split('\n').includes(field),'Statut de consultation non conforme : '+id+' / '+field);
 }
}
assert(html.includes('name="robots" content="noindex,nofollow"'),'Accueil de préproduction indexable');
// V8 : analyses dans la mosaïque commune, admissions toujours distinctes.
assert(html.includes('href="/media/regards-croises/"'),'Lien vers le catalogue des analyses absent');
const renderedAnalyses=[...html.matchAll(/<a\b[^>]*data-home-analysis="preview"[^>]*href="\/media\/articles\/([^"]+)\/"[^>]*>/g)].map(m=>m[1]);
assert.equal(new Set(renderedAnalyses).size,renderedAnalyses.length,'Regards croisés dupliqués');
assert(renderedAnalyses.every(id=>expectedAnalyses.includes(id)),'Regard croisé non autorisé');
assert(!selected.some(a=>expectedAnalyses.includes(a.id)),'Analyse dans la sélection des fictions');
console.log('Regards croisés : 2 analyses distinctes, consultation préproduction uniquement.');
const authors=new Map(),cycles=new Map();
for(const a of selected){
 const author=a.data.signature_auteur,cycle=a.data.cycle;
 if(author)authors.set(author,(authors.get(author)??0)+1);
 cycles.set(cycle,(cycles.get(cycle)??0)+1);
}
console.log('Diversité observée :',Object.fromEntries(authors),Object.fromEntries(cycles));
console.log('Accueil vérifié : '+articles.length+' manuscrits définitifs admissibles, '+selected.length+' sélections. '+selected.map(a=>a.id).join(' | '));

/* MCED — navigation au niveau des conversations, trois états distincts. */
const laneCards=[...html.matchAll(/<article\b[^>]*data-home-conversation-state="([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)];
assert.deepEqual(laneCards.map(m=>m[1]),['nouvelle','en-cours','finalisee'],'Trois états de conversation requis');
const conversationIds=laneCards.map(m=>m[0].match(/data-home-conversation-id="([^"]+)"/)?.[1]).filter(Boolean);
assert.equal(new Set(conversationIds).size,conversationIds.length,'Conversation affichée plusieurs fois');
const registry=JSON.parse(fs.readFileSync('../content/rubriques/sujets-contextualises-v90.json','utf8'));
const knownClosures=new Set(registry.sujets.filter(s=>s.cloture.statut==='cloture_historique_confirmee').map(s=>s.conversation_id));
for(const [card,state,body] of laneCards){
 const id=card.match(/data-home-conversation-id="([^"]+)"/)?.[1];
 if(!id){assert(body.includes('Aucune conversation à ce stade'));continue;}
 const href=body.match(/href="(\/media\/cycles\/[^/]+\/conversations\/[^/]+\/)"/)?.[1];
 assert(href,'Lien vers la conversation entière absent');
 assert(fs.existsSync(path.resolve('dist',href.slice(1),'index.html')),'Page conversation absente : '+href);
 if(state==='finalisee'){assert(knownClosures.has(id),'Clôture non attestée : '+id);assert(body.includes('Regard croisé de synthèse'),'Synthèse non signalée');}
}
assert.equal(conversationIds.length,3,'Le corpus actuel doit alimenter les trois états');
console.log('MCED : trois états de conversation, unicité et routes de dossiers vérifiés.');

/* Vue épurée : six univers, vingt secteurs, aucun monogramme décoratif de recueil. */
const sectors=[...html.matchAll(/<a\b[^>]*data-home-sector="([^"]+)"[^>]*>/g)].map(m=>m[1]);
const families=[...html.matchAll(/data-home-family="([^"]+)"/g)].map(m=>m[1]);
assert.equal(sectors.length,20,'Vingt liens sectoriels requis');
assert.equal(new Set(sectors).size,20,'Secteur répété');
assert.equal(families.length,6,'Six univers requis');
assert.equal(new Set(families).size,6,'Univers répété');
assert(!/<span\b[^>]*class="[^"]*v951-book-mark/.test(html),'Monogramme du recueil encore rendu');
console.log('Accueil épuré : 6 univers, 20 secteurs distincts et aucun monogramme de recueil.');
