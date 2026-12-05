import assert from 'node:assert/strict';
import {test} from 'node:test';
import fs from 'node:fs';
import {parse} from 'yaml';
import {createHistoricalPerspectiveIndex} from '../src/lib/perspective-candidates.mjs';
import {relationId} from '../src/lib/editorial-relations.mjs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'),json=p=>JSON.parse(read(p));
const compatibility=json('content/programmation/compatibilite-rattachements-transversaux-v90.json'),angles=json('content/programmation/angles.json'),perspectives=json('content/rubriques/perspectives-publics-v89.json');
const subjects=json('content/rubriques/sujets-contextualises-v90.json');
const ids=subjects.sujets.flatMap(s=>[...s.contributions.map(c=>c.article_id),...(s.cloture.analysis_id?[s.cloture.analysis_id]:[])]);
const articles=ids.map(id=>({id,data:parse(read('content/articles/'+id+'.md').match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)[1])}));
const config={compatibility,angles,articles,perspectives},make=overrides=>createHistoricalPerspectiveIndex({...config,...overrides});
const type='article_perspective_secondaire',ref=(kind,id)=>({kind,id});
const rows=compatibility.relations.filter(r=>r.type===type);
const mutate=fn=>{const c=structuredClone(compatibility);fn(c.relations.find(r=>r.type===type),c);return c;};
test('60 candidates et huit perspectives, aucune promotion ni visa',()=>{
 const x=make();
 assert.equal(x.all().length,60);
 assert.deepEqual(Object.fromEntries(Object.keys(perspectives.introductions).map(id=>[id,x.forPerspective(id).length])),{'strategie-gouvernance':12,'finance-investissement':13,'droit-regulation':3,'operations-organisation':11,'technologie-innovation':4,'ressources-humaines-competences':7,'energie-ressources':4,'territoires-politiques-publiques':6});
 assert(x.all().every(e=>e.type===type&&e.status==='candidate'&&e.visa===null));
});
test('identités, motifs et provenance 3F.2a intacts',()=>{
 const x=make();assert.equal(new Set(x.all().map(e=>e.id)).size,60);
 for(const r of rows){
  const e=x.get(type,r.from,r.to);
  assert.equal(e.id,relationId(type,r.from,r.to));assert.equal(e.id,r.id);
  assert.deepEqual(e.provenance,r.provenance);assert.deepEqual(e.to,r.sourceTarget);
 }
});
test('réciprocité sans double arête et associations multiples',()=>{
 const x=make();let multi=0;
 for(const id of ids){
  const links=x.forArticle(id);if(links.length>1)multi++;
  assert.equal(links.length,rows.filter(r=>r.from.id===id).length);
  for(const l of links){const back=x.forPerspective(l.other.id).find(b=>b.relation.id===l.relation.id);assert.equal(back.relation,l.relation);assert.equal(l.direction,'directe');assert.equal(back.direction,'inverse');assert.equal(l.role,'perspective_associee');assert.equal(back.role,'article_associe');}
 }
 assert(multi>0);
});
test('33 perspectives principales et statuts matriciels indépendants',()=>{
 const x=make();let valid=0,pending=0,analysis=0;
 for(const a of articles){
  const state=x.articleState(a.id),n=x.node(ref('article',a.id));
  assert.equal(n.admission,'non_evaluee');assert.equal(n.matrixStatus,state.matrixStatus);
  if(state.format==='regard-croise'){analysis++;assert.equal(state.primary,null);assert.equal(state.matrixStatus,'hors_matrice');assert.equal(x.forArticle(a.id).length,0);}
  else{assert.equal(state.primary,a.data.perspective_principale);assert.equal(x.get(type,ref('article',a.id),ref('perspective',state.primary)),null);if(state.matrixStatus==='valide'){valid++;assert.equal(state.angleId,a.data.reference_angle);}else{pending++;assert.equal(state.matrixStatus,'a_valider');assert.equal(state.angleId,null);}}
 }
 assert.deepEqual([valid,pending,analysis],[3,30,2]);
});
test('aucune relation vers les angles, pensées, recueils ou secteurs',()=>{
 const x=make();assert(x.all().every(e=>e.from.kind==='article'&&e.to.kind==='perspective'));
 for(const a of angles.angles)assert.deepEqual(x.linksFor(ref('angle',a.id)),[]);
 assert.deepEqual(x.linksFor(ref('thought','p0001')),[]);
 assert.deepEqual(x.linksFor(ref('collection','recueil-collectif-01')),[]);
 assert.deepEqual(x.linksFor(ref('cycle','industrie')),[]);
 assert.equal(x.node(ref('angle',angles.angles[0].id)),null);
});
test('refus des promotions, visas et modifications de provenance',()=>{
 for(const fn of [r=>r.status='valide',r=>r.visa={...r.provenance},r=>r.provenance.motif+=' altéré',r=>r.provenance.repere='/articles/0/perspectives/autre',r=>r.provenance.version='autre',r=>r.sourceTarget.id='autre'])assert.throws(()=>make({compatibility:mutate(fn)}));
 const c=structuredClone(compatibility);c.source.snapshot_utf8+=' ';assert.throws(()=>make({compatibility:c}),/source historique/);
});
test('refus des doublons, manques, cibles inconnues et principal répété',()=>{
 const c=structuredClone(compatibility);c.relations.push(c.relations.find(r=>r.type===type));assert.throws(()=>make({compatibility:c}));
 const d=structuredClone(compatibility);d.relations.splice(d.relations.findIndex(r=>r.type===type),1);assert.throws(()=>make({compatibility:d}),/manquante/);
 const p=structuredClone(perspectives);delete p.introductions['finance-investissement'];assert.throws(()=>make({perspectives:p}),/huit perspectives/);
 assert.throws(()=>make({compatibility:mutate(r=>{r.to.id='inconnue';r.id=relationId(type,r.from,r.to);})}));
 assert.throws(()=>make({compatibility:mutate(r=>{r.to.id=articles.find(a=>a.id===r.from.id).data.perspective_principale;r.id=relationId(type,r.from,r.to);})}));
});
test('immutabilité et aucune consommation des 23 secteurs',()=>{
 const before=JSON.stringify(config),x=make();
 assert.equal(JSON.stringify(config),before);assert.equal(compatibility.relations.filter(r=>r.type==='article_cycle_associe').length,23);
 assert(Object.isFrozen(x.all()));assert(Object.isFrozen(x.all()[0].provenance));
 assert.throws(()=>{x.all()[0].status='valide';},TypeError);
 assert.throws(()=>{x.articleState(rows[0].from.id).primary='autre';},TypeError);
 console.log('3F.2b : 60 perspectives candidates, huit destinations, 33 fictions et deux analyses, 3 + 30 états matriciels, aucun visa ni propagation.');
});
