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

// Les identifiants historiques sont stables ; seuls les libellés publics changent.
for(const url of ['/media/','/media/scenes/','/media/publications/']){
 const html=read(url);
 for(const [code,label] of [['sur-le-terrain','Reportages'],['petit-entretien','Interviews'],['grand-entretien-approfondi','Décryptages']]){
  assert(html.includes('href="/media/scenes/#'+code+'"><span class="press-editorial-cycle-name">'+label+'</span>'),'Menu format '+code+' '+url);
  if(url==='/media/publications/')assert(html.includes('value="'+code+'">'+label+'</option>'),'Filtre '+code);
  if(url==='/media/scenes/')assert(html.includes('<h2>'+label+'</h2>'),'Rubrique '+code);
 }
}
console.log('Formats publics : Reportages, Interviews et Décryptages ; identifiants et ancres historiques conservés.');
