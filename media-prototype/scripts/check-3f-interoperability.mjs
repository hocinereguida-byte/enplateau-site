import assert from 'node:assert/strict';
import {test,after} from 'node:test';
import fs from 'node:fs';
import {parse} from 'yaml';
import {createServer} from 'vite';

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

import {createHistoricalMembershipIndex} from '../src/lib/thought-membership.mjs';
import {createHistoricalSourceArticleIndex} from '../src/lib/source-article-relations.mjs';
import {createHistoricalMatrixRelationIndex} from '../src/lib/matrix-thought-relations.mjs';
import {createHistoricalPerspectiveIndex} from '../src/lib/perspective-candidates.mjs';
import {createHistoricalSectorIndex} from '../src/lib/sector-candidates.mjs';
import {createRelationIndex,defineRelation,relationId} from '../src/lib/editorial-relations.mjs';
import {ownerCycleFromPublicAlias} from '../src/lib/subject-identity.mjs';
import {I,T,P,C,key,compose,synthetic,transversals,candidate} from './fixtures/relations-3f.mjs';
const ref=(kind,id)=>({kind,id}),thought=id=>ref('thought',id),collection=id=>ref('collection',id),article=id=>ref('article',id),perspective=id=>ref('perspective',id),cycle=id=>ref('cycle',id),angle=id=>ref('angle',id);
const trans=json('content/programmation/compatibilite-rattachements-transversaux-v90.json'),perspectives=json('content/rubriques/perspectives-publics-v89.json');
const audit=json('docs/audit-rattachements-transversaux-v90-3f3a.json'),parts=audit.parts.map(json),qualifications=parts.flatMap(p=>Object.values(p.groups).flat());
const editorial=read('media-prototype/src/lib/editorial.ts');
const publicCycleCodes=[...editorial.slice(editorial.indexOf('export const cycleCatalogue'),editorial.indexOf('export const cycleFamilies')).matchAll(/"code": "([^"]+)"/g)].map(m=>m[1]);
const fconfig={compatibility:trans,angles,articles,perspectives,subjects:registry,publicCycleCodes};
const before=JSON.stringify({config,fconfig,audit,parts});
const m=createHistoricalMembershipIndex(config),s=createHistoricalSourceArticleIndex(config),a=createHistoricalMatrixRelationIndex(config),p=createHistoricalPerspectiveIndex(fconfig),c=createHistoricalSectorIndex(fconfig);
const refs=[...articles.map(x=>article(x.id)),...corpus.items.map(x=>thought(x.cmsId)),...corpus.collections.map(x=>collection(x.collectionId)),...angles.angles.map(x=>angle(x.id)),...Object.keys(perspectives.introductions).map(perspective),...publicCycleCodes.map(x=>cycle(ownerCycleFromPublicAlias(x)))];
const all=compose({indexes:[m,s,a,p,c],extraRefs:refs});
const transverse=e=>e.type===T.p||e.type===T.c;
test('interopérabilité réelle : 83 candidates, 674 appartenances et 45 angles propriétaires',()=>{
 assert.equal(all.all().length,802);assert.equal(new Set(all.all().map(e=>e.id)).size,802);
 assert.equal(all.all().filter(transverse).length,83);assert.equal(all.all().filter(e=>e.status==='valide').length,719);
 assert.equal(s.allSources().length,709);assert.equal(s.allAssociations().length,0);
 assert.deepEqual(all.all().filter(transverse).map(e=>e.id).sort(),trans.relations.map(e=>e.id).sort());
 for(const e of all.all().filter(transverse)){assert.equal(e.status,'candidate');assert.equal(e.visa,null);}
});
test('les 77 concordances et six réserves restent des appréciations sans visa',()=>{
 const q=new Map(qualifications.map(x=>[x.relationId,x]));assert.equal(q.size,83);
 assert.equal(qualifications.filter(x=>x.qualification==='concordance').length,77);
 assert.equal(qualifications.filter(x=>x.qualification==='reserve').length,6);
 assert.equal(qualifications.filter(x=>x.qualification==='divergence').length,0);
 for(const e of all.all().filter(transverse)){const d=q.get(e.id);assert.equal(d.status,e.status);assert.equal(d.visa,e.visa);assert.equal(d.originalMotif,e.provenance.motif);assert.deepEqual(d.sourceProvenance,e.provenance);assert.deepEqual(d.canonicalTarget,e.to);}
 assert.equal(all.all().filter(e=>e.status==='reserve').length,0);
});
test('états des 35 articles concordants : matrice 3F explicite et non déduite des liens',()=>{
 const count={valide:0,a_valider:0,hors_matrice:0};
 for(const x of articles){const r=article(x.id),n=all.node(r);assert.deepEqual(p.node(r),c.node(r));assert.deepEqual(n,p.node(r));assert.equal(s.node(r).matrixStatus,'non_etabli');assert.equal(n.admission,'non_evaluee');count[n.matrixStatus]++;assert.equal(c.articleState(x.id).ownerCycle,x.data.cycle);assert.equal(p.articleState(x.id).primary,n.matrixStatus==='hors_matrice'?null:x.data.perspective_principale);}
 assert.deepEqual(count,{valide:3,a_valider:30,hors_matrice:2});
});
test('réciprocité réelle sans double arête ni doublon pour les trois alias',()=>{
 for(const e of all.all().filter(transverse)){const direct=all.linksFor(e.from).find(l=>l.relation.id===e.id),inverse=all.linksFor(e.to).find(l=>l.relation.id===e.id);assert.equal(direct.relation,inverse.relation);assert.equal(direct.direction,'directe');assert.equal(inverse.direction,'inverse');}
 const links=c.forPublicSector('numerique');assert.equal(links.length,3);assert.deepEqual(links,c.forSector('numerique-telecom'));
 assert.deepEqual(all.linksFor(cycle('numerique-telecom')).map(l=>l.relation.id),links.map(l=>l.relation.id));
 assert.throws(()=>all.node(cycle('numerique')),/Alias public/);
});
test('674 pensées et 35 recueils : aucune propagation depuis les articles',()=>{
 for(const t of corpus.items){const n=all.node(thought(t.cmsId)),links=all.linksFor(thought(t.cmsId));assert.equal(n.matrixStatus,t.angleStatus);assert.equal(n.admission,'non_evaluee');assert.equal(links.length,t.angleStatus==='valide'?2:1);assert(links.every(l=>['pensee_angle','pensee_recueil'].includes(l.relation.type)));assert.equal(s.sourcesFor('thought',t.cmsId).length,1);}
 assert.equal(corpus.items.filter(t=>all.node(thought(t.cmsId)).matrixStatus==='valide').length,45);
 assert.equal(corpus.items.filter(t=>all.node(thought(t.cmsId)).matrixStatus==='a_regulariser').length,629);
 for(const k of corpus.collections){assert.equal(all.linksFor(collection(k.collectionId)).length,k.activeCount);assert.equal(all.node(collection(k.collectionId)).matrixStatus,'non_applicable');}
});
test('fixture commune : plusieurs perspectives et secteurs sur le même article',()=>{
 const x=synthetic(),g=x.combined;assert.equal(g.all().length,28);
 const links=g.linksFor(article(I.shared)).filter(l=>transverse(l.relation));assert.equal(links.length,4);
 assert.equal(links.filter(l=>l.other.kind==='cycle').length,2);assert.equal(links.filter(l=>l.other.kind==='perspective').length,2);
 for(const l of links){assert.equal(g.linksFor(l.other).find(b=>b.relation.id===l.relation.id).relation,l.relation);}
 assert.equal(g.linksFor(perspective(P[0])).length,2);assert.equal(g.linksFor(cycle('numerique-telecom')).length,2);
 assert.equal(g.node(article(I.shared)).matrixStatus,'non_etabli');assert.equal(g.node(article(I.shared)).admission,'non_evaluee');
});
test('fixture : collisions de clés typées, alias et doublons',()=>{
 const x=synthetic(),g=x.combined;
 for(const kind of ['thought','collection','angle'])assert.equal(g.node(ref(kind,I.p)).kind,kind);
 const r=transversals()[2];assert.equal(r.to.id,'numerique-telecom');
 assert.throws(()=>relationId(T.c,r.from,cycle('numerique')),/Alias public/);
 assert.throws(()=>synthetic({explicit:[...transversals(),r]}),/dupliquée/);
 assert.throws(()=>synthetic({explicit:[candidate(T.p,article(I.shared),perspective('fixture-inconnue'))]}),/orpheline/);
 assert.throws(()=>compose({indexes:[x.membership,x.sources,x.angles],extraNodes:[{...x.membership.node(thought(I.p)),matrixStatus:'a_regulariser'}]}),/conflit/);
});
test('fixture : statuts et appréciations documentaires indépendants',()=>{
 const x=synthetic(),g=x.combined,r=transversals()[1];assert.equal(x.qualification.get(r.id),'reserve');assert.equal(g.get(r.type,r.from,r.to).status,'candidate');
 assert.equal(g.get('pensee_article',thought(I.q),article(I.extra)).status,'candidate');
 assert.equal(g.get('pensee_angle_secondaire',thought(I.q),angle(I.beta)).status,'reserve');
 assert.equal(g.get('pensee_recueil',thought(I.q),collection(I.multi)).status,'valide');
 assert.equal(g.node(thought(I.q)).matrixStatus,'a_regulariser');
 assert.equal(g.node(collection(I.autonomous)).matrixStatus,'non_applicable');
 assert.equal(x.sources.sourcesFor('collection',I.autonomous).length,0);
});
test('fixture : retrait d’une famille sans propagation vers les autres',()=>{
 const x=synthetic(),y=synthetic({explicit:[]}),z=synthetic({articleDecisions:[],matrixDecisions:[]});
 assert.deepEqual(x.membership.all(),y.membership.all());assert.deepEqual(x.sources.allAssociations(),y.sources.allAssociations());assert.deepEqual(x.angles.all(),y.angles.all());
 assert.deepEqual(x.combined.all().filter(transverse),z.combined.all().filter(transverse));
 assert.deepEqual(x.sources.allSources(),z.sources.allSources());
 for(const id of [I.p,I.q,I.r,I.s,I.t])assert.equal(x.combined.linksFor(thought(id)).filter(l=>transverse(l.relation)).length,0);
 assert.equal(x.combined.get('pensee_perspective_secondaire',thought(I.p),perspective(P[0])),null);
 assert.equal(x.combined.get('pensee_cycle_associe',thought(I.s),cycle('numerique-telecom')),null);
});
test('fixture : aucun visa déduit d’une qualification favorable',()=>{
 const x=synthetic(),r=transversals()[0],promoted={...r,status:'valide',visa:{reference:r.provenance.reference,version:r.provenance.version,repere:r.provenance.repere,par:r.provenance.par,date:r.provenance.date}};
 assert.equal(x.qualification.get(r.id),'concordance');assert.throws(()=>synthetic({explicit:[promoted]}),/visa non confirmé/);
 assert.throws(()=>defineRelation({...r,status:'valide'}),/sans visa/);
});
test('immutabilité réelle et absence de modification des registres',()=>{
 assert.equal(JSON.stringify({config,fconfig,audit,parts}),before);
 assert(Object.isFrozen(all.all()));assert(Object.isFrozen(all.all()[0].provenance));
 assert.throws(()=>{all.all()[0].status='reserve';},TypeError);
 assert.equal(trans.relations.length,83);assert.equal(qualifications.length,83);
 console.log('3F.3b : 802 relations réelles composées (83 candidates, 719 propriétaires), 709 provenances séparées, 77 concordances / 6 réserves ; fixture 28 relations.');
});
