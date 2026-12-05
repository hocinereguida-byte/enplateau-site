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
test('20 secteurs propriétaires : 35 articles uniques, 25 sujets identifiés, zéro présentation éligible',()=>{
 const x=sel(),groups=catalogueActual.all('cycle').map(c=>x.byCycle(c.id));
 assert.deepEqual(sorted(groups.flatMap(g=>g.articles.map(a=>a.id))),sorted(ids));
 assert.equal(groups.reduce((n,g)=>n+g.counts.identified.subject,0),25);
 assert.equal(groups.reduce((n,g)=>n+g.counts.eligible.subject,0),0);
 for(const g of groups){assert.deepEqual(articleIds(g),sorted(articles.filter(a=>a.data.cycle===g.scope.id).map(a=>a.id)));assert.equal(g.thoughts.length,0);assert.equal(g.collections.length,0);assert.equal(g.navigable,false);}
 assert.deepEqual(x.byPublicCycle('numerique'),x.byCycle('numerique-telecom'));
 assert.throws(()=>x.byCycle('numerique'),/Alias public/);
});
test('25 sujets : 33 fictions et deux regards croisés, clôtures historiques inchangées',()=>{
 const x=sel(),historical=createSubjectAnalysisIndex({registry,angles,compatibility,dossiers:json('content/rubriques/dossiers-publics-v88.json'),articles,policy});
 let count=0;
 for(const s of registry.sujets){
  const g=x.bySubject(s.id),expected=[...s.contributions.map(c=>c.article_id),...(s.cloture.analysis_id?[s.cloture.analysis_id]:[])];
  assert.deepEqual(articleIds(g),sorted(expected));assert.equal(g.closure.status,s.cloture.statut);assert.equal(g.closure.analysisId,s.cloture.analysis_id);
  if(s.cloture.analysis_id){count++;assert.equal(historical.forSubject(s.id).analysisId,g.closure.analysisId);}
  assert.equal(g.subjects.length,0);assert.equal(g.thoughts.length,0);
 }
 assert.equal(count,2);assert.equal(registry.inventaire_a_instruire.length,10);
});
test('huit perspectives principales : 33 fictions, zéro regard croisé et zéro association candidate',()=>{
 const x=sel(),groups=Object.keys(publicPerspectives).map(id=>x.byPerspective(id));
 assert.equal(groups.flatMap(g=>g.articles).length,33);
 assert.equal(new Set(groups.flatMap(g=>g.articles.map(a=>a.id))).size,33);
 for(const g of groups){assert.deepEqual(articleIds(g),sorted(articles.filter(a=>a.data.format!=='regard-croise'&&a.data.perspective_principale===g.scope.id).map(a=>a.id)));assert.equal(g.thoughts.length,0);assert.equal(g.collections.length,0);}
});
test('trois angles validés : trois articles, 45 pensées explicites et aucun recueil hérité',()=>{
 const x=sel(),groups=angles.angles.map(a=>x.byAngle(a.id));
 for(const [id,n] of [['IND-C4-RSS-04',0],['CUL-C5-U2-FIN-01',16],['TOU-C3-U1-TEC-01',29]]){const g=x.byAngle(id);assert.equal(g.articles.length,1);assert.equal(g.thoughts.length,n);assert.equal(g.collections.length,0);assert.deepEqual(sorted(g.thoughts.map(p=>p.id)),sorted(corpus.items.filter(p=>p.angleStatus==='valide'&&p.angleId===id).map(p=>p.cmsId)));}
 assert.equal(groups.flatMap(g=>g.thoughts).length,45);
 assert.equal(corpus.items.filter(p=>p.angleStatus==='a_regulariser'&&p.angleId===null).length,629);
 for(const p of angles.rattachements_a_valider)assert.equal(x.byAngle(p.code_editorial).known,false);
});
test('consultation par angles distincte de toute appartenance directe',()=>{
 const x=sel();
 for(const scope of [...catalogueActual.all('cycle'),...catalogueActual.all('subject'),...catalogueActual.all('perspective')]){
  const r=ref(scope.kind,scope.id),groups=x.viaValidatedAngles(r),expected=angles.angles.filter(a=>scope.kind==='cycle'?a.cycle===scope.id:scope.kind==='subject'?scope.id===a.cycle+'|'+a.conversation+'|'+a.contexte:a.perspective_principale===scope.id);
  assert.deepEqual(sorted(groups.map(g=>g.scope.id)),sorted(expected.map(a=>a.id)));
  assert.equal(x.select(r).thoughts.length,0);assert.equal(x.select(r).collections.length,0);
 }
});
test('83 candidates et 709 provenances ne modifient aucune sélection propriétaire',()=>{
 const x=sel(),trans=json('content/programmation/compatibilite-rattachements-transversaux-v90.json'),p=createHistoricalPerspectiveIndex({compatibility:trans,angles,articles,perspectives:json('content/rubriques/perspectives-publics-v89.json')}),c=createHistoricalSectorIndex({compatibility:trans,angles,articles,subjects:registry,publicCycleCodes:cycleCatalogue.map(x=>x.code)}),sources=createHistoricalSourceArticleIndex(config);
 for(const e of [...p.all(),...c.all()]){assert.equal(e.status,'candidate');assert(!x.select(e.to).articles.some(a=>a.id===e.from.id));}
 assert.equal(p.all().length+c.all().length,83);assert.equal(sources.allSources().length,709);
 for(const g of angles.angles.map(a=>x.byAngle(a.id)))assert(g.thoughts.every(p=>corpus.items.find(t=>t.cmsId===p.id).angleId===g.scope.id));
 assert.equal(catalogueActual.relationCount(),0);
});
test('retrait d’une source : compteurs identifiés conservés, sélection éligible réduite',()=>{
 const x=sel({articles:change(grand,{published:false})}),g=x.byAngle('IND-C4-RSS-04');
 assert.equal(g.counts.identified.article,1);assert.equal(g.counts.eligible.article,0);
 const tour=articles.find(a=>a.id===angles.angles.find(a=>a.id==='TOU-C3-U1-TEC-01').articles.approfondissement);
 const t=sel({articles:change(tour,{published:false})}).byAngle('TOU-C3-U1-TEC-01');
 assert.equal(t.counts.identified.thought,29);assert.equal(t.counts.eligible.thought,0);
 assert.equal(t.counts.eligibleTotal,0);
});
test('production et présentation : identités conservées, aucune admission déduite',()=>{
 const x=sel({environment:{environment:'production',indexable:true}}),normal=sel();
 for(const c of catalogueActual.all('cycle'))assert.deepEqual(x.byCycle(c.id).counts.identified,normal.byCycle(c.id).counts.identified);
 for(const a of angles.angles)assert.equal(x.byAngle(a.id).counts.eligible.thought,0);
 const r=structuredClone(registry),s=r.sujets[0];s.statut_presentation_v90='valide';s.question_contextualisee='Question synthétique ?';s.chapo_editorial_valide='Chapô synthétique.';
 const ready=sel({registry:r}).byCycle(s.cycle);assert(ready.subjects.some(p=>p.id===s.id));assert.equal(ready.subjects.find(p=>p.id===s.id).eligibility.route.active,false);
});
test('sélections vides, inconnues et compteurs déterministes sans doublons',()=>{
 const x=sel();
 for(const scope of [ref('cycle','inconnu'),ref('subject','industrie|C99|U99'),ref('perspective','inconnue'),ref('angle','inconnu')]){
  const g=x.select(scope);assert.equal(g.known,false);assert.equal(g.counts.identifiedTotal,0);assert.equal(g.counts.eligibleTotal,0);assert.deepEqual(direct(g),[]);
 }
 assert.throws(()=>x.select(ref('article',known.id)),/type de sélection/);
 for(const kind of ['cycle','subject','perspective','angle'])for(const r of catalogueActual.all(kind)){
  const g=x.select(ref(kind,r.id)),rows=direct(g);assert.equal(new Set(rows.map(r=>r.identityKey)).size,rows.length);assert.equal(rows.length,g.counts.eligibleTotal);assert(rows.every(r=>r.eligibility.eligible));assert.deepEqual(g,x.select(ref(kind,r.id)));
 }
});
test('collisions, références inconnues et angle propriétaire manquant refusés',()=>{
 const bad=structuredClone(registry);bad.sujets.push(bad.sujets[0]);assert.throws(()=>createOwnerSelection({...base,registry:bad}));
 const a=structuredClone(angles);a.angles[0].articles.approfondissement='fixture/inconnu';assert.throws(()=>createOwnerSelection({...base,angles:a}),/référence inconnue/);
 assert.throws(()=>createOwnerSelection({...base,matrix:{all:()=>[]}}),/angle explicite/);
 const e=matrix.all()[0];assert.throws(()=>createOwnerSelection({...base,matrix:{all:()=>[...matrix.all(),e]}}),/concurrent/);
});
test('immutabilité, invariants et aucune nouvelle relation ou route',()=>{
 const before=JSON.stringify({registry,angles,corpus,compatibility}),x=sel(),g=x.byAngle('TOU-C3-U1-TEC-01');
 assert(Object.isFrozen(g));assert(Object.isFrozen(g.thoughts));assert.throws(()=>g.thoughts.push({}),TypeError);
 assert.equal(JSON.stringify({registry,angles,corpus,compatibility}),before);
 assert.equal(corpus.items.length,674);assert.equal(corpus.collections.length,35);assert.equal(catalogueActual.relationCount(),0);
 assert(direct(g).every(r=>!r.eligibility.route.active));
 console.log('3G.2c : 35 articles par secteur/sujet, 33 par perspective, 3 articles + 45 pensées par angle, 629 sans angle ; 2 clôtures, 83 candidates exclues, aucune nouvelle relation.');
});
