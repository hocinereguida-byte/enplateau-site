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
test('800 identités typées historiques, aucune relation créée',()=>{
 const x=catalogue(),counts={article:35,subject:25,thought:674,collection:35,cycle:20,perspective:8,angle:3};
 for(const [kind,n] of Object.entries(counts))assert.equal(x.all(kind).length,n);
 assert.equal(x.all().length,800);assert.equal(new Set(x.all().map(r=>r.identityKey)).size,800);assert.equal(x.relationCount(),0);
 for(const r of x.all())assert.equal(x.get(ref(r.kind,r.id)),r);
});
test('identités, admission et disponibilité des destinations indépendantes',()=>{
 const x=catalogue(),off=catalogue({environment:{environment:'production',indexable:true}}),e=make();
 assert.deepEqual(x.all().map(r=>r.identityKey),off.all().map(r=>r.identityKey));
 for(const kind of ['article','subject','thought','collection'])for(const r of x.all(kind)){
  assert.deepEqual(r.eligibility,e.evaluate(ref(kind,r.id)));assert.equal(r.eligibility.route.active,false);
 }
 for(const r of x.all('thought'))assert(!off.get(ref('thought',r.id)).eligibility.eligible);
 assert.equal(x.all('subject').filter(r=>r.eligibility.eligible).length,0);
 for(const r of x.all('angle')){assert.equal(r.eligibility.admission,'non_applicable');assert.equal(r.eligibility.matrixStatus,'valide');assert.equal(r.eligibility.route.active,false);}
});
test('35 articles, triplets et perspectives principales historiques intacts',()=>{
 const x=catalogue();
 for(const a of articles){const r=x.get(ref('article',a.id));assert.equal(r.signature,a.data.signature_auteur??null);assert.equal(r.canonicalSignature,displayedAuthor(a.data)===null?null:canonicalAuthor(displayedAuthor(a.data)));assert.equal(r.historicalPath,urlOf(a.id));assert.equal(r.documentVersion,a.data.source_document_version);assert(x.get(ref('subject',r.subjectId)));assert(x.get(ref('cycle',r.cycle)));if(r.perspectiveId)assert(x.get(ref('perspective',r.perspectiveId)));}
 assert.equal(x.all('article').filter(r=>r.eligibility.matrixStatus==='a_valider').length,30);
 assert.equal(x.all('article').filter(r=>r.eligibility.matrixStatus==='hors_matrice').length,2);
 for(const p of angles.rattachements_a_valider)assert(!x.all('angle').some(a=>a.id===p.code_editorial));
});
test('pensées et six signatures exactes, exclusions et coexistences conservées',()=>{
 const x=catalogue(),sigs={};
 for(const p of corpus.items){const r=x.get(ref('thought',p.cmsId));assert.equal(r.signature,p.author);assert.equal(r.collectionId,p.collectionId);assert.equal(r.reference,p.reference);assert.equal(r.version,p.version);assert.equal(x.fromHistoricalThoughtUrl(punchlineUrl(p)),r);sigs[r.signature]=(sigs[r.signature]??0)+1;}
 assert.deepEqual(sigs,{'Jean Toksik':112,'Oscar Sansfroid':105,'Lola Genzed':109,'Thierry Chmonfils':121,'Emma Santhune':110,'Winnie Bouba':117});
 const refs=x.all('thought').map(p=>p.reference);
 for(const r of ['R17-ES-P02','R08-OS-R07','R17-WB-WB02'])assert(!refs.includes(r));
 for(const pair of [['p0188','p0189'],['p0357','p0358'],['p0385','p0386'],['p0444','p0445']]){const [a,b]=pair.map(id=>x.get(ref('thought',id)));assert.equal(a.reference,b.reference);assert.notEqual(a.identityKey,b.identityKey);}
});
test('35 recueils : collectionId, URL historiques, ancres ambiguës et provenance',()=>{
 const x=catalogue();for(const c of collections.all()){
  const r=x.get(ref('collection',c.collectionId));assert.equal(x.get(ref('collection',c.collectionId)),r);assert.deepEqual(r.thoughtIds,c.thoughtIds);assert.deepEqual(r.sourceArticleIds,c.sourceArticleIds);assert.deepEqual(r.contributors,c.contributors);
  assert.equal(x.fromHistoricalCollectionArticle(c.legacyArticleId),r);assert.equal(x.fromHistoricalCollectionUrl(c.legacyUrl),r);
  for(const p of c.thoughts){assert.equal(x.fromHistoricalAnchor(c.legacyUrl,p.cmsId),x.get(ref('thought',p.cmsId)));const actual=collections.fromLegacyAnchor(c.legacyUrl,legacyAnchor(p));assert.equal(x.fromHistoricalAnchor(c.legacyUrl,legacyAnchor(p))?.id??null,actual?.cmsId??null);}
 }
});
test('alias numérique explicite et correspondances 2D sans activation',()=>{
 const x=catalogue(),n=x.get(ref('cycle','numerique-telecom'));assert.equal(x.fromPublicCycle('numerique'),n);assert.throws(()=>x.get(ref('cycle','numerique')),/Alias public/);assert.equal(x.fromPublicCycle('numerique-telecom'),null);
 for(const row of [...compatibility.anciennes_routes_contextes,...compatibility.anciennes_routes_conversations,...compatibility.anciennes_routes_secteurs,compatibility.annuaire_historique,compatibility.index_secteurs])assert.deepEqual(x.historicalSubjectCorrespondence(row.path),row);
 for(const s of x.all('subject')){assert.equal(s.eligibility.route.status,'prospective_inactive');assert.equal(s.eligibility.route.path,s.prospectivePath);}
});
test('contrats 3E et 3F : toutes les extrémités existent, sans création d’arête',()=>{
 const x=catalogue(),m=createHistoricalMembershipIndex(config),a=createHistoricalMatrixRelationIndex(config),s=createHistoricalSourceArticleIndex(config);
 for(const e of [...m.all(),...a.all()]){assert(x.get(e.from));assert(x.get(e.to));}
 assert.equal(m.all().length,674);assert.equal(a.all().length,45);assert.equal(s.allSources().length,709);assert.equal(s.allAssociations().length,0);
 const trans=json('content/programmation/compatibilite-rattachements-transversaux-v90.json'),p=createHistoricalPerspectiveIndex({compatibility:trans,angles,articles,perspectives:json('content/rubriques/perspectives-publics-v89.json')}),c=createHistoricalSectorIndex({compatibility:trans,angles,articles,subjects:registry,publicCycleCodes:cycleCatalogue.map(x=>x.code)});
 for(const e of [...p.all(),...c.all()]){assert(x.get(e.from));assert(x.get(e.to));assert.equal(e.status,'candidate');}
 assert.equal(p.all().length+c.all().length,83);assert.equal(x.relationCount(),0);
});
test('fixture de recueils autonomes et identités identiques de types différents',()=>{
 const p={cmsId:'p99901',collectionId:'p99901',articleId:null,angleId:null,angleStatus:'a_regulariser',key:'fixture|1',text:'Pensée synthétique',author:'Jean Toksik',literaryStatus:'fige',reference:'fixture-1'};
 const rows=[{collectionId:'p99901',sourceArticleIds:[],thoughtIds:[p.cmsId],legacyArticleId:null,legacyUrl:null,source:'https://example.invalid/fixture'},{collectionId:'recueil-fixture-vide',sourceArticleIds:[],thoughtIds:[],legacyArticleId:null,legacyUrl:null,source:'https://example.invalid/vide'}];
 const cols=createCollectionRegistry({collections:rows,thoughts:[p],articleIds:articles.map(a=>a.id),signatures,legacyCollectionUrl:collectionUrl,permanentId:p=>p.cmsId,legacyThoughtUrl:p=>'/media/punchlines/'+p.cmsId+'/',legacyAnchor:p=>p.cmsId});
 const x=generic({collections:cols,thoughtUrl:p=>'/media/punchlines/'+p.cmsId+'/'});
 const a=x.get(ref('collection',p.cmsId)),b=x.get(ref('thought',p.cmsId));assert.notEqual(a.identityKey,b.identityKey);assert.equal(a.historicalPath,null);assert.equal(a.eligibility.admission,'non_evaluee');assert(!b.eligibility.eligible);assert.equal(x.get(ref('collection','recueil-fixture-vide')).historicalPath,null);assert.equal(x.relationCount(),0);
});
test('rejet des doublons, collisions, références et nomenclatures inconnues',()=>{
 assert.throws(()=>catalogue({articles:[...articles,articles[0]]}));
 assert.throws(()=>catalogue({cycles:[...cycleCatalogue.slice(0,-1),cycleCatalogue[0]]}));
 assert.throws(()=>catalogue({cycles:cycleCatalogue.map(c=>c.code==='numerique'?{...c,code:'numerique-telecom'}:c)}));
 const p=structuredClone(publicPerspectives);delete p['finance-investissement'];p.inconnue={label:'Inconnue',description:'Fixture'};assert.throws(()=>catalogue({perspectives:p}),/référence inconnue/);
 assert.throws(()=>catalogue({signatures:signatures.map(s=>s==='Jean Toksik'?'Inconnu':s)}));
 assert.throws(()=>catalogue({articleUrl:()=>'/media/articles/fixture/'}));
 const x=catalogue();assert.equal(x.get(ref('thought','p99999')),null);assert.equal(x.get(ref('collection','inconnue')),null);assert.equal(x.fromHistoricalCollectionUrl('/inconnue/'),null);assert.equal(x.fromHistoricalAnchor('/inconnue/','a'),null);assert.equal(x.historicalSubjectCorrespondence('/inconnue/'),null);assert.throws(()=>x.get(ref('inconnu','x')));
});
test('immutabilité, conservation des sources et absence de nouvelle destination active',()=>{
 const before=JSON.stringify({registry,angles,compatibility,articles,corpus,cycleCatalogue,publicPerspectives}),x=catalogue();
 assert.equal(JSON.stringify({registry,angles,compatibility,articles,corpus,cycleCatalogue,publicPerspectives}),before);
 assert(Object.isFrozen(x.all()));assert(Object.isFrozen(x.all()[0].eligibility));assert.throws(()=>{x.all()[0].eligibility.route.active=true;},TypeError);
 assert.equal(x.all().filter(r=>r.eligibility.route.active).length,0);assert.equal(x.relationCount(),0);
 console.log('3G.2b : 800 identités typées, 674 pensées, 35 recueils, 83 candidates aux extrémités concordantes ; zéro nouvelle relation ni route active.');
});
