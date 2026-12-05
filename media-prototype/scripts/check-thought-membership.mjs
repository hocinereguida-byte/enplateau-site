import assert from 'node:assert/strict';
import {test,after} from 'node:test';
import fs from 'node:fs';
import {parse} from 'yaml';
import {createServer} from 'vite';
import {createHistoricalCollectionRegistry} from '../src/lib/collection-registry.mjs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'),json=p=>JSON.parse(read(p));
const mapping=json('content/punchlines/compatibilite-recueils-v90.json'),corpus=json('content/punchlines/corpus-actif-674.json'),exported=json('content/punchlines/preprod.json');
const registry=json('content/rubriques/sujets-contextualises-v90.json'),angles=json('content/programmation/angles.json'),compatibility=json('content/rubriques/compatibilite-routes-sujets-v90.json');
const ids=registry.sujets.flatMap(s=>[...s.contributions.map(c=>c.article_id),...(s.cloture.analysis_id?[s.cloture.analysis_id]:[])]);
const articles=ids.map(id=>({id,data:parse(read('content/articles/'+id+'.md').match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)[1])}));
const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,watch:null},appType:'custom'});
after(()=>server.close());
const {permanentIds,punchlineId,punchlineUrl,collectionUrl,legacyAnchor}=await server.ssrLoadModule('/src/lib/punchline-identities.ts');
const {collectionTitles}=await server.ssrLoadModule('/src/lib/punchline-collections.ts');
const config={mapping,corpus,exported,registry,angles,compatibility,articles,collectionTitles,permanentIds,legacyCollectionUrl:collectionUrl,permanentId:punchlineId,legacyThoughtUrl:punchlineUrl,legacyAnchor};
const real=overrides=>createHistoricalCollectionRegistry({...config,...overrides});
import {createHistoricalMembershipIndex} from '../src/lib/thought-membership.mjs';
import {relationId} from '../src/lib/editorial-relations.mjs';
const membership=overrides=>createHistoricalMembershipIndex({...config,...overrides});
const ref=(kind,id)=>({kind,id});

test('674 relations exclusives, 35 recueils et aucun autre type de relation',()=>{
 const x=membership(),seen=new Set();
 assert.equal(x.all().length,674);
 for(const p of corpus.items){
  const from=ref('thought',p.cmsId),to=ref('collection',p.collectionId);
  const e=x.get('pensee_recueil',from,to);
  assert(e);assert.equal(e.id,relationId('pensee_recueil',from,to));assert.equal(e.status,'valide');assert.equal(e.family,'proprietaire');
  assert.equal(x.linksFor(from).length,1);assert(!seen.has(e.id));seen.add(e.id);
 }
 for(const c of corpus.collections){assert.equal(x.linksFor(ref('collection',c.collectionId)).length,c.activeCount);}
 assert(x.all().every(e=>e.type==='pensee_recueil'));
});
test('réciprocité sans duplication et ordre historique des recueils',()=>{
 const x=membership(),r=real();
 for(const c of r.all()){
  const reverse=x.linksFor(ref('collection',c.collectionId));
  assert.deepEqual(reverse.map(l=>l.other.id),c.thoughtIds);
  for(const l of reverse){
   const f=x.linksFor(l.other)[0];
   assert.equal(f.relation,l.relation);assert.equal(f.role,'appartient_au_recueil');assert.equal(l.role,'contient_la_pensee');
   assert.equal(f.direction,'directe');assert.equal(l.direction,'inverse');
  }
 }
});
test('aucune promotion de statut matriciel ou de publication',()=>{
 const x=membership();
 let valid=0,pending=0;
 for(const p of corpus.items){
  const n=x.node(ref('thought',p.cmsId));
  assert.equal(n.admission,'non_evaluee');assert.equal(n.matrixStatus,p.angleStatus);
  if(n.matrixStatus==='valide')valid++;else if(n.matrixStatus==='a_regulariser')pending++;
  assert.equal(x.get('pensee_article',ref('thought',p.cmsId),ref('article',p.articleId)),null);
 }
 assert.equal(valid,45);assert.equal(pending,629);
});
test('exclusions et quatre coexistences gardent des identifiants distincts',()=>{
 const x=membership();
 for(const [a,b] of [['p0188','p0189'],['p0357','p0358'],['p0385','p0386'],['p0444','p0445']]){
  const ea=x.linksFor(ref('thought',a))[0].relation,eb=x.linksFor(ref('thought',b))[0].relation;
  assert.notEqual(ea.id,eb.id);
 }
 const active=new Set(x.all().map(e=>e.from.id));
 assert.equal(active.size,674);
 for(const p of corpus.items.filter(p=>['R17-ES-P02','R08-OS-R07','R17-WB-WB02'].includes(p.reference)))assert(!active.has(p.cmsId));
 assert.equal(corpus.items.filter(p=>['R17-ES-P02','R08-OS-R07','R17-WB-WB02'].includes(p.reference)).length,0);
});
test('refus des appartenances divergentes, orphelines et dupliquées',()=>{
 for(const bad of ['recueil-collectif-02','recueil-inconnu']){
  const c=structuredClone(corpus);c.items[0].collectionId=bad;assert.throws(()=>membership({corpus:c}));
 }
 const m=structuredClone(mapping);m.collections[0].thoughtIds.push(m.collections[0].thoughtIds[0]);assert.throws(()=>membership({mapping:m}));
 const c=structuredClone(corpus);c.items[1].cmsId=c.items[0].cmsId;assert.throws(()=>membership({corpus:c}));
});
test('preuves historiques exactes, absence de relation pour une autre collection',()=>{
 const x=membership();
 for(const p of corpus.items){
  const e=x.linksFor(ref('thought',p.cmsId))[0].relation;
  assert.equal(e.provenance.reference,corpus.sourceInventory);assert.equal(e.visa.reference,corpus.sourceDecision);
  assert(e.provenance.repere.includes(p.cmsId));assert(e.provenance.repere.includes(p.collectionId));
 }
 const p=corpus.items[0],other=corpus.collections.find(c=>c.collectionId!==p.collectionId);
 assert.equal(x.get('pensee_recueil',ref('thought',p.cmsId),ref('collection',other.collectionId)),null);
 assert.throws(()=>membership({corpus:{...corpus,sourceDecision:'https://example.invalid/fixture'}}),/références historiques/);
});
test('projection immuable et sans modification des entrées',()=>{
 const before=JSON.stringify(config),x=membership();
 assert.equal(JSON.stringify(config),before);
 assert(Object.isFrozen(x.all()));assert(Object.isFrozen(x.all()[0].provenance));
 assert.throws(()=>{x.all()[0].to.id='autre';},TypeError);
 console.log('3E.2a : 674 appartenances uniques ; 35 recueils ; 45 + 629 statuts matriciels préservés.');
});
