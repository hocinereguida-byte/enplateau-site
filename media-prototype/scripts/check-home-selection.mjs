import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { finalManuscripts } from '../src/lib/home-final-manuscripts.mjs';
import { matchesFinal,selectHomeArticles,homeRevision,composeHome } from '../src/lib/home-selection.mjs';

import {formatOf} from '../src/lib/editorial-formats.mjs';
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
const {featured,latest}=selectHomeArticles(articles);
const selected=[featured,...latest].filter(Boolean);
const html=fs.readFileSync(process.argv[2]??'dist/media/index.html','utf8');
assert(html.includes('name="sda-home-selection" content="'+homeRevision+'"'),'Révision accueil absente');
const rendered=[...html.matchAll(/<a\b[^>]*data-home-selection="(featured|latest)"[^>]*href="\/media\/articles\/([^"]+)\/"[^>]*>/g)].map(m=>({type:m[1],id:m[2]}));
const expected=selected.map((a,i)=>({type:i===0?'featured':'latest',id:a.id}));
assert.deepEqual(rendered,expected,'Accueil : sélection différente du registre ou ancien manuscrit');
assert(selected.length<=7);
const formats=selected.map(a=>formatOf(a.data));
assert(formats.every((f,i)=>i===0||f!==formats[i-1]),'Accueil : deux formats consécutifs');
const distribution=Object.fromEntries(['sur-le-terrain','petit-entretien','grand-entretien-approfondi'].map(f=>[f,formats.filter(x=>x===f).length]));
assert(distribution['grand-entretien-approfondi']<=2&&distribution['sur-le-terrain']<=3&&distribution['petit-entretien']<=3);
assert.deepEqual(selectHomeArticles([...articles].reverse()).latest.map(a=>a.id),latest.map(a=>a.id),'Sélection dépendante de l’ordre d’entrée');
if(articles.length>=33){assert.equal(selected.length,7);assert.deepEqual(Object.values(distribution).sort(),[2,2,3],'Répartition équilibrée attendue');}
const make=(id,f,author,cycle,p)=>({id,data:{traitement_editorial:f,signature_auteur:author,cycle,perspective_principale:p,mise_en_avant:'standard'}});
const R='sur-le-terrain',I='petit-entretien',G='grand-entretien-approfondi';
const synthetic=[make('g1',G,'a','c1','p1'),make('g2',G,'a','c2','p2'),make('g3',G,'a','c3','p3'),...Array.from({length:6},(_,i)=>make('r'+i,R,'r'+(i%3),'r'+i,'r'+i)),...Array.from({length:6},(_,i)=>make('i'+i,I,'i'+(i%3),'i'+i,'i'+i))];
const trial=composeHome(synthetic);
assert.equal(trial.length,7);assert.equal(trial[0].id,'g1');
assert(trial.every((a,i)=>i===0||formatOf(a.data)!==formatOf(trial[i-1].data)));
assert.equal(trial.filter(a=>formatOf(a.data)===G).length,2);
assert.deepEqual(composeHome(synthetic.slice(0,3)).map(a=>a.id),['g1'],'Stock monotype : aucune répétition artificielle');
assert.deepEqual(composeHome([]),[]);
assert.equal(composeHome([make('r',R,'a','c','p'),make('i',I,'a','c','p'),make('g',G,'a','c','p')]).length,2,'Respect des plafonds en stock restreint');
assert.equal(composeHome([make('r',R,'a','c','p'),make('i1',I,'b','d','p'),make('i2',I,'b','d','q')])[1].id,'i2','Diversification de perspective à priorité comparable');
console.log('Programmation accueil : alternance, quotas, priorité une, perspective, stock restreint et stabilité vérifiés. '+JSON.stringify(distribution));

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
const analysesSection=html.match(/<section\b[^>]*aria-labelledby="home-analyses"[^>]*>([\s\S]*?)<\/section>/i)?.[1];
assert(analysesSection,'Section des Regards croisés absente');
assert(analysesSection.includes('id="home-analyses">Le fond du problème</h2>'),'Titre des analyses absent');
assert(analysesSection.includes('href="/media/regards-croises/"'),'Lien vers le catalogue des analyses absent');
const renderedAnalyses=[...analysesSection.matchAll(/<a\b[^>]*data-home-analysis="preview"[^>]*href="\/media\/articles\/([^"]+)\/"[^>]*>/g)].map(m=>m[1]);
assert.deepEqual(renderedAnalyses,expectedAnalyses,'Regards croisés manquants, dupliqués ou inattendus');
assert(!selected.some(a=>expectedAnalyses.includes(a.id)),'Analyse dans la sélection des fictions');
console.log('Regards croisés : 2 analyses distinctes, consultation préproduction uniquement.');
const authors=new Map(),cycles=new Map();
for(const a of selected){
 const author=a.data.signature_auteur,cycle=a.data.cycle;
 if(author)authors.set(author,(authors.get(author)??0)+1);
 cycles.set(cycle,(cycles.get(cycle)??0)+1);
}
assert([...authors.values(),...cycles.values()].every(x=>x<=2),'Accueil : concentration excessive');
console.log('Accueil vérifié : '+articles.length+' manuscrits définitifs admissibles, '+selected.length+' sélections. '+selected.map(a=>a.id).join(' | '));
