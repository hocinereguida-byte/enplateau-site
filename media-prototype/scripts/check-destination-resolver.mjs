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
test('800 identités : destinations historiques, prospectives et absentes, aucune attestation réelle',()=>{
 const x=dest(),rows=catalogueActual.all();assert.equal(rows.length,800);
 const counts={};for(const r of rows){const d=x.resolve(ref(r.kind,r.id));assert(d.known);assert.deepEqual(d.identity,ref(r.kind,r.id));assert.equal(d.navigable,false);assert.equal(d.href,null);assert.equal(d.active,false);counts[d.availability]=(counts[d.availability]??0)+1;}
 assert.deepEqual(counts,{historique_non_attestee:772,prospective_inactive:25,absente:3});
});
test('35 URL articles, 674 permaliens et 35 URL recueils exacts',()=>{
 const x=dest();
 for(const a of articles){const d=x.byPath(urlOf(a.id));assert.deepEqual(d.identity,articleRef(a.id));assert.deepEqual(d,x.resolve(articleRef(a.id)));}
 for(const p of corpus.items){assert.deepEqual(x.byPath(punchlineUrl(p)).identity,thoughtRef(p.cmsId));}
 for(const c of collections.all())assert.deepEqual(x.byPath(c.legacyUrl).identity,collectionRef(c.collectionId));
});
test('79 correspondances historiques 2D et 25 routes prospectives sans redirection',()=>{
 const x=dest();assert.equal(legacyRows.length,79);
 for(const r of legacyRows){const d=x.byPath(r.path);assert.deepEqual(d.destination.correspondence,r);assert.equal(d.href,null);assert.equal(d.navigable,false);if(r.subject_ids)assert.equal(d.identity,null);}
 for(const s of compatibility.routes_canoniques_proposees){const d=x.byPath(s.path);assert.equal(d.availability,'prospective_inactive');assert.deepEqual(d.identity,ref('subject',s.subject_id));assert.equal(d.active,false);}
 assert.deepEqual(x.byPublicCycle('numerique'),x.resolve(ref('cycle','numerique-telecom')));
 assert.equal(x.byPublicCycle('numerique').destination.path,'/media/cycles/numerique/');assert.throws(()=>x.resolve(ref('cycle','numerique')),/Alias public/);
});
test('ancres permanentes, alias uniques et ambiguïtés non attribuées',()=>{
 const x=dest();let count=0,ambiguous=0;
 for(const c of collections.all())for(const p of c.thoughts){
  const d=x.byPath(c.legacyUrl,p.cmsId);assert.deepEqual(d.identity,thoughtRef(p.cmsId));assert.equal(d.destination.anchor,p.cmsId);assert.equal(d.href,null);count++;
  const alias=legacyAnchor(p),expected=collections.fromLegacyAnchor(c.legacyUrl,alias),r=x.byPath(c.legacyUrl,alias);
  if(expected)assert.deepEqual(r.identity,thoughtRef(expected.cmsId));else{assert.equal(r.identity,null);assert.equal(r.availability,'ambigue');ambiguous++;}
 }
 assert.deepEqual(x.byPath(collections.forThought('p0189').legacyUrl,'jean-toksik-v1.1').identity,thoughtRef('p0189'));assert.equal(count,674);console.log('Ancres historiques : '+ambiguous+' entrées ambiguës non attribuées.');
});
test('preuves explicites limitées à l’environnement, à l’identité et à la révision',()=>{
 const p=evidence(a0,urlOf(a0.id)),x=dest({attestations:[p],verifyAttestation:verified}),d=x.resolve(a0);
 assert.equal(d.availability,'effective_attestee');assert.equal(d.href,urlOf(a0.id));assert(d.navigable&&d.active);assert.equal(x.resolve(t0).active,false);
 for(const bad of [{...p,scope:{...scope,revision:'autre'}},{...p,scope:{...scope,baseUrl:'https://example.invalid'}},{...p,scope:{...scope,indexable:true}},{...p,identity:t0},{...p,result:'unavailable'}])assert.throws(()=>createDestinationResolver({...baseResolver,attestations:[bad],verifyAttestation:verified}));
 assert.throws(()=>createDestinationResolver({...baseResolver,attestations:[p]}),/non confirmée/);
 assert.throws(()=>createDestinationResolver({...baseResolver,attestations:[p,p],verifyAttestation:verified}),/dupliquée/);
});
test('une preuve de route ne vaut ni admission ni présentation ni activation prospective',()=>{
 const p=evidence(a0,urlOf(a0.id)),x=dest({articles:change(known,{published:false}),attestations:[p],verifyAttestation:verified}),d=x.resolve(a0);
 assert.equal(d.active,true);assert.equal(d.contentEligible,false);assert.equal(d.href,null);assert.equal(d.navigable,false);
 const s=compatibility.routes_canoniques_proposees[0];assert.throws(()=>createDestinationResolver({...baseResolver,attestations:[evidence(ref('subject',s.subject_id),s.path)],verifyAttestation:verified}),/hors destination/);
 const y=dest({environment:{...siteSettings,environment:'production',indexable:true}});
 assert.equal(y.resolve(t0).contentEligible,false);assert.equal(y.resolve(t0).href,null);
});
test('preuve de page et preuve d’ancre distinctes, aucun basculement implicite',()=>{
 const p=evidence(r0,c0.legacyUrl),a=evidence(t0,c0.legacyUrl,p0.cmsId);
 assert.throws(()=>createDestinationResolver({...baseResolver,attestations:[a],verifyAttestation:verified}),/page contenant/);
 const x=dest({attestations:[p,a],verifyAttestation:verified});
 assert.equal(x.byPath(c0.legacyUrl,p0.cmsId).href,c0.legacyUrl+'#'+p0.cmsId);
 assert.equal(x.resolve(t0).href,null);assert.equal(x.byPath(c0.legacyUrl).href,c0.legacyUrl);
 assert.equal(x.byPath(c0.legacyUrl,'inconnue').href,null);
});
test('navigation relationnelle : preuve de route et sélection autorisée indispensables',()=>{
 const a=corpus.items.find(p=>p.articleId===known.id),c=collections.forThought(a.cmsId),t=thoughtRef(a.cmsId),cr=collectionRef(c.collectionId);
 const x=dest({attestations:[evidence(t,punchlineUrl(a)),evidence(a0,urlOf(a0.id))],verifyAttestation:verified});
 assert.equal(x.related({family:'thought',from:cr,to:t}).href,punchlineUrl(a));
 assert.equal(x.related({family:'thought',from:a0,to:t}).relationEligible,false);
 assert.equal(x.related({family:'thought',from:a0,to:t}).href,null);
 assert.equal(x.related({family:'owner',from:ref('cycle','industrie'),to:a0}).href,urlOf(a0.id));
 const r=transversalCompatibility.relations.find(r=>r.from.id===known.id),z=x.related({family:'transversal',from:r.to,to:r.from});assert.equal(z.relationEligible,false);assert.equal(z.href,null);
 assert.equal(x.related({family:'reading',from:articleRef(analysis.id),to:a0}).href,urlOf(a0.id));
 assert.equal(x.related({family:'inconnue',from:cr,to:t}).href,null);
});
test('83 candidates et qualifications intactes ; aucune preuve ne crée de relation',()=>{
 const x=dest(),s=selection(),docs=s.inspectDocumentary();assert.equal(docs.length,83);assert.equal(docs.filter(d=>d.document.qualification==='concordance').length,77);assert.equal(docs.filter(d=>d.document.qualification==='reserve').length,6);
 for(const d of docs)assert.equal(x.related({family:'transversal',from:d.relation.from,to:d.relation.to}).relationEligible,false);
 assert.equal(catalogueActual.relationCount(),0);
});
test('déduplication typée, URL strictes, destinations absentes et collisions',()=>{
 const x=dest(),d=x.resolveMany([a0,a0,t0,r0,t0]);assert.equal(d.length,3);assert.deepEqual(d.map(r=>r.identity),[a0,t0,r0]);
 for(const path of [urlOf(a0.id).toUpperCase(),urlOf(a0.id).slice(0,-1),urlOf(a0.id)+'?x=1',urlOf(a0.id)+'#a','https://example.invalid'+urlOf(a0.id),'/media/../','/media/%2f/','//media/articles/'])assert.equal(x.byPath(path).known,false);
 assert.equal(x.resolve(articleRef('fixture/inconnu')).availability,'absente');
 assert.equal(x.byPath('/media/cycles/numerique-telecom/').known,false);
 const rows=catalogueActual.all(),duplicate={...rows[0],id:'fixture-collision',historicalPath:rows[0].historicalPath?.toUpperCase().replace('/MEDIA/','/media/')};
 const cat={...catalogueActual,all:()=>[...rows,duplicate],get:r=>r.id===duplicate.id?duplicate:catalogueActual.get(r)};
 assert.throws(()=>createDestinationResolver({...baseResolver,catalogue:cat}),/collision/);
});
test('recueil autonome sans URL et ancre ambiguë synthétique, identités distinctes',()=>{
 const f=build(),rows=f.registry.all().flatMap(c=>[{...ref('collection',c.collectionId),historicalPath:c.legacyUrl,eligibility:{eligible:false,admission:'non_evaluee'}},...c.thoughts.map(p=>({...thoughtRef(p.cmsId),historicalPath:'/media/punchlines/'+p.cmsId+'/',collectionId:p.collectionId,eligibility:{eligible:false,admission:'non_evaluee'}}))]);
 const cat={all:()=>rows,get:r=>rows.find(x=>x.kind===r.kind&&x.id===r.id)??null,fromPublicCycle:()=>null,historicalSubjectCorrespondence:()=>null};
 const x=createDestinationResolver({catalogue:cat,collections:f.registry,legacyRows:[],legacyAnchor:p=>p.collectionId===I.multi?'fixture-ambigu':'fixture-'+p.cmsId,scope});
 assert.equal(x.resolve(collectionRef(I.autonomous)).availability,'absente');assert.equal(x.resolveMany([collectionRef(I.autonomous),thoughtRef(I.p)]).length,2);
 const path=f.registry.get(I.multi).legacyUrl;assert.equal(x.byPath(path,'fixture-ambigu').availability,'ambigue');assert.deepEqual(x.byPath(path,I.p).identity,thoughtRef(I.p));
 assert.throws(()=>createDestinationResolver({catalogue:cat,collections:f.registry,legacyRows:[],legacyAnchor:p=>p.collectionId===I.multi?'fixture-ambigu':'fixture-'+p.cmsId,scope,attestations:[evidence(thoughtRef(I.p),path,'fixture-ambigu')],verifyAttestation:verified}),/hors destination/);
});
test('immutabilité du patrimoine et des résultats, aucun chemin réel activé',()=>{
 const before=JSON.stringify({registry,angles,articles,corpus,compatibility,transversalCompatibility,documentaryParts}),x=dest(),r=x.resolve(t0);
 assert(Object.isFrozen(r));assert(Object.isFrozen(r.destination));assert.throws(()=>{r.destination.path='/media/autre/';},TypeError);
 assert.equal(JSON.stringify({registry,angles,articles,corpus,compatibility,transversalCompatibility,documentaryParts}),before);
 console.log('3G.3d : 800 identités, 772 destinations historiques typées, 25 prospectives inactives, 3 sans destination, 79 correspondances 2D, 83 candidates préservées ; zéro route réelle attestée.');
});
