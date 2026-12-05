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
import {createTransversalSelection,createHistoricalTransversalSelection} from '../src/lib/transversal-selection.mjs';
import {ownerCycleFromPublicAlias} from '../src/lib/subject-identity.mjs';
import {relationId} from '../src/lib/editorial-relations.mjs';
import {transversals} from './fixtures/relations-3f.mjs';
const transversalCompatibility=json('content/programmation/compatibilite-rattachements-transversaux-v90.json'),documentaryAudit=json('docs/audit-rattachements-transversaux-v90-3f3a.json'),documentaryParts=documentaryAudit.parts.map(json),perspectiveRegistry=json('content/rubriques/perspectives-publics-v89.json');
const transArgs={...args,transversalCompatibility,documentaryAudit,documentaryParts,perspectiveRegistry},selection=overrides=>createHistoricalTransversalSelection({...transArgs,...overrides});
test('83 candidates historiques, qualifications exactes et aucune sélection autorisée',()=>{
 const x=selection(),docs=x.inspectDocumentary();assert.equal(docs.length,83);assert.equal(new Set(docs.map(d=>d.id)).size,83);
 assert.equal(docs.filter(d=>d.relation.type==='article_perspective_secondaire').length,60);assert.equal(docs.filter(d=>d.relation.type==='article_cycle_associe').length,23);
 assert.equal(docs.filter(d=>d.document.qualification==='concordance').length,77);assert.equal(docs.filter(d=>d.document.qualification==='reserve').length,6);
 assert(docs.every(d=>d.relation.status==='candidate'&&d.relation.visa===null&&d.internalOnly&&!d.navigable));
 for(const a of catalogueActual.all())assert.equal(x.select(ref(a.kind,a.id)).count,0);
});
test('réciprocité documentaire et conservation exacte des motifs et alias',()=>{
 const x=selection();
 for(const d of x.inspectDocumentary()){
  const e=d.relation,a=x.documentaryFor(e.from).find(r=>r.id===e.id),b=x.documentaryFor(e.to).find(r=>r.id===e.id);
  assert.equal(a.document,b.document);assert.equal(a.relation,b.relation);assert.equal(a.direction,'directe');assert.equal(b.direction,'inverse');
  assert.equal(d.document.originalMotif,e.provenance.motif);assert.deepEqual(d.document.sourceProvenance,e.provenance);
  assert.deepEqual(d.document.sourceTarget,transversalCompatibility.relations.find(r=>r.id===e.id).sourceTarget);
 }
 const n=x.documentaryFor(ref('cycle','numerique-telecom'));assert.equal(n.length,3);assert(n.every(d=>d.document.sourceTarget.id==='numerique'));
 assert.deepEqual(x.byPublicCycle('numerique'),x.select(ref('cycle','numerique-telecom')));
 assert.throws(()=>x.select(ref('cycle','numerique')),/Alias public/);
});
test('admission indépendante : documentation historique conservée hors environnement',()=>{
 const x=selection({environment:{environment:'production',indexable:true}}),y=selection();
 assert.deepEqual(x.inspectDocumentary(),y.inspectDocumentary());assert.equal(x.select(ref('article',known.id)).count,0);
 const z=selection({articles:change(known,{published:false})});assert.deepEqual(z.inspectDocumentary(),y.inspectDocumentary());
});
test('aucune propagation vers les sélections propriétaires, de lecture et de pensées',()=>{
 const x=selection(),o=sel(),r=reading(),p=library();
 for(const e of transversalCompatibility.relations){assert(!o.select(e.to).articles.some(a=>a.id===e.from.id));assert.equal(x.select(e.from).count,0);}
 assert(ids.every(id=>r.forArticle(id).counterpart===null&&p.byArticle(id).thoughts.length===0&&p.byArticle(id).collections.length===0));
 assert.equal(p.library().thoughts.length,674);assert.equal(p.library().collections.length,35);assert.equal(catalogueActual.relationCount(),0);
});
test('refus des qualifications altérées, manquantes ou dupliquées',()=>{
 const changeDoc=fn=>{const p=structuredClone(documentaryParts);fn(p,p[0].groups.concordance[0]);return p;};
 for(const fn of [(p,d)=>d.originalMotif+=' altéré',(p,d)=>d.status='valide',(p,d)=>d.sourceTarget.id='inconnu',(p,d)=>p[0].groups.concordance.pop(),(p,d)=>{p[0].groups.concordance.push(d);p[0].totals.concordance++;}])assert.throws(()=>selection({documentaryParts:changeDoc(fn)}));
 const c=structuredClone(transversalCompatibility);c.relations[0].status='valide';assert.throws(()=>selection({transversalCompatibility:c}));
});
const T={p:'article_perspective_secondaire',c:'article_cycle_associe',a:'article_angle_secondaire',pp:'pensee_perspective_secondaire',pc:'pensee_cycle_associe',aa:'article_article_transversal',ss:'sujet_sujet_transversal'};
const A=ref('article',I.shared),B=ref('article',I.other),D=ref('article',I.extra),P=ref('perspective','finance-investissement'),Q=ref('perspective','operations-organisation'),N=ref('cycle','numerique-telecom'),C=ref('cycle','industrie'),S=ref('subject','fixture|C1|U1'),U=ref('subject','fixture|C1|U2'),H=ref('thought',I.p),G=ref('angle',I.beta);
const k=r=>JSON.stringify([r.kind,r.id]);
const proof=(type,from,to,status='valide')=>{const base={reference:'https://example.invalid/fixture-3g3c',version:'TEST-1',repere:relationId(type,from,to),par:'Autorité synthétique',date:'2026-12-05'};return {type,from,to,status,provenance:{...base,nature:'decision_editoriale',motif:'Rapprochement synthétique explicite'},visa:status==='valide'?base:null};};
const rawEdges=()=>[
 proof(T.p,A,P),proof(T.p,A,Q),proof(T.c,A,N),proof(T.c,A,C),proof(T.p,B,P,'candidate'),proof(T.c,B,N,'reserve'),proof(T.aa,A,B),proof(T.aa,B,D),proof(T.ss,S,U),proof(T.pp,H,P),proof(T.pc,H,N),proof(T.a,A,G)
];
function synthetic({blocked=[],relations=rawEdges(),allowVisa=true,extraIndexes=[]}={}){
 const x=build();
 const rows=[A,B,D,P,Q,N,C,S,U,H,G,ref('collection',I.autonomous),ref('angle',I.alpha)].map(r=>({...r,identityKey:k(r),...(r.kind==='article'?{format:'petit-entretien',cycle:'fixture',perspectiveId:'droit-regulation',subjectId:S.id}:{}),eligibility:{identity:'concordante',eligible:!['cycle','perspective','angle'].includes(r.kind)&&!blocked.includes(k(r)),admission:['cycle','perspective','angle'].includes(r.kind)?'non_applicable':blocked.includes(k(r))?'non_admise':'admise',matrixStatus:r.kind==='angle'||r.kind==='thought'?'valide':'non_applicable',route:{active:false}}}));
 const nodes=rows.map(r=>({...ref(r.kind,r.id),format:r.format??null,admission:r.eligibility.admission,matrixStatus:r.eligibility.matrixStatus}));
 const index=createRelationIndex({nodes,relations,verifyValidatedRelation:e=>allowVisa&&e.visa.reference==='https://example.invalid/fixture-3g3c'&&e.visa.repere===e.id});
 const cat={get:r=>rows.find(x=>k(x)===k(r))??null,fromPublicCycle:id=>rows.find(x=>x.kind==='cycle'&&x.id===ownerCycleFromPublicAlias(id))??null};
 return {selection:createTransversalSelection({catalogue:cat,indexes:[index,...extraIndexes]}),index,cat,fixture:x};
}
test('fixtures : associations validées multiples, candidats et réserves exclus',()=>{
 const {selection:x,index}=synthetic(),a=x.select(A);assert.equal(a.count,6);assert.equal(a.links.filter(l=>l.other.kind==='perspective').length,2);assert.equal(a.links.filter(l=>l.other.kind==='cycle').length,2);
 for(const l of a.links){const back=x.select(l.other).links.find(b=>b.id===l.id);assert.equal(back.relation,l.relation);assert.equal(l.relation.status,'valide');assert.equal(l.navigable,false);}
 assert.equal(x.select(B).count,2);assert.equal(x.select(P).count,2);assert.equal(x.inspectDocumentary().length,0);
 assert.equal(index.all().filter(e=>e.status==='candidate'||e.status==='reserve').length,2);
});
test('fixtures : symétrie sans duplication ni transitivité, sujets et pensées explicites',()=>{
 const {selection:x}=synthetic();const a=x.select(A),b=x.select(B);
 const ab=a.links.find(l=>l.relation.type===T.aa);assert.equal(ab.direction,'symetrique');assert.equal(b.links.find(l=>l.id===ab.id).relation,ab.relation);
 assert(!a.links.some(l=>l.other.id===D.id));assert.equal(x.select(S).links[0].other.id,U.id);assert.equal(x.select(U).links[0].other.id,S.id);
 assert.equal(x.select(H).count,2);assert.equal(x.select(ref('collection',I.autonomous)).count,0);assert.equal(x.select(G).count,1);
});
test('fixtures : alias numérique, admissions séparées et référentiels non diffusables',()=>{
 const {selection:x}=synthetic();assert.deepEqual(x.byPublicCycle('numerique'),x.select(N));assert.equal(x.select(N).count,2);
 const {selection:y}=synthetic({blocked:[k(A),k(S),k(H)]});assert.equal(y.select(A).count,0);assert.equal(y.select(P).count,0);assert.equal(y.select(N).count,0);assert.equal(y.select(U).count,0);assert.equal(y.select(B).count,1);
 assert.equal(x.select(P).links.every(l=>l.other.eligibility.eligible),true);
});
test('fixtures : collisions, visas non confirmés, endpoints inconnus et aucun héritage',()=>{
 assert.throws(()=>synthetic({allowVisa:false}),/visa non confirmé/);
 const r=rawEdges();assert.throws(()=>synthetic({relations:[...r,r[0]]}),/dupliquée/);
 assert.throws(()=>synthetic({relations:[...r,proof(T.p,A,ref('perspective','inconnue'))]}),/orpheline/);
 const {index,cat}=synthetic();assert.throws(()=>createTransversalSelection({catalogue:cat,indexes:[index,index]}),/dupliquée/);
 const x=synthetic().selection,y=synthetic({relations:[]}).selection;assert.equal(y.select(A).count,0);assert.equal(y.select(H).count,0);assert.equal(x.select(ref('collection',I.autonomous)).count,0);
});
test('sélections inconnues, immutabilité et absence de route active',()=>{
 const before=JSON.stringify({transversalCompatibility,documentaryAudit,documentaryParts,registry,angles,corpus}),x=selection();
 assert.equal(x.select(ref('article','fixture/inconnu')).known,false);assert.equal(x.byPublicCycle('inconnu').known,false);assert.deepEqual(x.documentaryFor(ref('thought','p99999')),[]);
 const d=x.inspectDocumentary();assert(Object.isFrozen(d));assert(Object.isFrozen(d[0].document.evidence));assert.throws(()=>{d[0].document.qualification='valide';},TypeError);
 assert.equal(JSON.stringify({transversalCompatibility,documentaryAudit,documentaryParts,registry,angles,corpus}),before);
 console.log('3G.3c : 83 candidates, 60 perspectives, 23 secteurs, 77 concordances, 6 réserves ; zéro sélection transversale historique autorisée, aucune activation.');
});
