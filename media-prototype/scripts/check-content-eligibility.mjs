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
test('35 articles : parité avec la véritable sélection 2E et états matriciels distincts',()=>{
 const x=make(),s=selectContextualSubjects(articles,now),counts={valide:0,a_valider:0,hors_matrice:0};
 for(const d of s.identifiedSubjects.flatMap(s=>s.decisions)){const a=x.article(d.articleId);assert.equal(a.eligible,d.selected);assert.equal(a.admission,d.admission);assert.equal(a.matrixStatus,d.matrixStatus);assert.equal(a.identity,'concordante');assert.equal(a.route.status,'non_evaluee');counts[a.matrixStatus]++;}
 assert.deepEqual(counts,{valide:3,a_valider:30,hors_matrice:2});
 assert.equal(x.article(known.id).literary.status,'documentee');
});
test('identité, document, admission, classification et matrice indépendants',()=>{
 const a=make({articles:change(known,{source_document_version:'V999'})}).article(known.id);
 assert.equal(a.identity,'concordante');assert.equal(a.admission,'admise');assert.equal(a.documentMatches,false);assert.equal(a.eligible,false);assert.equal(a.literary.status,'non_evaluee');
 const b=make({articles:change(known,{published:false})}).article(known.id);assert.equal(b.identity,'concordante');assert.equal(b.admission,'non_admise');assert.equal(b.matrixStatus,'a_valider');assert.equal(b.literary.status,'documentee');assert.equal(b.eligible,false);
 for(const data of [{conversation:'C4',contexte:'RSS'},{perspective_principale:'inconnue'},{format:'regard-croise'},{summary:''},{publication_date:'2099-01-01T12:00:00+01:00'}])assert.equal(make({articles:change(known,data)}).article(known.id).eligible,false);
});
test('préproduction : autorisation explicite, version et environnement indépendants',()=>{
 assert(make().article(grand.id).eligible);
 assert.equal(make({articles:change(grand,{autorisation_publication:'non_autorisee'})}).article(grand.id).eligible,false);
 assert.equal(make({articles:change(grand,{source_document_version:'V999'})}).article(grand.id).eligible,false);
 for(const environment of [{environment:'production',indexable:true},{environment:'preview',indexable:true}]){
  const x=make({environment});assert.equal(x.article(grand.id).policyAdmission,'admise');assert.equal(x.article(grand.id).admission,'non_admise');assert.equal(x.article(grand.id).eligible,false);
  assert.equal(x.article(known.id).eligible,false);
  assert(corpus.items.every(p=>!x.thought(p.cmsId).eligible));assert(corpus.collections.every(c=>!x.collection(c.collectionId).eligible));
 }
});
test('25 sujets admis par leurs contenus mais zéro présentation et route prospective inactive',()=>{
 const x=make();for(const s of registry.sujets){const d=x.subject(s.id);assert.equal(d.admission,'admise');assert.equal(d.presentation.ready,false);assert.equal(d.eligible,false);assert.equal(d.route.status,'prospective_inactive');assert.equal(d.route.active,false);}
 const r=structuredClone(registry),s=r.sujets.find(s=>s.id==='industrie|C1|CST');s.statut_presentation_v90='valide';s.question_contextualisee='Question de test ?';s.chapo_editorial_valide='Chapô de test.';
 const d=make({registry:r}).subject(s.id);assert.equal(d.eligible,true);assert.equal(d.route.active,false);
 assert.equal(make({registry:r,articles:[]}).subject(s.id).eligible,false);
});
test('clôtures historiques exactes, aucune admission par proximité',()=>{
 const x=make({articles:[...articles,{...analysis,id:'fixture/analyse'}]});
 assert(x.article(analysis.id).eligible);assert.equal(x.article('fixture/analyse').eligible,false);
 assert.equal(x.article('fixture/analyse').identity,'non_concordante');
 assert.equal(registry.sujets.filter(s=>s.cloture.analysis_id).length,2);
});
test('674 pensées, 35 recueils, quatre états littéraires et matrice indépendante',()=>{
 const x=make(),states=corpus.items.map(p=>x.thought(p.cmsId));assert.equal(states.filter(p=>p.eligible).length,674);
 assert.equal(states.filter(p=>p.matrixStatus==='valide').length,45);assert.equal(states.filter(p=>p.matrixStatus==='a_regulariser').length,629);
 for(const p of corpus.items){const d=x.thought(p.cmsId);assert.equal(d.literary.status,p.literaryStatus);assert.equal(d.literary.reference,p.reference);assert.equal(d.collectionId,p.collectionId);assert.equal(d.route.active,false);}
 for(const c of corpus.collections){const d=x.collection(c.collectionId);assert(d.eligible);assert.equal(d.eligibleThoughtCount,c.activeCount);}
 for(const id of ['R17-ES-P02','R08-OS-R07','R17-WB-WB02']){assert(!corpus.items.some(p=>p.reference===id));assert.equal(x.thought(id).eligible,false);}
 assert.equal(new Set(states.map(p=>p.id)).size,674);
});
test('retrait d’une source : admission des pensées suspendue sans modification littéraire ni matricielle',()=>{
 const x=make({articles:change(known,{published:false})});
 const ps=corpus.items.filter(p=>p.articleId===known.id);assert(ps.length>0);
 for(const p of ps){const d=x.thought(p.cmsId);assert.equal(d.eligible,false);assert.equal(d.literary.status,p.literaryStatus);assert.equal(d.matrixStatus,p.angleStatus);}
 assert.equal(x.collection(ps[0].collectionId).eligible,false);
 assert(corpus.items.filter(p=>p.articleId!==known.id).every(p=>x.thought(p.cmsId).eligible));
});
test('recueils autonomes identifiés mais aucune admission nouvelle, réserves littéraires non admises',()=>{
 const fixture=build(),x=make({collections:fixture.registry});
 assert.equal(x.collection(I.autonomous).identity,'concordante');assert.equal(x.collection(I.autonomous).admission,'non_evaluee');assert.equal(x.collection(I.autonomous).eligible,false);
 assert.equal(x.collection(I.empty).eligible,false);assert.equal(x.thought(I.s).eligible,false);
 const p=corpus.items[0],fake={...collections,thought:id=>id===p.cmsId?{...p,literaryStatus:'reserve'}:collections.thought(id)};
 const q=make({collections:fake}).thought(p.cmsId);assert.equal(q.eligible,false);assert(q.reasons.includes('validation_litteraire_non_etablie'));
});
test('83 relations candidates et qualifications documentaires : aucune promotion',()=>{
 const trans=json('content/programmation/compatibilite-rattachements-transversaux-v90.json'),perspectives=json('content/rubriques/perspectives-publics-v89.json');
 const editorial=read('media-prototype/src/lib/editorial.ts'),publicCycleCodes=[...editorial.slice(editorial.indexOf('export const cycleCatalogue'),editorial.indexOf('export const cycleFamilies')).matchAll(/"code": "([^"]+)"/g)].map(m=>m[1]);
 const args={compatibility:trans,angles,articles,perspectives,subjects:registry,publicCycleCodes},p=createHistoricalPerspectiveIndex(args),c=createHistoricalSectorIndex(args),x=make();
 const audit=json('docs/audit-rattachements-transversaux-v90-3f3a.json'),q=audit.parts.map(json).flatMap(p=>Object.values(p.groups).flat());
 assert.equal(q.filter(r=>r.qualification==='concordance').length,77);assert.equal(q.filter(r=>r.qualification==='reserve').length,6);
 for(const i of [p,c])for(const e of i.all()){const d=x.relation(i,e.id);assert.equal(d.status,'candidate');assert.equal(d.eligible,false);assert.equal(d.navigable,false);}
 assert.equal(p.all().length+c.all().length,83);
});
test('relation validée indépendante de l’admission et des routes',()=>{
 const m=createHistoricalMembershipIndex(config),e=m.all()[0],x=make(),d=x.relation(m,e.id);
 assert.equal(d.status,'valide');assert.equal(d.eligible,true);assert.equal(d.navigable,false);
 const blocked=make({environment:{environment:'production',indexable:true}}).relation(m,e.id);assert.equal(blocked.status,'valide');assert.equal(blocked.eligible,false);
 assert.equal(x.relation(m,'absente').status,'absente');assert.throws(()=>x.relation(e,e.id),/index relationnel/);
});
test('immuabilité, politiques obligatoires, doublons et absence de route active',()=>{
 const before=JSON.stringify({registry,angles,compatibility,articles,corpus}),x=make();
 for(const p of corpus.items)x.thought(p.cmsId);for(const c of corpus.collections)x.collection(c.collectionId);
 assert.equal(JSON.stringify({registry,angles,compatibility,articles,corpus}),before);
 assert(Object.isFrozen(x.article(known.id)));assert.throws(()=>{x.article(known.id).route.active=true;},TypeError);
 assert.throws(()=>make({policy:null}));assert.throws(()=>make({environment:null}));assert.throws(()=>make({articles:[...articles,known]}),/dupliqué/);
 console.log('3G.2a : 35 articles, 25 sujets sans présentation validée, 674 pensées, 35 recueils, 83 candidates ; aucune route activée.');
});
