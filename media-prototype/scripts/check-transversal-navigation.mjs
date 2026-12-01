import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {parse} from 'yaml';
const registry=JSON.parse(fs.readFileSync('../content/programmation/rattachements-transversaux.json','utf8'));
const perspectives=["strategie-gouvernance","finance-investissement","droit-regulation","operations-organisation","technologie-innovation","ressources-humaines-competences","energie-ressources","territoires-politiques-publiques"];
const cycles=["immobilier","industrie","agriculture","energie","eau-ressources","mobilites","commerce","tourisme","services-entreprises","banque-financement","sante","social-medicosocial","education-formation","emploi-travail","ess","action-publique","culture-medias","numerique","recherche-innovation","internationalisation"];
const canonical=c=>c==='numerique-telecom'?'numerique':c;
const files=(dir,prefix='')=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(x=>x.isDirectory()?files(path.join(dir,x.name),prefix+x.name+'/'):x.name.endsWith('.md')?[{id:prefix+x.name.slice(0,-3),d:parse(fs.readFileSync(path.join(dir,x.name),'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/)[1])}]:[]);
const articles=files('../content/articles'),byId=new Map(articles.map(a=>[a.id,a.d])),links=new Map();
assert.equal(registry.schema,1);
for(const r of registry.articles){assert(byId.has(r.id)&&!links.has(r.id),'Lien absent ou dupliqué '+r.id);links.set(r.id,r);const d=byId.get(r.id);
 for(const [code,reason] of Object.entries(r.perspectives)){assert(perspectives.includes(code)&&code!==d.perspective_principale&&d.format!=='regard-croise'&&reason.trim().length>20,'Perspective invalide '+r.id);}
 for(const [code,reason] of Object.entries(r.cycles)){assert(cycles.includes(code)&&code!==canonical(d.cycle)&&reason.trim().length>20,'Terrain invalide '+r.id);}
}
const read=url=>fs.readFileSync('dist'+url+'index.html','utf8');
const readGroups=(html,type,code)=>Object.fromEntries(['primary','related'].map(group=>{const m=html.match(new RegExp('<div class="sda-related-list" data-navigation-list="'+group+'" data-navigation-kind="'+type+'" data-navigation-code="'+code+'">([\\s\\S]*?)</div>\\s*</section>'));return [group,m?[...m[1].matchAll(/data-navigation-article="([^"]+)"/g)].map(x=>x[1]):[]]}));
const primary=(a,type)=>type==='cycle'?canonical(a.d.cycle):a.d.format==='regard-croise'?'':a.d.perspective_principale||a.d.lecture_principale;
const secondary=(a,type)=>type==='cycle'?Object.keys(links.get(a.id)?.cycles??{}):a.d.format==='regard-croise'?[]:[...new Set([...(a.d.perspectives_secondaires??[]),...Object.keys(links.get(a.id)?.perspectives??{})])];
for(const [type,codes,route] of [['cycle',cycles,'cycles'],['perspective',perspectives,'lectures']])for(const code of codes){
 const html=read('/media/'+route+'/'+code+'/'),groups=readGroups(html,type,code);
 for(const group of ['primary','related']){
  const expected=articles.filter(a=>group==='primary'?primary(a,type)===code:primary(a,type)!==code&&secondary(a,type).includes(code)).map(a=>a.id).sort();
  assert.deepEqual([...groups[group]].sort(),expected,type+' '+code+' '+group);
 }
 assert.equal(new Set([...groups.primary,...groups.related]).size,groups.primary.length+groups.related.length,'Doublon sur '+code);
}
const catalogue=read('/media/publications/');
for(const a of articles){
 const row=[...catalogue.matchAll(/<article class="catalogue-result[^>]*>([\s\S]*?)<\/article>/g)].find(m=>m[1].includes('href="/media/articles/'+a.id+'/"'))?.[0];
 assert(row,'Catalogue absent '+a.id);
 for(const [type,attr] of [['cycle','cycles'],['perspective','perspectives']]){const expected=[primary(a,type),...secondary(a,type)].filter(Boolean);const m=row.match(new RegExp('\\bdata-'+attr+'(?:="([^"]*)")?(?=\\s|>)'));assert(m,a.id+' attribut absent '+attr);assert.deepEqual((m[1]??'').split(' ').filter(Boolean).sort(),[...new Set(expected)].sort(),a.id+' '+attr);}
 const html=read('/media/articles/'+a.id+'/');
 for(const code of secondary(a,'perspective'))assert(html.includes('data-related-perspective="'+code+'"'),a.id+' lien perspective '+code);
 for(const code of secondary(a,'cycle'))assert(html.includes('data-related-cycle="'+code+'"'),a.id+' lien terrain '+code);
}
console.log('Navigation transversale : '+registry.articles.length+' dossiers qualifiés, 20 terrains, 8 perspectives, liens de retour, catalogue sans doublon et distinction des rattachements vérifiés.');
