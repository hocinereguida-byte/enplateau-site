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
test('25 sujets, 33 contributions et deux clôtures exactes, indépendance de la présentation',()=>{
 const x=reading();let f=0,r=0;
 for(const s of registry.sujets){const v=x.bySubject(s.id);assert(v.known);assert.equal(v.presentation,null);assert.equal(v.presentationEligible,false);assert.equal(v.navigable,false);
  assert.deepEqual(sorted(v.contributions.map(a=>a.id)),sorted(s.contributions.map(c=>c.article_id)));assert.equal(v.regardCroise?.id??null,s.cloture.analysis_id);assert.equal(v.closure.status,s.cloture.statut);f+=v.contributions.length;r+=v.regardCroise?1:0;}
 assert.deepEqual([f,r],[33,2]);
});
test('les deux Regards croisés : cinq Histoires chacun, réciprocité via le sujet, zéro binôme',()=>{
 const x=reading();
 for(const sid of [ind,imm]){const v=x.bySubject(sid),r=x.forArticle(v.regardCroise.id),back=x.contributionsForAnalysis(r.articleId);
  assert.equal(back.stories.length,5);assert.equal(back.decryptagePairs.length,0);assert.equal(r.analysisContributions.analysis.id,r.articleId);assert.equal(r.regardCroise,null);
  for(const s of back.stories){const a=x.forArticle(s.id);assert.equal(a.regardCroise.id,r.articleId);assert.equal(a.subjectId,sid);assert.equal(a.subject,null);assert.equal(a.counterpart,null);}
 }
});
test('absence de binôme et absence de rapprochement par proximité',()=>{
 const x=reading();for(const id of ids)assert.equal(x.counterpart(id),null);
 assert.equal(x.forArticle(grand.id).regardCroise,null);assert.equal(x.forArticle(grand.id).analysisContributions,null);
 assert.equal(x.forArticle(storyId).analysisContributions,null);assert.equal(x.contributionsForAnalysis(storyId),null);
 assert.equal(x.bySubject('industrie|C4|RSS').regardCroise,null);
});
test('retrait du Regard croisé : clôture conservée, accès réciproque suspendu',()=>{
 const x=reading({articles:change(analysis,{published:false})}),v=x.bySubject(ind);
 assert.equal(v.closure.analysisId,rcId);assert.equal(v.closure.status,'cloture_historique_confirmee');assert.equal(v.regardCroise,null);assert.equal(v.contributions.length,5);
 assert.equal(x.forArticle(storyId).regardCroise,null);assert.equal(x.forArticle(rcId).eligible,false);assert.equal(x.contributionsForAnalysis(rcId),null);assert.equal(x.bySubject(imm).contributions.length,5);
});
test('retrait d’une Histoire : autres contributions éligibles et propriété intacte',()=>{
 const x=reading({articles:change(known,{published:false})});const r=x.contributionsForAnalysis(rcId);
 assert.equal(r.stories.length,4);assert(!r.stories.some(s=>s.id===storyId));assert.equal(x.bySubject(ind).counts.identified,6);assert.equal(x.forArticle(storyId).regardCroise,null);assert.equal(x.forArticle(storyId).subjectId,null);
});
test('environnement et présentation indépendants : pas de route active',()=>{
 const x=reading({environment:{environment:'production',indexable:true}});assert.equal(x.bySubject(ind).contributions.length,0);assert.equal(x.bySubject(ind).regardCroise,null);assert.equal(x.bySubject(ind).closure.analysisId,rcId);
 const r=structuredClone(registry),s=r.sujets.find(s=>s.id===ind);s.statut_presentation_v90='valide';s.question_contextualisee='Question de test ?';s.chapo_editorial_valide='Chapô de test.';
 const y=reading({registry:r});assert(y.forArticle(storyId).subject);assert.equal(y.forArticle(storyId).subject.eligibility.route.active,false);assert.equal(y.forArticle(storyId).navigable,false);
});
test('83 candidates : aucun rapprochement ajouté et qualifications intactes',()=>{
 const x=reading(),trans=json('content/programmation/compatibilite-rattachements-transversaux-v90.json'),audit=json('docs/audit-rattachements-transversaux-v90-3f3a.json');
 assert.equal(trans.relations.length,83);assert(trans.relations.every(e=>e.status==='candidate'&&e.visa===null));
 assert.equal(audit.totals.concordance,77);assert.equal(audit.totals.reserve,6);assert(ids.every(id=>x.forArticle(id).counterpart===null));
 assert.equal(catalogueActual.relationCount(),0);
});
// Fixture 3B : aucun article fictif n'est inscrit dans le corpus historique.
const url=x=>'https://example.invalid/'+x;
const angleId='FIX-C1-U1-01';
const data={cycle:'fixture',conversation:'C1',contexte:'U1',unite_programmation:'FIX-C1-U1',perspective_principale:'finance-investissement',reference_angle:angleId,angle:'Question synthétique',published:true};
const makePairArticle=(id,format)=>({id:'fixture/'+id,data:{...data,format:format==='sur-le-terrain'?'chronique':'entretien',traitement_editorial:format,code_editorial:'FIX-'+id,source_document_url:url(id),source_document_version:'TEST-1',validation_document_url:url(id+'-visa')}});
const story=makePairArticle('histoire','sur-le-terrain'),deep=makePairArticle('decryptage','grand-entretien-approfondi');
const angle={...data,id:angleId,statut:'valide',question_editoriale:data.angle,traitement_local:'sur-le-terrain',reference_validation:url('angle-visa'),articles:{terrain:story.id,approfondissement:deep.id}};
const fixture={schema:1,angles:[angle],rattachements_a_valider:[]};
const doc=a=>Object.fromEntries(['source_document_url','source_document_version','validation_document_url'].map(k=>[k,a.data[k]]));
const provenance={reference:url('decision'),version:'TEST-1',repere:'§ 1',nature:'decision_editoriale',motif:'Complémentarité fictive explicitement documentée.',par:'Fixture',date:'2026-12-05'};
const visa={reference:url('relation-visa'),version:'TEST-1',repere:'§ 2',par:'Fixture',date:'2026-12-05'};
const decision={angleId,angleVisaReference:angle.reference_validation,documents:{story:doc(story),decryptage:doc(deep)},relation:{type:'histoire_decryptage',from:ref('article',story.id),to:ref('article',deep.id),status:'valide',provenance,visa}};
const verify=(e,p,a,s,d)=>e.visa.reference===visa.reference&&p.angleVisaReference===a.reference_validation&&s.id===story.id&&d.id===deep.id;
const pairConfig={registry:fixture,articles:[story,deep],decisions:[decision],isAdmitted:d=>d.published===true,verifyRelationVisa:verify};
const pairIndex=overrides=>createHistoryDecryptageIndex({...pairConfig,...overrides});

