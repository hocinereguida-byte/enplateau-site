import assert from 'node:assert/strict';
import {test} from 'node:test';
import fs from 'node:fs';
import {createSubjectResolver} from '../src/lib/subject-resolution.mjs';
import {subjectId,ownerCycleFromPublicAlias} from '../src/lib/subject-identity.mjs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const registry=JSON.parse(read('content/rubriques/sujets-contextualises-v90.json'));
const angles=JSON.parse(read('content/programmation/angles.json'));
const resolver=createSubjectResolver(registry,angles);
const key=d=>subjectId(d.cycle,d.conversation,d.contexte);
const all=registry.sujets.flatMap(s=>[...s.contributions.map(c=>c.article_id),...(s.cloture.analysis_id?[s.cloture.analysis_id]:[])]);
function article(id){
  const header=read('content/articles/'+id+'.md').match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1];
  assert(header,id);
  const fields=['cycle','conversation','contexte','format','traitement_editorial','genre_narratif','unite_programmation','perspective_principale','code_editorial','reference_angle','angle','source_document_version','source_document_url','validation_document_url','statut_editorial','published','autorisation_publication'];
  const data={};
  for(const k of fields){const l=header.split(/\r?\n/).find(x=>x.startsWith(k+': '));if(!l)continue;const v=l.slice(k.length+2);try{data[k]=JSON.parse(v);}catch{data[k]=v.replace(/^'|'$/g,'');}}
  return {id,data};
}
const known=article('industrie/ind-c1-cst-01-brouillon');
const admitted=createSubjectResolver(registry,angles,{isAdmitted:d=>d.published===true,hasValidClassification:()=>true});
test('résolution exacte des 25 triplets, identités immuables',()=>{
 for(const s of registry.sujets){const resolved=resolver.resolve(s.cycle,s.conversation,s.contexte);assert.equal(resolved.id,s.id);assert.equal(resolver.resolveId(s.id),resolved);assert(Object.isFrozen(resolved));assert(Object.isFrozen(resolved.contributions));}
 assert.equal(resolver.resolve('industrie','C2','CST'),null);
 assert.equal(resolver.resolve('immobilier','C1','CST'),null);
 assert.throws(()=>resolver.resolveId('industrie|C1'),TypeError);
 assert.throws(()=>resolver.resolve('numerique','C4','C4-U1'),TypeError);
 assert.equal(resolver.resolve(ownerCycleFromPublicAlias('numerique'),'C4','C4-U1').id,'numerique-telecom|C4|C4-U1');
});
test('10 contextes non attribués ne deviennent pas des sujets',()=>{
 for(const x of registry.inventaire_a_instruire){
   assert.equal(x.conversation,null);assert.equal(x.subject_id,null);
   assert.equal(resolver.resolve(x.cycle,'C1',x.contexte),null);
   assert.equal(resolver.resolve(x.cycle,'C2',x.contexte),null);
 }
});
test('les 35 articles réels concordent, sans confondre admission et matrice',()=>{
 const found=all.map(id=>resolver.inspectArticle(article(id)));
 assert.equal(found.length,35);assert.equal(new Set(all).size,35);
 for(const x of found){assert.equal(x.membership,'concordant');assert(x.subject);assert(x.documentMatches);assert(x.formatMatches);assert.equal(x.admission,'non_evaluee');assert.equal(x.classification,'non_evaluee');}
 assert.equal(found.filter(x=>x.matrixStatus==='valide').length,3);
 assert.equal(found.filter(x=>x.matrixStatus==='a_valider').length,30);
 assert.equal(found.filter(x=>x.matrixStatus==='hors_matrice'&&x.closureMatches).length,2);
});
test('un sujet existant ne suffit pas à reconnaître un article',()=>{
 const unknown=admitted.inspectArticle({...known,id:'fixture/inconnu'});
 assert.equal(unknown.subjectId,key(known.data));assert(unknown.subject);assert.equal(unknown.membership,'article_non_reference');assert.equal(unknown.matrixStatus,'non_etabli');assert.equal(unknown.admission,'admise');
 const wrong=admitted.inspectArticle({...known,data:{...known.data,conversation:'C4',contexte:'RSS'}});
 assert(wrong.subject);assert.equal(wrong.membership,'triplet_divergent');assert.equal(wrong.registeredSubjectId,'industrie|C1|CST');assert.equal(wrong.matrixStatus,'non_etabli');
 assert.equal(resolver.inspectArticle({id:known.id,data:{}}).membership,'identite_invalide');
});
test('admission et classification évaluées indépendamment du rattachement',()=>{
 const x=admitted.inspectArticle(known);assert.equal(x.admission,'admise');assert.equal(x.matrixStatus,'a_valider');assert.equal(x.classification,'conforme');
 const hidden=admitted.inspectArticle({...known,data:{...known.data,published:false}});assert.equal(hidden.membership,'concordant');assert.equal(hidden.matrixStatus,'a_valider');assert.equal(hidden.admission,'non_admise');
 const separate=createSubjectResolver(registry,angles,{isAdmitted:()=>true,hasValidClassification:()=>false});
 assert.equal(separate.inspectArticle(known).classification,'non_conforme');
});
test('aucun visa acquis par proximité, version ou perspective divergente',()=>{
 const x=admitted.inspectArticle({...known,data:{...known.data,perspective_principale:'inconnue'}});
 assert.equal(x.recordedMatrixStatus,'a_valider');assert.equal(x.matrixStatus,'divergent');
 const v=admitted.inspectArticle({...known,data:{...known.data,source_document_version:'V999'}});
 assert.equal(v.membership,'concordant');assert.equal(v.documentMatches,false);
 const valid=article('industrie/ind-c4-rss-04-philippe-lardelaguere');
 assert.equal(resolver.inspectArticle(valid).matrixStatus,'valide');
 assert.equal(resolver.inspectArticle({...valid,data:{...valid.data,unite_programmation:'FAUX'}}).matrixStatus,'divergent');
});
test('seuls les deux Regards croisés autorisés satisfont la clôture exacte',()=>{
 for(const s of registry.sujets.filter(s=>s.cloture.analysis_id)){
  const a=article(s.cloture.analysis_id),x=resolver.inspectArticle(a);
  assert(x.closureMatches);assert.equal(x.matrixStatus,'hors_matrice');
  assert(!resolver.inspectArticle({...a,id:'fixture/autre-analyse'}).closureMatches);
  assert(!resolver.inspectArticle({...a,data:{...a.data,conversation:'C2'}}).closureMatches);
  assert(!resolver.inspectArticle({...a,data:{...a.data,format:'chronique'}}).closureMatches);
 }
});
test('collision, fausse validation ou clôture inventée bloquent la création du résolveur',()=>{
 const clone=()=>structuredClone(registry);
 let r=clone();r.sujets.push(r.sujets[0]);assert.throws(()=>createSubjectResolver(r,angles));
 r=clone();r.sujets[0].contributions.push(r.sujets[0].contributions[0]);assert.throws(()=>createSubjectResolver(r,angles));
 r=clone();r.sujets[0].contributions[0].statut_rattachement='valide';assert.throws(()=>createSubjectResolver(r,angles));
 r=clone();r.sujets[0].cloture.analysis_id='fixture/analyse';assert.throws(()=>createSubjectResolver(r,angles));
 r=clone();r.inventaire_a_instruire[0].conversation='C2';assert.throws(()=>createSubjectResolver(r,angles));
});
