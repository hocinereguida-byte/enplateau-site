import assert from 'node:assert/strict';
import {test} from 'node:test';
import fs from 'node:fs';
import {parse} from 'yaml';
import {createHistoricalSectorIndex} from '../src/lib/sector-candidates.mjs';
import {relationId} from '../src/lib/editorial-relations.mjs';
import {ownerCycleFromPublicAlias,publicCycleFromOwner,subjectId} from '../src/lib/subject-identity.mjs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'),json=p=>JSON.parse(read(p));
const compatibility=json('content/programmation/compatibilite-rattachements-transversaux-v90.json'),angles=json('content/programmation/angles.json'),subjects=json('content/rubriques/sujets-contextualises-v90.json');
const ids=subjects.sujets.flatMap(s=>[...s.contributions.map(c=>c.article_id),...(s.cloture.analysis_id?[s.cloture.analysis_id]:[])]);
const articles=ids.map(id=>({id,data:parse(read('content/articles/'+id+'.md').match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)[1])}));
const editorial=read('media-prototype/src/lib/editorial.ts');
const publicCycleCodes=[...editorial.slice(editorial.indexOf('export const cycleCatalogue'),editorial.indexOf('export const cycleFamilies')).matchAll(/"code": "([^"]+)"/g)].map(m=>m[1]);
const config={compatibility,angles,subjects,articles,publicCycleCodes},make=overrides=>createHistoricalSectorIndex({...config,...overrides});
const type='article_cycle_associe',ref=(kind,id)=>({kind,id}),rows=compatibility.relations.filter(r=>r.type===type);
const mutate=fn=>{const c=structuredClone(compatibility);fn(c.relations.find(r=>r.type===type),c);return c;};
test('23 candidates, vingt secteurs de référence, seize destinations',()=>{
 const x=make();assert.equal(x.all().length,23);assert.equal(publicCycleCodes.length,20);
 assert.equal(new Set(x.all().map(e=>e.to.id)).size,16);
 assert.equal(new Set(x.all().map(e=>e.from.id)).size,20);
 assert(x.all().every(e=>e.type===type&&e.status==='candidate'&&e.visa===null));
 for(const id of publicCycleCodes)assert(x.node(ref('cycle',ownerCycleFromPublicAlias(id))));
 assert.equal(x.forSector('action-publique').length,4);assert.equal(x.forSector('emploi-travail').length,3);
});
test('les trois alias numériques exacts, un seul nœud propriétaire',()=>{
 const x=make(),links=x.forSector('numerique-telecom');
 assert.equal(links.length,3);assert.deepEqual(x.forPublicSector('numerique'),links);
 assert.throws(()=>x.forSector('numerique'),/Alias public/);
 assert.equal(publicCycleFromOwner('numerique-telecom'),'numerique');
 assert.deepEqual(links.map(l=>l.other.id).sort(),['education-formation/cmd-naf-12','industrie/ind-c1-cst-03-brouillon','tourisme/tou-c3-u1-tec-01-gwenaelle-libertec']);
 for(const l of links)assert.deepEqual(x.historicalTarget(l.relation.id),ref('cycle','numerique'));
 assert.equal(x.articleState('numerique-telecom/cmd-naf-16').ownerCycle,'numerique-telecom');
});
test('identités, motifs et provenance exacts',()=>{
 const x=make();assert.equal(new Set(x.all().map(e=>e.id)).size,23);
 for(const r of rows){const e=x.get(type,r.from,r.to);assert.equal(e.id,relationId(type,r.from,r.to));assert.equal(e.id,r.id);assert.deepEqual(e.provenance,r.provenance);assert.deepEqual(x.historicalTarget(e.id),r.sourceTarget);}
});
test('réciprocité sans double arête et trois articles multisecteurs',()=>{
 const x=make();let multi=0;
 for(const id of ids){const links=x.forArticle(id);if(links.length>1)multi++;assert.equal(links.length,rows.filter(r=>r.from.id===id).length);
  for(const l of links){const b=x.forSector(l.other.id).find(b=>b.relation.id===l.relation.id);assert.equal(b.relation,l.relation);assert.equal(l.direction,'directe');assert.equal(b.direction,'inverse');assert.equal(l.role,'cycle_associe');assert.equal(b.role,'article_associe');}}
 assert.equal(multi,3);
});
test('secteurs propriétaires, sujets contextualisés et matrice indépendants',()=>{
 const x=make();let valid=0,pending=0,analysis=0;
 for(const a of articles){const s=x.articleState(a.id),n=x.node(ref('article',a.id));
  assert.equal(s.ownerCycle,a.data.cycle);assert.equal(s.subjectId,subjectId(a.data.cycle,a.data.conversation,a.data.contexte));assert.equal(n.matrixStatus,s.matrixStatus);assert.equal(n.admission,'non_evaluee');
  assert.equal(x.get(type,ref('article',a.id),ref('cycle',s.ownerCycle)),null);
  if(s.matrixStatus==='valide')valid++;else if(s.matrixStatus==='a_valider')pending++;else{analysis++;assert.equal(s.matrixStatus,'hors_matrice');assert.equal(x.forArticle(a.id).length,0);}
 }
 assert.deepEqual([valid,pending,analysis],[3,30,2]);assert.equal(new Set(articles.map(a=>x.articleState(a.id).subjectId)).size,25);
 const broken=structuredClone(articles);broken[0].data.contexte='fixture-autre';assert.throws(()=>make({articles:broken}));
});
test('refus des promotions, visas, altérations de motifs ou alias',()=>{
 for(const fn of [r=>r.status='valide',r=>r.visa={...r.provenance},r=>r.provenance.motif+=' altéré',r=>r.provenance.repere+='x',r=>r.sourceTarget.id='autre',r=>r.provenance.version='autre'])assert.throws(()=>make({compatibility:mutate(fn)}));
 const c=structuredClone(compatibility);c.source.alias_mapping.numerique='industrie';assert.throws(()=>make({compatibility:c}),/alias divergente/);
 const d=structuredClone(compatibility);d.source.snapshot_utf8+=' ';assert.throws(()=>make({compatibility:d}),/source historique/);
});
test('refus des doublons, manques, cibles inconnues et collisions de référentiel',()=>{
 const c=structuredClone(compatibility);c.relations.push(c.relations.find(r=>r.type===type));assert.throws(()=>make({compatibility:c}));
 const d=structuredClone(compatibility);d.relations.splice(d.relations.findIndex(r=>r.type===type),1);assert.throws(()=>make({compatibility:d}),/manquante/);
 assert.throws(()=>make({publicCycleCodes:publicCycleCodes.filter(id=>id!=='numerique')}));
 assert.throws(()=>make({publicCycleCodes:publicCycleCodes.map(id=>id==='industrie'?'numerique-telecom':id)}));
 assert.throws(()=>make({compatibility:mutate(r=>{r.to.id='inconnu';r.id=relationId(type,r.from,r.to);})}));
 assert.throws(()=>make({compatibility:mutate(r=>{r.to.id=r.from.id.split('/')[0];r.id=relationId(type,r.from,r.to);})}));
});
test('aucune propagation vers sujets, angles, pensées, recueils ou perspectives',()=>{
 const x=make();assert(x.all().every(e=>e.from.kind==='article'&&e.to.kind==='cycle'));
 for(const s of subjects.sujets)assert.deepEqual(x.linksFor(ref('subject',s.id)),[]);
 for(const a of angles.angles)assert.deepEqual(x.linksFor(ref('angle',a.id)),[]);
 for(const r of [ref('thought','p0001'),ref('collection','recueil-collectif-01'),ref('perspective','finance-investissement')])assert.deepEqual(x.linksFor(r),[]);
});
test('immutabilité et absence de consommation des 60 perspectives',()=>{
 const before=JSON.stringify(config),x=make();assert.equal(JSON.stringify(config),before);
 assert.equal(compatibility.relations.filter(r=>r.type==='article_perspective_secondaire').length,60);
 assert(Object.isFrozen(x.all()));assert(Object.isFrozen(x.historicalTarget(x.all()[0].id)));
 assert.throws(()=>{x.articleState(rows[0].from.id).ownerCycle='autre';},TypeError);
 assert.throws(()=>{x.all()[0].status='valide';},TypeError);
 console.log('3F.2c : 23 candidats, 16 destinations sur 20, 3 alias numériques, 25 sujets, 3 + 30 états matriciels, zéro visa ni propagation.');
});
