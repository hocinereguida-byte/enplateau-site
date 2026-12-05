import assert from 'node:assert/strict';
import {test,after} from 'node:test';
import fs from 'node:fs';
import {parse} from 'yaml';
import {createServer} from 'vite';
import {createCollectionRegistry,createHistoricalCollectionRegistry} from '../src/lib/collection-registry.mjs';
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


import {createSourceArticleIndex,createHistoricalSourceArticleIndex} from '../src/lib/source-article-relations.mjs';
const historical=options=>createHistoricalSourceArticleIndex(config,options);
test('709 provenances réelles, aucun visa d’association déduit',()=>{
 const x=historical();
 assert.equal(x.allSources().length,709);assert.equal(x.allAssociations().length,0);
 for(const p of corpus.items){assert.equal(x.source('thought',p.cmsId,p.articleId).collectionId,p.collectionId);assert.equal(x.association('thought',p.cmsId,p.articleId),null);}
 for(const c of corpus.collections){assert.equal(x.source('collection',c.collectionId,c.articleId).collectionSource,c.source);assert.equal(x.sourcesOfArticle(c.articleId).length,c.activeCount+1);assert.equal(x.association('collection',c.collectionId,c.articleId),null);}
 assert.equal(new Set(x.allSources().map(p=>p.articleId)).size,35);
});
test('identités, exclusions, coexistences et statuts inchangés',()=>{
 const x=historical(),before=JSON.stringify(config);
 for(const p of corpus.items){assert.equal(x.node(ref('thought',p.cmsId)).matrixStatus,p.angleStatus);assert.equal(x.node(ref('thought',p.cmsId)).admission,'non_evaluee');assert.equal(x.sourcesFor('thought',p.cmsId).length,1);}
 assert.equal(corpus.items.filter(p=>p.angleStatus==='valide').length,45);
 assert.equal(corpus.items.filter(p=>p.angleStatus==='a_regulariser').length,629);
 for(const p of corpus.items)assert(!['R17-ES-P02','R08-OS-R07','R17-WB-WB02'].includes(p.reference));
 for(const [a,b] of [['p0188','p0189'],['p0357','p0358'],['p0385','p0386'],['p0444','p0445']]){assert.notEqual(x.sourcesFor('thought',a)[0].id,x.sourcesFor('thought',b)[0].id);}
 assert.equal(JSON.stringify(config),before);
});
const a='fixture/article-a',b='fixture/article-b',c='fixture/article-c',one='recueil-fixture-01',two='recueil-fixture-02',three='recueil-fixture-03';
const p=(cmsId,collectionId,articleId)=>({cmsId,collectionId,articleId,key:'fixture|'+cmsId,text:'Texte synthétique '+cmsId,author:'Jean Toksik',angleStatus:'a_regulariser'});
const col=(collectionId,sourceArticleIds,thoughtIds)=>({collectionId,sourceArticleIds,thoughtIds,legacyArticleId:null,legacyUrl:null,source:'https://example.invalid/'+collectionId});
const collections=[col(one,[a,b],['p99901','p99902']),col(two,[a],['p99903']),col(three,[],['p99904'])],thoughts=[p('p99901',one,a),p('p99902',one,b),p('p99903',two,a),p('p99904',three,null)];
const fixtureRegistry=createCollectionRegistry({collections,thoughts,articleIds:[a,b,c],signatures:['Jean Toksik'],legacyCollectionUrl:collectionUrl,permanentId:p=>p.cmsId,legacyThoughtUrl:p=>'/media/punchlines/'+p.cmsId+'/',legacyAnchor:p=>'fixture-'+p.cmsId});
const doc=id=>({source_document_url:'https://example.invalid/'+id,source_document_version:'fixture-v1',validation_document_url:'https://example.invalid/visa/'+id});
const fixtureArticles=[a,b,c].map(id=>({id,data:{...doc(id),format:'entretien'}}));
const evidence={reference:'https://example.invalid/decision',version:'fixture-v1',repere:'fixture',par:'Comité synthétique',date:'2026-12-05'};
const decision=(kind,id,target,status='valide')=>({relation:{type:kind==='thought'?'pensee_article':'recueil_article',from:ref(kind,id),to:ref('article',target),status,provenance:{...evidence,nature:'decision_editoriale',motif:'Motif synthétique'},visa:status==='valide'?evidence:null},articleDocument:doc(target)});
const synthetic=overrides=>createSourceArticleIndex({registry:fixtureRegistry,articles:fixtureArticles,...overrides});
test('sources multiples, partagées et recueil autonome sans source',()=>{
 const x=synthetic();
 assert.deepEqual(x.sourcesFor('collection',one).map(s=>s.articleId),[a,b]);assert.equal(x.sourcesOfArticle(a).length,4);
 assert.equal(x.sourcesFor('collection',three).length,0);assert.equal(x.sourcesFor('thought','p99904').length,0);
 assert.equal(x.allAssociations().length,0);assert.equal(x.source('thought','p99901',b),null);
});
test('associations multiples explicites, distinctes de la provenance et réciproques',()=>{
 const decisions=[decision('thought','p99901',a),decision('thought','p99901',c),decision('collection',one,b),decision('collection',one,c),decision('collection',two,c),decision('collection',three,c)];
 const x=synthetic({decisions,verifyRelationVisa:()=>true});
 assert.equal(x.allAssociations().length,6);
 assert.equal(x.associationsFor(ref('thought','p99901')).length,2);
 assert.equal(x.associationsFor(ref('article',c)).length,4);
 assert.equal(x.association('thought','p99901',c).status,'valide');assert.equal(x.source('thought','p99901',c),null);
 assert.equal(x.association('thought','p99902',b),null);assert.equal(x.association('thought','p99904',c),null);
 assert.equal(x.association('collection',three,c).status,'valide');assert.equal(x.sourcesFor('collection',three).length,0);
 assert.equal(x.associationsFor(ref('article',c)).find(l=>l.other.id==='p99901').direction,'inverse');
 assert.equal(x.node(ref('article',c)).admission,'non_evaluee');
});
test('candidates et réserves non promues, absence non matérialisée',()=>{
 const x=synthetic({decisions:[decision('thought','p99901',c,'candidate'),decision('collection',one,b,'reserve')]});
 assert.equal(x.association('thought','p99901',c).status,'candidate');assert.equal(x.association('collection',one,b).status,'reserve');assert.equal(x.association('thought','p99902',c),null);
});
test('validation explicite obligatoire et provenance historique insuffisante',()=>{
 const d=decision('thought','p99901',a);
 assert.throws(()=>synthetic({decisions:[d]}),/visa non confirmé/);
 assert.throws(()=>synthetic({decisions:[d],verifyRelationVisa:()=>false}),/visa non confirmé/);
 const historical=structuredClone(d);historical.relation.provenance.nature='registre_historique';
 assert.throws(()=>synthetic({decisions:[historical],verifyRelationVisa:()=>true}),/décision éditoriale/);
 const stale=structuredClone(d);stale.articleDocument.source_document_version='autre';
 assert.throws(()=>synthetic({decisions:[stale],verifyRelationVisa:()=>true}),/version/);
});
test('doublons, sources orphelines et associations hors périmètre rejetés',()=>{
 const d=decision('thought','p99901',a),verifyRelationVisa=()=>true;
 assert.throws(()=>synthetic({decisions:[d,d],verifyRelationVisa}));
 assert.throws(()=>synthetic({decisions:[decision('thought','p99999',a)],verifyRelationVisa}));
 assert.throws(()=>synthetic({decisions:[decision('collection',one,'fixture/absent')],verifyRelationVisa}));
 assert.throws(()=>synthetic({articles:fixtureArticles.filter(x=>x.id!==b)}));
 const bad=structuredClone(d);bad.relation.type='pensee_angle';bad.relation.to=ref('angle','fixture-angle');
 assert.throws(()=>synthetic({decisions:[bad],verifyRelationVisa}));
});
test('immutabilité, aucune relation matricielle ni publication',()=>{
 const before=JSON.stringify(config),x=historical();
 assert.equal(JSON.stringify(config),before);assert(Object.isFrozen(x.allSources()));assert(Object.isFrozen(x.allSources()[0]));
 assert.throws(()=>{x.allSources()[0].articleId='autre';},TypeError);
 assert.equal(x.allAssociations().length,0);
 console.log('3E.2b : 674 provenances de pensées, 35 provenances de recueils, zéro association éditoriale inventée.');
});