const sid='fixture|C1|U1';
function synthetic({decisions=[decision],blocked=[],admitted=()=>true}={}){
 const x=pairIndex({decisions,isAdmitted:admitted});
 const rows=[{kind:'subject',id:sid,cycle:'fixture',eligibility:{eligible:false}},{kind:'cycle',id:'fixture',eligibility:{eligible:false}},{kind:'perspective',id:data.perspective_principale,eligibility:{eligible:false}},{kind:'angle',id:angleId,subjectId:sid,perspectiveId:data.perspective_principale,validationReference:angle.reference_validation,eligibility:{eligible:false,matrixStatus:'valide'}},...[story,deep].map((a,i)=>({kind:'article',id:a.id,format:i?'grand-entretien-approfondi':'sur-le-terrain',subjectId:sid,cycle:'fixture',perspectiveId:data.perspective_principale,eligibility:{eligible:!blocked.includes(a.id),matrixStatus:'valide'}}))].map(r=>Object.freeze({...r,identityKey:JSON.stringify([r.kind,r.id])}));
 const cat={all:kind=>rows.filter(r=>!kind||r.kind===kind),get:r=>rows.find(x=>x.kind===r.kind&&x.id===r.id)??null};
 const owner=createOwnerSelection({catalogue:cat,registry:{sujets:[{id:sid,cycle:'fixture',conversation:'C1',contexte:'U1',contributions:[{article_id:story.id},{article_id:deep.id}],cloture:{statut:'aucune_cloture_enregistree',analysis_id:null}}]},angles:fixture,matrix:{all:()=>[]}});
 const empty={groups:()=>[],all:()=>[],availableAnalysisForArticle:()=>null,availableContributionsForAnalysis:()=>null};
 return {selection:createReadingSelection({catalogue:cat,owners:owner,pairs:x,analyses:empty}),pairs:x};
}
test('binôme synthétique validé : réciprocité 3B, relation unique, aucune navigation active',()=>{
 const {selection:x,pairs:p}=synthetic(),a=x.forArticle(story.id),b=x.forArticle(deep.id);
 assert.equal(a.counterpart.article.id,deep.id);assert.equal(b.counterpart.article.id,story.id);assert.equal(a.counterpart.relation,b.counterpart.relation);
 assert.equal(a.counterpart.relation,p.all()[0]);assert.equal(a.counterpart.direction,'directe');assert.equal(b.counterpart.direction,'inverse');assert.equal(a.counterpart.navigable,false);assert.equal(a.subject,null);assert.equal(x.bySubject(sid).contributions.length,2);
});
test('binôme synthétique absent, candidat ou réservé : aucune substitution',()=>{
 for(const decisions of [[],...['candidate','reserve'].map(status=>[{...decision,relation:{...decision.relation,status,visa:null}}])]){
  const {selection:x}=synthetic({decisions});assert.equal(x.counterpart(story.id),null);assert.equal(x.counterpart(deep.id),null);assert.equal(x.bySubject(sid).contributions.length,2);
 }
});
test('binôme synthétique : refus indépendant aux deux niveaux d’éligibilité',()=>{
 for(const id of [story.id,deep.id]){const {selection:x,pairs:p}=synthetic({blocked:[id]});assert.equal(p.all()[0].status,'valide');assert.equal(x.counterpart(story.id),null);assert.equal(x.counterpart(deep.id),null);assert.equal(x.bySubject(sid).contributions.length,1);}
 const {selection:x}=synthetic({admitted:()=>false});assert.equal(x.counterpart(story.id),null);assert.equal(x.counterpart(deep.id),null);
});
test('sélections vides et multiples sans doublon ; immutabilité',()=>{
 const before=JSON.stringify({registry,angles,articles,corpus,dossiers}),x=reading();
 const empty=x.bySubject('industrie|C99|U99');assert.equal(empty.known,false);assert.deepEqual(empty.contributions,[]);assert.equal(empty.regardCroise,null);
 const unknown=x.forArticle('fixture/inconnu');assert.equal(unknown.known,false);assert.equal(unknown.eligible,false);assert.equal(unknown.counterpart,null);
 for(const s of registry.sujets){const g=x.bySubject(s.id);assert.equal(new Set(g.contributions.map(r=>r.identityKey)).size,g.contributions.length);assert.deepEqual(g,x.bySubject(s.id));}
 assert(Object.isFrozen(x.bySubject(ind).contributions));assert.throws(()=>x.bySubject(ind).contributions.push({}),TypeError);
 assert.equal(JSON.stringify({registry,angles,articles,corpus,dossiers}),before);
 console.log('3G.3a : 25 sujets, 33 contributions, 2 clôtures, 10 histoires contributrices, zéro binôme réel, 83 candidates préservées.');
});
