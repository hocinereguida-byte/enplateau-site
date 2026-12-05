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
import {createDestinationResolver,createHistoricalDestinationResolver} from '../src/lib/destination-resolver.mjs';
const revision='eea32d1c37c2dca736a509a19dac9df7a8f3081e';
const scope={environment:siteSettings.environment,indexable:siteSettings.indexable,baseUrl:siteSettings.baseUrl,revision};
const destArgs={...transArgs,dossiers,revision},dest=overrides=>createHistoricalDestinationResolver({...destArgs,...overrides});
const articleRef=id=>ref('article',id),thoughtRef=id=>ref('thought',id),collectionRef=id=>ref('collection',id);
const c0=collections.all()[0],p0=c0.thoughts[0],a0=articleRef(known.id),t0=thoughtRef(p0.cmsId),r0=collectionRef(c0.collectionId);
const evidence=(identity,path,anchor=null,scopeOverride=scope)=>({identity,path,anchor,scope:scopeOverride,result:'available',reference:'https://example.invalid/fixture-route-attestation',observedAt:'2026-12-05T12:00:00+01:00'});
const verified=(p,s)=>p.reference==='https://example.invalid/fixture-route-attestation'&&p.scope.revision===s.revision;
const legacyRows=[...compatibility.anciennes_routes_contextes,...compatibility.anciennes_routes_conversations,...compatibility.anciennes_routes_secteurs,compatibility.annuaire_historique,compatibility.index_secteurs];
const baseResolver={catalogue:catalogueActual,collections,legacyRows,legacyAnchor,scope};
import {buildInterop,refs as F,testScope} from './fixtures/relations-3g.mjs';
const go=(x,family,from,to)=>x.destinations.related({family,from,to});
test('chaîne historique complète : 800 identités, admission et sélections concordantes',()=>{
 const e=make(),o=sel(),r=reading(),p=library(),s=selection(),d=dest();
 assert.equal(catalogueActual.all().length,800);
 for(const item of catalogueActual.all()){
  const id=ref(item.kind,item.id),v=d.resolve(id);assert(v.known);assert.deepEqual(v.identity,id);assert(!v.active&&!v.navigable);assert.equal(v.href,null);
  if(['article','subject','thought','collection'].includes(item.kind))assert.deepEqual(item.eligibility,e.evaluate(id));
  assert.equal(s.select(id).count,0);
 }
 assert.equal(catalogueActual.all('cycle').reduce((n,c)=>n+o.byCycle(c.id).articles.length,0),35);
 assert.equal(registry.sujets.reduce((n,x)=>n+r.bySubject(x.id).contributions.length,0),33);
 assert.equal(registry.sujets.filter(x=>r.bySubject(x.id).regardCroise).length,2);
 assert.equal(p.library().thoughts.length,674);assert.equal(p.library().collections.length,35);
 assert.equal(s.inspectDocumentary().length,83);
});
test('chaîne historique : relations réciproques autorisées mais aucune destination sans preuve',()=>{
 const d=dest(),p=library(),r=reading(),o=sel();
 for(const c of collections.all())for(const t of c.thoughts){
  const a=ref('thought',t.cmsId),b=ref('collection',c.collectionId);
  for(const [from,to] of [[a,b],[b,a]]){const v=d.related({family:'thought',from,to});assert(v.relationEligible);assert.equal(v.href,null);}
  assert.equal(p.byThought(t.cmsId).collection.content.id,c.collectionId);
 }
 for(const s of registry.sujets.filter(s=>s.cloture.analysis_id))for(const t of r.contributionsForAnalysis(s.cloture.analysis_id).stories){
  const a=ref('article',s.cloture.analysis_id),b=ref('article',t.id);assert(d.related({family:'reading',from:a,to:b}).relationEligible);assert(d.related({family:'reading',from:b,to:a}).relationEligible);
 }
 for(const a of angles.angles){const g=o.byAngle(a.id);assert.deepEqual(sorted(g.thoughts.map(t=>t.id)),sorted(p.byAngle(a.id).owner.filter(l=>l.content.kind==='thought').map(l=>l.content.id)));}
});
test('historique : toutes les candidates restent documentaires, aucune propagation',()=>{
 const d=dest(),s=selection(),o=sel(),p=library(),r=reading();
 const docs=s.inspectDocumentary();assert.equal(docs.length,83);assert.equal(docs.filter(x=>x.document.qualification==='concordance').length,77);assert.equal(docs.filter(x=>x.document.qualification==='reserve').length,6);
 for(const x of docs){const {from,to}=x.relation;assert(!d.related({family:'transversal',from,to}).relationEligible);assert(!d.related({family:'transversal',from:to,to:from}).relationEligible);assert(!o.select(to).articles.some(a=>a.id===from.id));}
 for(const a of articles){assert.equal(r.counterpart(a.id),null);assert.equal(p.byArticle(a.id).thoughts.length,0);assert.equal(p.byArticle(a.id).collections.length,0);}
});
test('fixture commune : chaîne de lecture, propriété, pensée et transversalité attestées',()=>{
 const x=buildInterop();
 for(const [family,from,to] of [['owner',F.cycle,F.story],['reading',F.story,F.deep],['reading',F.deep,F.story],['transversal',F.story,F.a],['transversal',F.a,F.story],['thought',F.b,F.p],['thought',F.p,F.b],['thought',F.multi,F.p],['thought',F.p,F.multi],['owner',F.alpha,F.p],['transversal',F.p,F.numeric]]){
  const v=go(x,family,from,to);assert(v.relationEligible&&v.navigable&&v.active,JSON.stringify([family,from,to,v]));assert(v.href.startsWith('/media/'));
 }
 assert.equal(x.destinations.byPublicCycle('numerique').href,'/media/cycles/numerique/');
 assert.equal(x.destinations.byPath(x.registry.get(I.multi).legacyUrl,I.p).href,x.registry.get(I.multi).legacyUrl+'#'+I.p);
});
test('fixture commune : une route attestée ne supplée ni visa, ni admission, ni appartenance',()=>{
 const x=buildInterop();
 for(const [family,from,to] of [['transversal',F.story,F.b],['transversal',F.b,F.numeric],['thought',F.a,F.p],['thought',F.q,F.extra],['owner',F.numeric,F.a],['owner',F.alpha,F.q],['reading',F.story,F.a]]){
  const v=go(x,family,from,to);assert(v.active&&!v.relationEligible&&!v.navigable);assert.equal(v.href,null);
 }
 assert.equal(x.destinations.resolve(F.autonomous).availability,'absente');
 assert.equal(x.destinations.resolve(F.subject).availability,'prospective_inactive');
 assert.equal(x.destinations.byPath(x.registry.get(I.multi).legacyUrl,'fixture-ambigu').availability,'ambigue');
 assert.equal(x.destinations.resolveMany([F.p,F.autonomous,F.alpha,F.p]).length,3);
});
test('fixture commune : retrait indépendant de preuve, visa et admission',()=>{
 const no=buildInterop({withProof:false}),np=buildInterop({withPair:false}),nt=buildInterop({withTransversal:false}),blocked=buildInterop({blocked:[JSON.stringify([F.deep.kind,F.deep.id]),JSON.stringify([F.p.kind,F.p.id])]});
 assert(go(no,'reading',F.story,F.deep).relationEligible);assert.equal(go(no,'reading',F.story,F.deep).href,null);
 assert(!go(np,'reading',F.story,F.deep).relationEligible);assert(go(np,'transversal',F.story,F.a).navigable);
 assert(!go(nt,'transversal',F.story,F.a).relationEligible);assert(go(nt,'reading',F.story,F.deep).navigable);
 assert(!go(blocked,'reading',F.story,F.deep).relationEligible);assert(!go(blocked,'thought',F.multi,F.p).navigable);assert(go(blocked,'transversal',F.story,F.a).navigable);
 assert.equal(blocked.catalogue.get(F.p).eligibility.matrixStatus,'valide');
});
test('environnement de production : identités préservées, admission et navigation refusées',()=>{
 const d=dest({environment:{...siteSettings,environment:'production',indexable:true}}),p=library({environment:{environment:'production',indexable:true}});
 for(const t of corpus.items){const v=d.resolve(ref('thought',t.cmsId));assert(v.known&&!v.contentEligible&&!v.navigable);}
 assert.equal(p.library().thoughts.length,0);assert.equal(p.library().collections.length,0);
 const x=buildInterop({environment:{...testScope,environment:'production',indexable:true}});
 assert(x.destinations.resolve(F.p).active);assert(!x.destinations.resolve(F.p).navigable);assert(!go(x,'thought',F.multi,F.p).relationEligible);
});
test('invariants de clôture : exclusions, coexistences, signatures, matrice et immutabilité',()=>{
 const before=JSON.stringify({registry,angles,articles,corpus,compatibility,transversalCompatibility,documentaryParts}),p=library().library(),d=dest();
 assert.equal(new Set(p.thoughts.map(t=>t.signature)).size,6);
 for(const r of ['R17-ES-P02','R08-OS-R07','R17-WB-WB02'])assert(!p.thoughts.some(t=>t.reference===r));
 for(const pair of [['p0188','p0189'],['p0357','p0358'],['p0385','p0386'],['p0444','p0445']]){const [a,b]=pair.map(id=>catalogueActual.get(ref('thought',id)));assert.equal(a.reference,b.reference);assert.notEqual(a.id,b.id);assert.notEqual(d.resolve(a).destination.path,d.resolve(b).destination.path);}
 assert.equal(p.thoughts.filter(t=>t.eligibility.matrixStatus==='valide').length,45);assert.equal(p.thoughts.filter(t=>t.eligibility.matrixStatus==='a_regulariser').length,629);
 assert.equal(JSON.stringify({registry,angles,articles,corpus,compatibility,transversalCompatibility,documentaryParts}),before);
 console.log('3G.4 : 800 identités, 674 pensées, 35 recueils, 6 signatures, 3 exclusions, 4 coexistences, 2 clôtures, 45/629, 83 candidates, 77/6 qualifications ; chaîne complète sans activation réelle.');
});
