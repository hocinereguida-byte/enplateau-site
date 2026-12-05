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





import {createMatrixRelationIndex,createHistoricalMatrixRelationIndex} from '../src/lib/matrix-thought-relations.mjs';
const historical=options=>createHistoricalMatrixRelationIndex(config,options);
const ranges=(a,b)=>Array.from({length:b-a+1},(_,i)=>'p'+String(a+i).padStart(4,'0'));
test('45 propriétaires exacts, 629 absences et aucun propriétaire de recueil déduit',()=>{
 const x=historical();
 assert.equal(x.all().length,45);assert(x.all().every(e=>e.type==='pensee_angle'&&e.status==='valide'));
 const expectedTour=[...ranges(39,57),...ranges(141,150)].sort(),expectedCulture=ranges(224,239);
 assert.deepEqual(x.linksFor(ref('angle','TOU-C3-U1-TEC-01')).map(l=>l.other.id).sort(),expectedTour);
 assert.deepEqual(x.linksFor(ref('angle','CUL-C5-U2-FIN-01')).map(l=>l.other.id).sort(),expectedCulture);
 assert.equal(x.linksFor(ref('angle','IND-C4-RSS-04')).length,0);
 for(const p of corpus.items){
  const n=x.node(ref('thought',p.cmsId)),links=x.linksFor(n);
  assert.equal(n.matrixStatus,p.angleStatus);assert.equal(n.admission,'non_evaluee');
  if(p.angleStatus==='valide'){assert.equal(links.length,1);assert.equal(links[0].other.id,p.angleId);}else{assert.equal(p.angleId,null);assert.equal(links.length,0);}
 }
 for(const c of corpus.collections)assert.equal(x.linksFor(ref('collection',c.collectionId)).length,0);
});
test('reciprocity and historical evidence, no other families',()=>{
 const x=historical();
 for(const e of x.all()){
  assert.equal(x.get(e.type,e.from,e.to),e);
  assert.equal(x.linksFor(e.to).find(l=>l.other.id===e.from.id).relation,e);
  assert.equal(e.provenance.nature,'registre_historique');assert(e.visa.repere.includes(e.from.id));
 }
 assert.equal(x.node(ref('angle','TOU-C3-U1-TEC-01')).admission,'non_applicable');
});
test('source and matrix divergences rejected; exclusions/coexistences unchanged',()=>{
 const c=structuredClone(corpus);c.items.find(p=>p.angleStatus==='a_regulariser').angleId='IND-C4-RSS-04';
 assert.throws(()=>createHistoricalMatrixRelationIndex({...config,corpus:c}));
 const b=structuredClone(angles);b.angles[1].reference_validation='not-a-url';
 assert.throws(()=>createHistoricalMatrixRelationIndex({...config,angles:b}));
 const x=historical();
 for(const p of corpus.items.filter(p=>['R14-OS-C05','R15-LG-P03','R07-JT-C10','R17-ES-R10'].includes(p.reference)))assert(x.node(ref('thought',p.cmsId)));
 assert.equal(corpus.items.filter(p=>['R17-ES-P02','R08-OS-R07','R17-WB-WB02'].includes(p.reference)).length,0);
});
const one='recueil-fixture-01',two='recueil-fixture-02',a='fixture-angle-a',b='fixture-angle-b',c='fixture-angle-c';
const p=(cmsId,collectionId,angleId)=>({cmsId,collectionId,articleId:null,key:'fixture|'+cmsId,text:'Texte synthétique '+cmsId,author:'Jean Toksik',angleStatus:angleId?'valide':'a_regulariser',angleId,angleQuestion:angleId?'Question '+angleId:'Question non régularisée'});
const col=(collectionId,thoughtIds)=>({collectionId,sourceArticleIds:[],thoughtIds,legacyArticleId:null,legacyUrl:null,source:'https://example.invalid/'+collectionId});
const fixtureThoughts=[p('p99901',one,a),p('p99902',one,null),p('p99903',two,null)];
const fixtureRegistry=createCollectionRegistry({collections:[col(one,['p99901','p99902']),col(two,['p99903'])],thoughts:fixtureThoughts,articleIds:[],signatures:['Jean Toksik'],legacyCollectionUrl:collectionUrl,permanentId:p=>p.cmsId,legacyThoughtUrl:p=>'/media/punchlines/'+p.cmsId+'/',legacyAnchor:p=>'fixture-'+p.cmsId});
const fixtureAngles=[a,b,c].map(id=>({id,statut:'valide',question_editoriale:'Question '+id,reference_validation:'https://example.invalid/'+id}));
const evidence={reference:'https://example.invalid/decision',version:'fixture-v1',repere:'fixture',par:'Comité synthétique',date:'2026-12-05'};
const historicalProof=()=>({provenance:{...evidence,nature:'registre_historique',motif:'Rattachement synthétique'},visa:evidence});
const synthetic=overrides=>createMatrixRelationIndex({registry:fixtureRegistry,angles:fixtureAngles,historicalProof,verifyHistorical:()=>true,...overrides});
const decision=(type,id,target,status='valide')=>({relation:{type,from:ref(type.startsWith('pensee')?'thought':'collection',id),to:ref('angle',target),status,provenance:{...evidence,nature:'decision_editoriale',motif:'Motif synthétique'},visa:status==='valide'?evidence:null},angleQuestion:'Question '+target,angleVisaReference:'https://example.invalid/'+target});
test('multiple explicit secondary angles; collections autonomous',()=>{
 const ds=[decision('pensee_angle_secondaire','p99901',b),decision('pensee_angle_secondaire','p99901',c),decision('pensee_angle_secondaire','p99902',b),decision('recueil_angle',one,a),decision('recueil_angle_secondaire',one,b),decision('recueil_angle_secondaire',one,c),decision('recueil_angle_secondaire',two,b)];
 const x=synthetic({decisions:ds,verifyRelationVisa:()=>true});
 assert.equal(x.all().length,8);assert.equal(x.linksFor(ref('thought','p99901')).length,3);assert.equal(x.linksFor(ref('collection',one)).length,3);
 assert.equal(x.node(ref('thought','p99902')).matrixStatus,'a_regulariser');assert.equal(x.linksFor(ref('thought','p99903')).length,0);
 assert.equal(x.get('pensee_angle',ref('thought','p99902'),ref('angle',b)),null);
 assert.equal(x.node(ref('collection',one)).matrixStatus,'non_applicable');
});
test('candidate and reserve not promoted; no implicit recueil owner',()=>{
 const x=synthetic({decisions:[decision('recueil_angle',one,a,'candidate'),decision('pensee_angle_secondaire','p99902',b,'reserve')]});
 assert.equal(x.get('recueil_angle',ref('collection',one),ref('angle',a)).status,'candidate');
 assert.equal(x.get('pensee_angle_secondaire',ref('thought','p99902'),ref('angle',b)).status,'reserve');
 assert.equal(x.linksFor(ref('collection',two)).length,0);assert.equal(x.node(ref('thought','p99902')).matrixStatus,'a_regulariser');
});
test('explicit visa, exact question and matrix reference required',()=>{
 const d=decision('recueil_angle',one,a);
 assert.throws(()=>synthetic({decisions:[d]}),/visa non confirmé/);
 assert.throws(()=>synthetic({verifyHistorical:()=>false}),/visa non confirmé/);
 assert.throws(()=>synthetic({decisions:[{...d,angleQuestion:'Autre'}],verifyRelationVisa:()=>true}),/preuve matricielle/);
 assert.throws(()=>synthetic({decisions:[{...d,angleVisaReference:'https://example.invalid/autre'}],verifyRelationVisa:()=>true}),/preuve matricielle/);
 const copy=structuredClone(d);copy.relation.provenance.nature='registre_historique';
 assert.throws(()=>synthetic({decisions:[copy],verifyRelationVisa:()=>true}),/décision éditoriale/);
});
test('orphan, duplicate, two owners, and automatic regularisation rejected',()=>{
 const d=decision('recueil_angle',one,a),verifyRelationVisa=()=>true;
 assert.throws(()=>synthetic({decisions:[d,d],verifyRelationVisa}));
 assert.throws(()=>synthetic({decisions:[d,decision('recueil_angle',one,b)],verifyRelationVisa}),/cardinalité/);
 assert.throws(()=>synthetic({decisions:[decision('pensee_angle_secondaire','p99901',a)],verifyRelationVisa}),/redondant/);
 assert.throws(()=>synthetic({decisions:[decision('pensee_angle_secondaire','p99999',a)],verifyRelationVisa}));
 assert.throws(()=>synthetic({decisions:[decision('recueil_angle',one,'fixture-absent')],verifyRelationVisa}));
 assert.throws(()=>synthetic({decisions:[decision('pensee_angle','p99902',a)],verifyRelationVisa}),/hors périmètre/);
});
test('immutable projection and preserved input',()=>{
 const before=JSON.stringify(config),x=historical();
 assert.equal(JSON.stringify(config),before);assert(Object.isFrozen(x.all()));assert.throws(()=>{x.all()[0].to.id='autre';},TypeError);
 console.log('3E.2c : 45 angles propriétaires explicites, 629 absences préservées, zéro angle de recueil déduit.');
});
