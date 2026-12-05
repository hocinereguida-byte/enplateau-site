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

import {createContentEligibility} from '../src/lib/content-eligibility.mjs';
import {createHistoricalMembershipIndex} from '../src/lib/thought-membership.mjs';
import {createHistoricalPerspectiveIndex} from '../src/lib/perspective-candidates.mjs';
import {createHistoricalSectorIndex} from '../src/lib/sector-candidates.mjs';
import {createRelationIndex} from '../src/lib/editorial-relations.mjs';
import {build,ids as I} from './fixtures/relations-3e.mjs';
const {isPublic,validClassification}=await server.ssrLoadModule('/src/lib/editorial.ts');
const {siteSettings}=await server.ssrLoadModule('/src/lib/site-settings.ts');
const {selectContextualSubjects}=await server.ssrLoadModule('/src/lib/subject-catalogue.ts');
const now=new Date('2026-12-05T12:00:00+01:00'),policy={isAdmitted:d=>isPublic(d,now),hasValidClassification:validClassification};
const collections=createHistoricalCollectionRegistry(config);
const setup={registry,angles,compatibility,articles,collections,corpusUsage:corpus.usage,policy,environment:siteSettings},make=overrides=>createContentEligibility({...setup,...overrides});
const known=articles.find(a=>a.id==='industrie/ind-c1-cst-01-brouillon'),grand=articles.find(a=>a.id==='industrie/ind-c4-rss-04-philippe-lardelaguere'),analysis=articles.find(a=>a.id==='industrie/ind-c1-cst-regard-croise-01-brouillon');
const change=(a,data)=>articles.map(x=>x.id===a.id?{...x,data:{...x.data,...data}}:x);
const ref=(kind,id)=>({kind,id});
import {createEditorialCatalogue,createHistoricalEditorialCatalogue} from '../src/lib/editorial-catalogue.mjs';
import {createCollectionRegistry} from '../src/lib/collection-registry.mjs';
import {createHistoricalMatrixRelationIndex} from '../src/lib/matrix-thought-relations.mjs';
import {createHistoricalSourceArticleIndex} from '../src/lib/source-article-relations.mjs';
const {cycleCatalogue,publicPerspectives,urlOf,publicCycleLabel}=await server.ssrLoadModule('/src/lib/editorial.ts');
const {displayedAuthor,canonicalAuthor}=await server.ssrLoadModule('/src/lib/authors.ts');
const signatures=['Jean Toksik','Oscar Sansfroid','Lola Genzed','Thierry Chmonfils','Emma Santhune','Winnie Bouba'];
const args={...config,policy,environment:siteSettings,cycles:cycleCatalogue,perspectives:publicPerspectives,signatures,articleUrl:urlOf,thoughtUrl:punchlineUrl,displayedAuthor,canonicalAuthor,publicCycleLabel};
const catalogue=overrides=>createHistoricalEditorialCatalogue({...args,...overrides});
const generic=overrides=>createEditorialCatalogue({...args,collections,corpusUsage:corpus.usage,...overrides});
import {createOwnerSelection,createHistoricalOwnerSelection} from '../src/lib/owner-selection.mjs';
import {createSubjectAnalysisIndex} from '../src/lib/subject-analysis-relations.mjs';
const sel=overrides=>createHistoricalOwnerSelection({...args,...overrides});
const sorted=x=>[...x].sort(),articleIds=x=>sorted(x.articles.map(a=>a.id));
const direct=x=>[...x.articles,...x.subjects,...x.thoughts,...x.collections];
const catalogueActual=catalogue(),matrix=createHistoricalMatrixRelationIndex(config);
const base={catalogue:catalogueActual,registry,angles,matrix};
import {createReadingSelection,createHistoricalReadingSelection} from '../src/lib/reading-selection.mjs';
import {createHistoryDecryptageIndex} from '../src/lib/history-decryptage-relations.mjs';
const dossiers=json('content/rubriques/dossiers-publics-v88.json');
const reading=overrides=>createHistoricalReadingSelection({...args,dossiers,...overrides});
const storyId=known.id,rcId=analysis.id,ind='industrie|C1|CST',imm='immobilier|C1|territoire-reconversion';
import {createThoughtCollectionSelection,createHistoricalThoughtCollectionSelection} from '../src/lib/thought-collection-selection.mjs';
const library=overrides=>createHistoricalThoughtCollectionSelection({...args,...overrides});
test('674 pensées, 35 recueils, six signatures, exclusions et coexistences',()=>{
 const x=library(),v=x.library();assert.equal(v.thoughts.length,674);assert.equal(v.collections.length,35);assert.equal(new Set(v.thoughts.map(p=>p.id)).size,674);
 for(const [s,n] of Object.entries({'Jean Toksik':112,'Oscar Sansfroid':105,'Lola Genzed':109,'Thierry Chmonfils':121,'Emma Santhune':110,'Winnie Bouba':117})){const r=x.library({signature:s});assert.equal(r.thoughts.length,n);assert(r.thoughts.every(p=>p.signature===s));}
 for(const ref of ['R17-ES-P02','R08-OS-R07','R17-WB-WB02'])assert(!v.thoughts.some(p=>p.reference===ref));
 for(const pair of [['p0188','p0189'],['p0357','p0358'],['p0385','p0386'],['p0444','p0445']]){const [a,b]=pair.map(id=>x.byThought(id).thought);assert.equal(a.reference,b.reference);assert.notEqual(a.id,b.id);}
});
test('674 appartenances : ordre historique, relation unique et réciprocité',()=>{
 const x=library();
 for(const c of collections.all()){const r=x.byCollection(c.collectionId);assert.equal(r.collection.id,c.collectionId);assert.equal(r.identifiedCount,c.thoughtIds.length);assert.deepEqual(r.members.map(l=>l.content.id),c.thoughtIds);
  for(const l of r.members){const b=x.byThought(l.content.id).collection;assert.equal(b.content.id,c.collectionId);assert.equal(b.relation,l.relation);assert.equal(b.direction,'directe');assert.equal(l.direction,'inverse');}}
});
test('709 provenances ne donnent aucune association complémentaire',()=>{
 const x=library();let count=0;
 for(const a of articles){const g=x.byArticle(a.id),p=x.inspectProvenance(ref('article',a.id));count+=p.length;assert.equal(g.thoughts.length,0);assert.equal(g.collections.length,0);assert(p.every(r=>!r.association&&!r.navigable));}
 assert.equal(count,709);
 for(const p of corpus.items){assert.equal(x.inspectProvenance(ref('thought',p.cmsId))[0].reference.articleId,p.articleId);assert.equal(x.byThought(p.cmsId).articleAssociations.length,0);}
});
test('45 pensées propriétaires, 629 sans angle et aucun recueil hérité',()=>{
 const x=library();let n=0;
 for(const a of angles.angles){const g=x.byAngle(a.id);assert.equal(g.secondary.length,0);assert(g.owner.every(l=>l.content.kind==='thought'));assert.deepEqual(sorted(g.owner.map(l=>l.content.id)),sorted(corpus.items.filter(p=>p.angleId===a.id).map(p=>p.cmsId)));n+=g.owner.length;}
 assert.equal(n,45);
 for(const p of corpus.items){const m=x.byThought(p.cmsId).matrix;assert.equal(m.owner.length,p.angleStatus==='valide'?1:0);assert.equal(m.secondary.length,0);}
 for(const c of corpus.collections){const m=x.byCollection(c.collectionId).matrix;assert.deepEqual(m,{owner:[],secondary:[]});}
});
test('retrait de source et production : identité et provenance conservées, accès suspendus',()=>{
 const x=library({articles:change(known,{published:false})}),ps=corpus.items.filter(p=>p.articleId===known.id);assert(ps.length>0);
 for(const p of ps){const v=x.byThought(p.cmsId);assert(v.known);assert.equal(v.thought,null);assert.equal(v.collection,null);assert.equal(x.inspectProvenance(ref('thought',p.cmsId)).length,1);}
 const c=x.byCollection(ps[0].collectionId);assert(c.known);assert.equal(c.collection,null);assert.equal(c.members.length,0);assert.equal(c.identifiedCount,ps.length);
 const y=library({environment:{environment:'production',indexable:true}});assert.equal(y.library().thoughts.length,0);assert.equal(y.library().collections.length,0);assert.equal(y.byAngle('TOU-C3-U1-TEC-01').owner.length,0);
});
test('compatibilité avec la lecture 3G.3a sans recommandation automatique',()=>{
 const x=library(),r=reading();for(const id of ids){assert.equal(x.byArticle(id).article.id,id);assert.equal(x.byArticle(id).thoughts.length,0);assert.equal(r.forArticle(id).counterpart,null);}
 const trans=json('content/programmation/compatibilite-rattachements-transversaux-v90.json');assert.equal(trans.relations.length,83);assert(trans.relations.every(e=>e.status==='candidate'));assert.equal(catalogueActual.relationCount(),0);
});
// Les états d'éligibilité synthétiques sont injectés séparément des visas 3E.
// Aucune fixture n'est enregistrée ni admise dans le véritable catalogue.
function synthetic({blocked=[],article,matrix}={}){
 const x=build({...(article===undefined?{}:{article}),...(matrix===undefined?{}:{matrix})});
 const rows=[...x.registry.all().flatMap(c=>[{kind:'collection',id:c.collectionId,thoughtIds:c.thoughtIds,sourceArticleIds:c.sourceArticleIds,eligibility:{eligible:!blocked.includes('collection:'+c.collectionId),matrixStatus:'non_applicable'}},...c.thoughts.map(p=>({kind:'thought',id:p.cmsId,signature:p.author,collectionId:p.collectionId,sourceArticleId:p.articleId,eligibility:{eligible:!blocked.includes('thought:'+p.cmsId),matrixStatus:p.angleStatus}}))]),...[I.shared,I.other,I.extra].map(id=>({kind:'article',id,eligibility:{eligible:!blocked.includes('article:'+id)}})),...[I.alpha,I.beta,I.gamma].map(id=>({kind:'angle',id,eligibility:{eligible:false,matrixStatus:'valide'}}))].map(r=>Object.freeze({...r,identityKey:JSON.stringify([r.kind,r.id])}));
 const cat={all:kind=>rows.filter(r=>!kind||r.kind===kind),get:r=>rows.find(x=>x.kind===r.kind&&x.id===r.id)??null};
 return {selection:createThoughtCollectionSelection({catalogue:cat,membership:x.membership,sources:x.sources,matrix:x.angles}),...x,cat};
}
test('fixtures : associations multiples validées, réciproques et distinctes des sources',()=>{
 const {selection:x}=synthetic();
 const a=x.byThought(I.p);assert.equal(a.articleAssociations.length,2);assert.equal(a.collection.content.id,I.multi);
 for(const l of a.articleAssociations){const back=x.byArticle(l.content.id).thoughts.find(b=>b.content.id===I.p);assert.equal(back.relation,l.relation);assert.equal(back.direction,'inverse');}
 assert.equal(x.inspectProvenance(ref('thought',I.p)).length,1);assert.equal(x.byThought(I.q).articleAssociations.length,0);assert.equal(x.byCollection(I.sharedCollection).articleAssociations.length,0);
 assert.equal(x.byCollection(I.autonomous).articleAssociations.length,2);assert.equal(x.inspectProvenance(ref('collection',I.autonomous)).length,0);
 assert.equal(x.byArticle(I.extra).collections.length,1);assert.equal(x.byArticle(I.shared).thoughts.length,0);
});
test('fixtures : angles multiples, secondaires distincts et états indépendants',()=>{
 const {selection:x}=synthetic();
 const p=x.byThought(I.p);assert.equal(p.matrix.owner.length,1);assert.equal(p.matrix.secondary.length,2);
 for(const l of [...p.matrix.owner,...p.matrix.secondary]){const a=x.byAngle(l.content.id),back=[...a.owner,...a.secondary].find(b=>b.relation.id===l.relation.id);assert.equal(back.relation,l.relation);}
 assert.equal(x.byThought(I.q).matrix.secondary.length,0);assert.equal(x.byThought(I.s).matrix.owner.length,0);assert.equal(x.byThought(I.s).matrix.secondary.length,1);
 assert.equal(x.byThought(I.s).thought.eligibility.matrixStatus,'a_regulariser');
 assert.equal(x.byCollection(I.multi).matrix.owner.length,1);assert.equal(x.byCollection(I.multi).matrix.secondary.length,2);assert.equal(x.byCollection(I.autonomous).matrix.owner.length,0);
});
test('fixtures : admission indépendante et autonomie sans propagation',()=>{
 const {selection:x}=synthetic({blocked:['collection:'+I.multi,'thought:'+I.s,'article:'+I.other]});
 assert.equal(x.byCollection(I.multi).collection,null);assert.equal(x.byCollection(I.multi).members.length,0);
 assert(x.byThought(I.p).thought);assert.equal(x.byThought(I.p).collection,null);assert.equal(x.byThought(I.p).articleAssociations.length,1);
 assert.equal(x.byArticle(I.other).article,null);assert.equal(x.byArticle(I.other).thoughts.length,0);
 assert.equal(x.byThought(I.s).thought,null);assert.equal(x.byCollection(I.autonomous).members.length,1);
 assert.equal(x.byCollection(I.empty).identifiedCount,0);assert.deepEqual(x.byCollection(I.empty).members,[]);
 const real=make({collections:build().registry});assert.equal(real.collection(I.autonomous).admission,'non_evaluee');assert.equal(real.collection(I.autonomous).eligible,false);
});
test('fixtures : retrait d’une famille sans propagation, collisions typées',()=>{
 const {selection:x}=synthetic(),{selection:y}=synthetic({article:[],matrix:[]});
 assert.deepEqual(x.byThought(I.p).collection,y.byThought(I.p).collection);assert.deepEqual(x.inspectProvenance(ref('collection',I.multi)),y.inspectProvenance(ref('collection',I.multi)));
 assert.equal(y.byThought(I.p).matrix.owner.length,1);assert.equal(y.byThought(I.p).matrix.secondary.length,0);assert.equal(y.byThought(I.p).articleAssociations.length,0);
 assert.equal(x.byThought(I.p).thought.id,x.byCollection(I.autonomous).collection.id);assert.notEqual(x.byThought(I.p).thought.identityKey,x.byCollection(I.autonomous).collection.identityKey);
});
test('sélections vides, inconnues, compteurs et immutabilité',()=>{
 const before=JSON.stringify({registry,angles,articles,corpus}),x=library();
 assert.equal(x.byThought('p99999').known,false);assert.equal(x.byCollection('inconnue').known,false);assert.equal(x.byArticle('fixture/inconnu').known,false);assert.equal(x.byAngle('inconnu').known,false);
 assert.equal(x.library({signature:'inconnue'}).thoughts.length,0);assert.deepEqual(x.inspectProvenance(ref('thought','p99999')),[]);
 const s=x.byCollection(corpus.collections[0].collectionId);assert(Object.isFrozen(s.members));assert.throws(()=>s.members.push({}),TypeError);
 assert.equal(JSON.stringify({registry,angles,articles,corpus}),before);
 console.log('3G.3b : 674 pensées, 35 recueils, 674 appartenances, 709 provenances, 45 angles propriétaires, 629 à régulariser, zéro association complémentaire historique.');
});
test('refus des appartenances et provenances manquantes ou dupliquées',()=>{
 const {cat,membership,sources,angles:matrix}=synthetic(),args={catalogue:cat,membership,sources,matrix};
 assert.throws(()=>createThoughtCollectionSelection({...args,membership:{...membership,all:()=>[]}}),/appartenance manquante/);
 assert.throws(()=>createThoughtCollectionSelection({...args,sources:{...sources,allSources:()=>[]}}),/provenance manquante/);
 assert.throws(()=>createThoughtCollectionSelection({...args,matrix:{...matrix,all:()=>[...matrix.all(),matrix.all()[0]]}}));
});
