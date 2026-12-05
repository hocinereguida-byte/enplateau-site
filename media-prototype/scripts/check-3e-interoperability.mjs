import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createRelationIndex} from '../src/lib/editorial-relations.mjs';
import {ids as I,ref,inputs,registryFor,build,legacyUrl,articleDecisions,matrixDecisions,articleDecision,matrixDecision} from './fixtures/relations-3e.mjs';
const thought=id=>ref('thought',id),collection=id=>ref('collection',id),angle=id=>ref('angle',id),article=id=>ref('article',id);
const get=(x,type,a,b)=>x.get(type,a,b);

test('fixture commune : 4 recueils, 5 pensées, 3 articles, 3 angles et identités stables',()=>{
 const x=build(),m=x.membership;
 assert.equal(x.registry.all().length,4);assert.equal(m.all().length,5);
 assert.equal(x.sources.allSources().length,6);assert.equal(x.sources.allAssociations().length,7);assert.equal(x.angles.all().length,10);
 for(const c of x.registry.all()){
  assert.deepEqual(m.linksFor(collection(c.collectionId)).map(l=>l.other.id),c.thoughtIds);
  for(const p of c.thoughts){assert.equal(m.linksFor(thought(p.cmsId)).length,1);assert.equal(get(m,'pensee_recueil',thought(p.cmsId),collection(c.collectionId)).status,'valide');}
 }
});
test('recueil autonome ou vide : aucune identité ni route déduite',()=>{
 const x=build();
 for(const id of [I.autonomous,I.empty]){
  assert.equal(x.registry.get(id).legacyUrl,null);assert.deepEqual(x.sources.sourcesFor('collection',id),[]);
 }
 assert.equal(x.registry.get(I.empty).thoughts.length,0);
 assert.equal(x.sources.associationsFor(collection(I.autonomous)).length,2);
 assert.equal(x.registry.fromLegacyArticle(I.shared).collectionId,I.multi);
 assert.equal(x.registry.fromLegacyArticle(I.other),null);
 assert.equal(x.registry.fromLegacyUrl(legacyUrl(I.other)),null);
});
test('sources partagées et multiples ne propagent aucune association',()=>{
 const x=build();
 assert.deepEqual(x.registry.forSourceArticle(I.shared).map(c=>c.collectionId),[I.multi,I.sharedCollection]);
 assert.deepEqual(x.sources.sourcesFor('collection',I.multi).map(s=>s.articleId),[I.shared,I.other]);
 assert.equal(x.sources.association('thought',I.p,I.shared),null);
 assert.equal(x.sources.association('thought',I.r,I.extra),null);
 assert.equal(x.sources.association('thought',I.s,I.shared),null);
 assert.equal(x.sources.source('collection',I.autonomous,I.shared),null);
 assert.equal(x.sources.association('thought',I.p,I.extra).status,'valide');
});
test('angles propriétaires et secondaires ne se propagent ni vers les recueils ni vers leurs pensées',()=>{
 const x=build();
 assert.equal(get(x.angles,'pensee_angle',thought(I.p),angle(I.alpha)).status,'valide');
 assert.equal(get(x.angles,'pensee_angle',thought(I.q),angle(I.alpha)),null);
 assert.equal(get(x.angles,'recueil_angle',collection(I.autonomous),angle(I.beta)),null);
 assert.equal(x.angles.linksFor(thought(I.r)).length,0);
 assert.equal(x.angles.linksFor(thought(I.p)).length,3);
 assert.equal(x.angles.linksFor(collection(I.multi)).length,3);
 assert.equal(x.angles.linksFor(thought(I.s)).length,1);
});
test('statuts indépendants dans les trois index',()=>{
 const x=build();
 for(const p of inputs().thoughts){
  for(const n of [x.membership.node(thought(p.cmsId)),x.sources.node(thought(p.cmsId)),x.angles.node(thought(p.cmsId))]){
   assert.equal(n.admission,'non_evaluee');assert.equal(n.matrixStatus,p.angleStatus);
  }
 }
 assert.equal(x.sources.association('thought',I.q,I.extra).status,'candidate');
 assert.equal(get(x.angles,'pensee_angle_secondaire',thought(I.q),angle(I.beta)).status,'reserve');
 assert.equal(get(x.membership,'pensee_recueil',thought(I.q),collection(I.multi)).status,'valide');
 assert.equal(x.angles.node(thought(I.s)).matrixStatus,'a_regulariser');
});
test('les trois contrats sont composables dans 3A sans collisions de clés typées',()=>{
 const x=build(),edges=[...x.membership.all(),...x.sources.allAssociations(),...x.angles.all()];
 const nodes=new Map();
 for(const e of edges)for(const r of [e.from,e.to]){
  const n=x.membership.node(r)??x.sources.node(r)??x.angles.node(r);
  nodes.set(JSON.stringify([r.kind,r.id]),n);
 }
 const ids=new Set(edges.map(e=>e.id));assert.equal(ids.size,22);
 const combined=createRelationIndex({nodes:[...nodes.values()],relations:edges,verifyValidatedRelation:e=>ids.has(e.id)});
 assert.equal(combined.all().length,22);
 for(const kind of ['thought','collection','angle'])assert.equal(combined.node(ref(kind,I.p)).kind,kind);
 for(const e of edges){
  assert.equal(combined.linksFor(e.from).find(l=>l.relation.id===e.id).relation.id,e.id);
  assert.equal(combined.linksFor(e.to).find(l=>l.relation.id===e.id).relation.id,e.id);
 }
});
test('collisions de corpus, de route et d’ancre : aucune résolution arbitraire',()=>{
 const data=inputs();data.collections[1].legacyArticleId=I.shared;data.collections[1].legacyUrl=legacyUrl(I.shared);
 assert.throws(()=>registryFor(data));
 const duplicate=inputs();duplicate.thoughts[1].cmsId=I.p;assert.throws(()=>registryFor(duplicate));
 const bad=inputs();bad.thoughts[1].collectionId=I.sharedCollection;assert.throws(()=>registryFor(bad));
 const x=build();
 assert.equal(x.registry.fromLegacyAnchor(legacyUrl(I.shared),'fixture-ambigu'),null);
 assert.equal(x.registry.fromLegacyAnchor(legacyUrl(I.shared),I.p).cmsId,I.p);
 assert.equal(x.registry.fromLegacyAnchor(legacyUrl(I.shared),I.q).cmsId,I.q);
});
test('doublons, orphelins et cardinalités exclusives refusés',()=>{
 const a=articleDecisions()[0],b=matrixDecisions()[0];
 assert.throws(()=>build({article:[a,a]}));assert.throws(()=>build({matrix:[b,b]}));
 assert.throws(()=>build({article:[articleDecision('thought','p99999',I.extra)]}));
 assert.throws(()=>build({matrix:[matrixDecision('recueil_angle','recueil-inconnu',I.beta)]}));
 assert.throws(()=>build({matrix:[matrixDecision('recueil_angle',I.multi,I.alpha),matrixDecision('recueil_angle',I.multi,I.beta)]}),/cardinalité/);
 assert.throws(()=>build({matrix:[matrixDecision('pensee_angle_secondaire',I.p,I.alpha)]}),/redondant/);
});
test('autorités séparées : un visa ne valide jamais une autre famille',()=>{
 assert.throws(()=>build({memberOptions:{verifyMembership:()=>false}}),/visa non confirmé/);
 assert.throws(()=>build({sourceOptions:{verifyRelationVisa:()=>false}}),/visa non confirmé/);
 assert.throws(()=>build({matrixOptions:{verifyRelationVisa:()=>false}}),/visa non confirmé/);
 assert.throws(()=>build({matrixOptions:{verifyHistorical:()=>false}}),/visa non confirmé/);
 const a=articleDecisions(),m=matrixDecisions();a[0].articleDocument.source_document_version='autre';
 assert.throws(()=>build({article:a}),/version/);m[0].angleVisaReference='https://example.invalid/autre';
 assert.throws(()=>build({matrix:m}),/preuve matricielle/);
});
test('immutabilité et absence de propagation après changement d’une seule famille',()=>{
 const data=inputs(),a=articleDecisions(),m=matrixDecisions(),before=JSON.stringify({data,a,m});
 const x=build({data,article:a,matrix:m}),noArticle=build({data,article:[],matrix:m}),noMatrix=build({data,article:a,matrix:[]});
 assert.deepEqual(x.membership.all(),noArticle.membership.all());assert.deepEqual(x.membership.all(),noMatrix.membership.all());
 assert.deepEqual(x.angles.all(),noArticle.angles.all());assert.deepEqual(x.sources.allAssociations(),noMatrix.sources.allAssociations());
 assert.deepEqual(x.sources.allSources(),noArticle.sources.allSources());assert.equal(noMatrix.angles.all().length,2);
 assert.equal(JSON.stringify({data,a,m}),before);
 for(const edge of [x.membership.all()[0],x.sources.allAssociations()[0],x.angles.all()[0]])assert.throws(()=>{edge.to.id='autre';},TypeError);
 console.log('3E.3 : 22 arêtes composables, 6 provenances distinctes, 5 pensées, 4 recueils synthétiques ; aucune propagation automatique.');
});
