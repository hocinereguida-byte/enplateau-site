import fs from 'node:fs';import assert from 'node:assert/strict';
const labels={
  "strategie-gouvernance": "Stratégie & gouvernance",
  "finance-investissement": "Finance & investissement",
  "droit-regulation": "Droit & régulation",
  "operations-organisation": "Opérations & organisation",
  "technologie-innovation": "Technologie & innovation",
  "ressources-humaines-competences": "Ressources humaines & compétences",
  "energie-ressources": "Énergie & ressources",
  "territoires-politiques-publiques": "Territoires & politiques publiques"
};
const read=url=>fs.readFileSync('dist'+url+'index.html','utf8');
const escape=s=>s.replace(/&/g,'&amp;');
for(const [code,label] of Object.entries(labels)){
 for(const url of ['/media/','/media/lectures/','/media/lectures/'+code+'/']){
  const html=read(url),m=html.match(new RegExp('data-perspective-domain="'+code+'"[^>]*>([^<]+)<'));
  if(url==='/media/'&&(html.includes('name="sda-ux-revision" content="v9-paquet5.1"')||html.includes('name="sda-ux-revision" content="v9-paquet5.2"'))){
   const menu=html.match(new RegExp('<a class="press-perspective-link" href="/media/lectures/'+code+'/">([\\s\\S]*?)</a>'))?.[1]??'';
   assert(menu.includes('<small class="press-editorial-cycle-scope">'+escape(label)+'</small>'),'Libellé du menu absent/inexact '+code);
  }else assert(m&&m[1]===escape(label),'Libellé '+code+' absent/inexact '+url);
  assert(html.includes('class="press-perspective-link"'),'Menu absent '+url);
 }
}
for(const url of ['/media/cycles/','/media/cycles/industrie/','/media/cycles/tourisme/'])assert(read(url).includes('data-cycle-domain='),url);
console.log('UX taxonomies : huit intitulés officiels, menus, accueil et annuaires vérifiés.');

// Les identifiants de traitement restent stables. Chaque format possède son propre catalogue.
import {formatPageUrl, investigationFormats, formatLabels} from '../src/lib/editorial-formats.mjs';
const catalogue=read('/media/publications/');
const expected=new Map(investigationFormats.map(g=>[g,[]]));
for(const m of catalogue.matchAll(/<article\b[^>]*data-genre="([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)){
 if(!expected.has(m[1]))continue;
 const href=m[2].match(/<h2><a href="([^"]+)"/)?.[1];
 assert(href,'URL article absente du catalogue : '+m[1]);expected.get(m[1]).push(href);
}
const index=read('/media/scenes/');
assert(!index.includes('data-format-entry='),'L’index des formats ne doit pas lister tous les articles');
for(const code of investigationFormats){
 const label=formatLabels[code],url=formatPageUrl(code),html=read(url);
 assert(url&&!url.includes('#'),'Route format non dédiée : '+code);
 assert(html.includes('data-format-page="'+code+'"')&&html.includes('<h1>'+label+'</h1>'),'Identité dédiée absente : '+label);
 assert(html.includes('aria-label="Fil d’Ariane"')&&html.includes('href="/media/scenes/"'),'Navigation intérieure absente : '+label);
 assert(html.includes('name="robots" content="noindex,nofollow"'),'Indexation interdite : '+label);
 assert(index.includes('id="'+code+'"')&&index.includes('href="'+url+'"'),'Index et ancre historique : '+code);
 for(const route of ['/media/','/media/scenes/','/media/publications/',url]){
  assert(read(route).includes('href="'+url+'"><span class="press-editorial-cycle-name">'+label+'</span>'),'Menu format '+code+' '+route);
 }
 assert(catalogue.includes('value="'+code+'">'+label+'</option>'),'Filtre '+code);
 const actual=[...html.matchAll(/<article\b[^>]*data-format-entry="([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)].map(m=>{
  assert.equal(m[1],code,'Article d’un autre format : '+label);
  return m[2].match(/<h2><a href="([^"]+)"/)?.[1];
 });
 assert(expected.get(code).length>0,'Format vide inattendu : '+label);
 assert.equal(new Set(actual).size,actual.length,'Doublons : '+label);
 assert.deepEqual(actual.slice().sort(),expected.get(code).slice().sort(),'Corpus dédié incomplet : '+label);
 for(const href of actual)assert(fs.existsSync('dist'+href+'index.html'),'Lien article rompu : '+href);
 console.log(label+' : '+actual.length+' articles, page et URL dédiées vérifiées.');
}
console.log('Cinq pages de format distinctes, corpus complet et URL historiques d’articles préservées.');
