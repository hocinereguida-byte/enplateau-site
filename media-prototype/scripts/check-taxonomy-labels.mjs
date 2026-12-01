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
  assert(m&&m[1]===escape(label),'Libellé '+code+' absent/inexact '+url);
  assert(html.includes('class="press-perspective-link"'),'Menu absent '+url);
 }
}
for(const url of ['/media/cycles/','/media/cycles/industrie/','/media/cycles/tourisme/'])assert(read(url).includes('data-cycle-domain='),url);
console.log('UX taxonomies : huit intitulés officiels, menus, accueil et annuaires vérifiés.');
