import assert from 'node:assert/strict';
import {test} from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import {parse} from 'yaml';
import {createHistoryDecryptageIndex} from '../src/lib/history-decryptage-relations.mjs';
import {complementaryArticle,validateAngleRegistry} from '../src/lib/angle-registry.mjs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const registry=JSON.parse(read('content/programmation/angles.json'));
const root=new URL('../../content/articles/',import.meta.url);
const walk=(dir,prefix='')=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(new URL(e.name+'/',dir),prefix+e.name+'/'):e.name.endsWith('.md')?[{id:prefix+e.name.slice(0,-3),data:parse(fs.readFileSync(new URL(e.name,dir),'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/)[1])}]:[]);
const real=walk(root);
const ref=id=>({kind:'article',id});
const url=x=>'https://example.invalid/'+x;
const angleId='FIX-C1-U1-01';
const data={cycle:'fixture',conversation:'C1',contexte:'U1',unite_programmation:'FIX-C1-U1',perspective_principale:'finance-investissement',reference_angle:angleId,angle:'Question synthétique',published:true};
const make=(id,format)=>({id:'fixture/'+id,data:{...data,format:format==='sur-le-terrain'?'chronique':'entretien',traitement_editorial:format,code_editorial:'FIX-'+id,source_document_url:url(id),source_document_version:'TEST-1',validation_document_url:url(id+'-visa')}});
const story=make('histoire','sur-le-terrain'),deep=make('decryptage','grand-entretien-approfondi');
const angle={...data,id:angleId,statut:'valide',question_editoriale:data.angle,traitement_local:'sur-le-terrain',reference_validation:url('angle-visa'),articles:{terrain:story.id,approfondissement:deep.id}};
const fixture={schema:1,angles:[angle],rattachements_a_valider:[]};
const doc=a=>Object.fromEntries(['source_document_url','source_document_version','validation_document_url'].map(k=>[k,a.data[k]]));
const provenance={reference:url('decision'),version:'TEST-1',repere:'§ 1',nature:'decision_editoriale',motif:'Complémentarité fictive explicitement documentée.',par:'Fixture',date:'2026-12-05'};
const visa={reference:url('relation-visa'),version:'TEST-1',repere:'§ 2',par:'Fixture',date:'2026-12-05'};
const decision={angleId,angleVisaReference:angle.reference_validation,documents:{story:doc(story),decryptage:doc(deep)},relation:{type:'histoire_decryptage',from:ref(story.id),to:ref(deep.id),status:'valide',provenance,visa}};
const verify=(e,p,a,s,d)=>e.visa.reference===visa.reference&&p.angleVisaReference===a.reference_validation&&s.id===story.id&&d.id===deep.id;
const config={registry:fixture,articles:[story,deep],decisions:[decision],isAdmitted:d=>d.published===true,verifyRelationVisa:verify};
const create=overrides=>createHistoryDecryptageIndex({...config,...overrides});
test('corpus réel : trois angles valides, trente attentes, aucun binôme ni nouvelle association',()=>{
 assert.equal(real.length,35);assert.deepEqual(validateAngleRegistry(registry,real),[]);
 const before=JSON.stringify(registry);
 const x=createHistoryDecryptageIndex({registry,articles:real,isAdmitted:()=>true});
 assert.equal(x.all().length,0);assert.equal(x.reports().length,3);assert(x.reports().every(y=>y.status==='incomplet'&&y.storyId===null));
 assert.equal(registry.rattachements_a_valider.length,30);
 for(const a of real){assert.equal(x.availableCounterpart(a.id),null);assert.equal(complementaryArticle(registry,a,real),null);}
 assert.equal(JSON.stringify(registry),before);
 console.log('3B : 35 manuscrits, 3 angles valides, 30 attentes, 0 binôme réel.');
});
test('paire synthétique validée : même angle, relation unique et réciprocité',()=>{
 const x=create();assert.equal(x.all().length,1);assert.equal(x.reports()[0].status,'valide');
 const left=x.availableCounterpart(story.id),right=x.availableCounterpart(deep.id);
 assert.equal(left.article.id,deep.id);assert.equal(right.article.id,story.id);
 assert.equal(left.relation,right.relation);assert.equal(left.angleId,angleId);
 assert.equal(left.direction,'directe');assert.equal(right.direction,'inverse');
 assert.equal(complementaryArticle(fixture,story,[story,deep]).article.id,deep.id);
 assert.equal(complementaryArticle(fixture,deep,[story,deep]).article.id,story.id);
});
test('admission indépendante : aucun lien disponible si une extrémité non admise',()=>{
 for(const id of [story.id,deep.id]){
  const articles=[story,deep].map(a=>a.id===id?{...a,data:{...a.data,published:false}}:a);
  const x=create({articles});assert.equal(x.all()[0].status,'valide');
  assert.equal(x.availableCounterpart(story.id),null);assert.equal(x.availableCounterpart(deep.id),null);
  assert(x.linksFor(id).some(l=>l.self.admission==='non_admise'));
 }
 assert.equal(complementaryArticle(fixture,story,[story]),null);
 assert.throws(()=>create({isAdmitted:undefined}),/admission/);
});
test('paire matricielle sans décision, candidate ou réservée : aucun accès validé',()=>{
 const empty=create({decisions:[]});assert.equal(empty.all().length,0);assert.equal(empty.reports()[0].status,'non_documente');
 for(const status of ['candidate','reserve']){
  const x=create({decisions:[{...decision,relation:{...decision.relation,status,visa:null}}],verifyRelationVisa:undefined});
  assert.equal(x.all()[0].status,status);assert.equal(x.availableCounterpart(story.id),null);assert.equal(x.availableCounterpart(deep.id),null);
 }
});
test('aucune proximité de triplet ou de perspective ne constitue une paire',()=>{
 const other={...story,id:'fixture/autre',data:{...story.data,code_editorial:'AUTRE',reference_angle:null}};
 const a={...angle,articles:{terrain:null,approfondissement:deep.id},traitement_local:null};
 const pending={article_id:other.id,code_editorial:other.data.code_editorial,cycle:data.cycle,conversation:data.conversation,contexte:data.contexte,unite_programmation:data.unite_programmation,perspective_principale:data.perspective_principale,traitement_local:'sur-le-terrain',reference_angle_historique:null,question_historique:other.data.angle,statut:'a_valider'};
 const r={schema:1,angles:[a],rattachements_a_valider:[pending]};
 const x=create({registry:r,articles:[other,deep],decisions:[]});assert.equal(x.all().length,0);
 assert.equal(complementaryArticle(r,other,[other,deep]),null);
 assert.throws(()=>create({registry:r,articles:[other,deep]}),/sans paire exacte/);
});
test('chaque dimension matricielle et référence exacte sont nécessaires',()=>{
 for(const k of ['cycle','conversation','contexte','unite_programmation','perspective_principale']){
  const wrong={...deep,data:{...deep.data,[k]:'AUTRE'}};
  assert.throws(()=>create({articles:[story,wrong]}),/registre matriciel/);
  assert.equal(complementaryArticle(fixture,story,[story,wrong]),null);
 }
 assert.throws(()=>create({articles:[story,{...deep,data:{...deep.data,reference_angle:'AUTRE'}}]}),/référence d’angle/);
});
test('format divergent, Regard croisé ou mêmes extrémités refusés',()=>{
 for(const format of ['sur-le-terrain','petit-entretien','regard-croise']){
  const wrong={...deep,data:{...deep.data,format:format==='regard-croise'?format:'entretien',traitement_editorial:format}};
  assert.throws(()=>create({articles:[story,wrong]}),/registre matriciel/);
  assert.equal(complementaryArticle(fixture,story,[story,wrong]),null);
 }
 const f=structuredClone(fixture);f.angles[0].articles.approfondissement=story.id;
 assert.throws(()=>create({registry:f}),/registre matriciel/);
 assert.equal(complementaryArticle(f,story,[story,deep]),null);
});
test('visa matriciel, versions, sources et visas individuels contrôlés exactement',()=>{
 assert.throws(()=>create({decisions:[{...decision,angleVisaReference:url('autre') }]}),/visa matriciel/);
 for(const role of ['story','decryptage'])for(const k of ['source_document_version','source_document_url','validation_document_url']){
  const d=structuredClone(decision);d.documents[role][k]=k.endsWith('_url')?url('autre'):'TEST-2';
  assert.throws(()=>create({decisions:[d]}),/version, source ou visa individuel/);
 }
 assert.throws(()=>create({articles:[story,{...deep,data:{...deep.data,validation_document_url:''}}]}),/visas individuels/);
 assert.throws(()=>create({decisions:[{...decision,relation:{...decision.relation,visa:null}}]}),/sans visa/);
 assert.throws(()=>create({verifyRelationVisa:undefined}),/visa non confirmé/);
 assert.throws(()=>create({verifyRelationVisa:()=>false}),/visa non confirmé/);
});
test('doublons, concurrence matricielle et décisions divergentes bloqués',()=>{
 assert.throws(()=>create({decisions:[decision,decision]}),/dupliqué/);
 assert.throws(()=>create({decisions:[{...decision,relation:{...decision.relation,from:ref(deep.id),to:ref(story.id)}}]}),/extrémités/);
 assert.throws(()=>create({articles:[story,deep,story]}));
 const f=structuredClone(fixture);f.angles.push({...angle,id:'AUTRE'});
 assert.throws(()=>create({registry:f}),/registre matriciel/);
 assert.equal(complementaryArticle(f,story,[story,deep]),null);
 assert.equal(complementaryArticle(fixture,story,[story,deep,deep]),null);
});
test('lecture indépendante, données immuables et aucun changement de statut',()=>{
 const before=JSON.stringify(config),x=create();
 assert.equal(JSON.stringify(config),before);
 assert(Object.isFrozen(x.all()[0]));assert(Object.isFrozen(x.availableCounterpart(story.id).article.data));
 assert.throws(()=>{x.availableCounterpart(story.id).article.data.published=false;},TypeError);
 assert.equal(x.availableCounterpart(story.id).article.data.published,true);
});
