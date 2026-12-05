import assert from 'node:assert/strict';
import {test} from 'node:test';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {subjectId,conversationId,parseSubjectId} from '../src/lib/subject-identity.mjs';
import {closedContexts} from '../src/lib/cycle-composition-v85.mjs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url));
const json=p=>JSON.parse(read(p));
const r=json('content/rubriques/sujets-contextualises-v90.json');
const d=json('content/rubriques/dossiers-publics-v88.json');
const a=json('content/programmation/angles.json');
const key=x=>subjectId(x.cycle,x.conversation,x.contexte);
const fictions=r.sujets.flatMap(s=>s.contributions.map(c=>({s,c})));
const analyses=r.sujets.filter(s=>s.cloture.analysis_id).map(s=>({s,c:{article_id:s.cloture.analysis_id,document:s.cloture.document}}));
function metadata(path){
 const b=read(path);
 const header=b.toString('utf8').match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1];
 assert(header,'Front matter absent '+path);
 const field=k=>{const line=header.split(/\r?\n/).find(x=>x.startsWith(k+': '));assert(line,'Champ manquant '+k+' '+path);const v=line.slice(k.length+2);try{return JSON.parse(v)}catch{return v.replace(/^'|'$/g,'');}};
 const sha=createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
 return {field,sha};
}
test('25 identités uniques et 22 conversations propriétaires, 20 cycles',()=>{
 assert.equal(r.sujets.length,25);
 assert.equal(new Set(r.sujets.map(key)).size,25);
 assert.equal(new Set(r.sujets.map(s=>s.conversation_id)).size,22);
 assert.equal(new Set(r.sujets.map(s=>s.cycle)).size,20);
 for(const s of r.sujets){assert.equal(s.id,key(s));assert.deepEqual(parseSubjectId(s.id),{cycle:s.cycle,conversation:s.conversation,contexte:s.contexte});assert.equal(s.conversation_id,conversationId(s.cycle,s.conversation));}
});
test('provenance exacte des conversations, contextes et reformulations V8.8',()=>{
 for(const s of r.sujets){
 const c=d.conversations[s.provenance.conversation_v88],x=d.contextes[s.provenance.contexte_v88];
 assert.equal(c.cycle,s.cycle);assert.equal(c.conversation,s.conversation);
 assert.equal(x.cycle,s.cycle);assert.equal(x.contexte,s.contexte);
 assert.deepEqual([s.intitule_conversation_historique,s.titre_conversation_v88,s.statut_conversation_v88],[c.intitule_source,c.titre_public,c.statut]);
 assert.deepEqual([s.intitule_contexte_historique,s.titre_contexte_v88,s.presentation_contexte_v88,s.statut_contexte_v88],[x.intitule_source,x.titre_public,x.presentation_publique,x.statut]);
 assert.equal(s.question_contextualisee,null);assert.equal(s.chapo_editorial_valide,null);assert.equal(s.statut_presentation_v90,'a_valider');
 }
});
test('33 contributions exhaustives, sans doublon ni nouveau visa matriciel',()=>{
 assert.equal(fictions.length,33);
 assert.deepEqual(fictions.map(({c})=>c.article_id).sort(),d.contributions.map(c=>c.article_id).sort());
 for(const {s,c} of fictions){
 const original=d.contributions[c.source_contribution_v88];assert.equal(original.article_id,c.article_id);assert.equal(key(original),s.id);assert.equal(c.statut_rattachement,original.statut_rattachement);
 const valid=c.statut_rattachement==='valide';assert.equal(c.source_angle.registre,valid?'angles':'rattachements_a_valider');
 const angle=a[c.source_angle.registre][c.source_angle.index];assert.equal(key(angle),s.id);assert.equal(angle.statut,c.statut_rattachement);
 if(valid){assert(Object.values(angle.articles).includes(c.article_id));assert.equal(c.angle_id_valide,angle.id);assert.equal(c.reference_validation_angle,angle.reference_validation);}else{assert.equal(angle.article_id,c.article_id);assert.equal(c.angle_id_valide,null);assert.equal(c.reference_validation_angle,null);}
 }
 assert.equal(fictions.filter(({c})=>c.statut_rattachement==='valide').length,3);assert.equal(fictions.filter(({c})=>c.statut_rattachement==='a_valider').length,30);
});
test('les 35 manuscrits confirment les triplets, références, versions et états',()=>{
 assert.equal(new Set([...fictions,...analyses].map(({c})=>c.article_id)).size,35);
 for(const {s,c} of [...fictions,...analyses]){
 const m=c.document;assert.equal(m.fichier,'content/articles/'+c.article_id+'.md');
 const {field,sha}=metadata(m.fichier);
 assert.equal(sha,m.blob_git,'Empreinte '+c.article_id);
 assert.equal(subjectId(field('cycle'),field('conversation'),field('contexte')),s.id);
 for(const k of ['source_document_url','source_document_version','validation_document_url','statut_editorial','published','autorisation_publication'])assert.equal(m[k],field(k),c.article_id+' '+k);
 if(s.cloture.analysis_id===c.article_id)assert.equal(field('format'),'regard-croise');else assert.notEqual(field('format'),'regard-croise');
 }
});
test('les deux clôtures historiques restent la seule référence de clôture',()=>{
 assert.equal(analyses.length,2);
 assert.deepEqual(analyses.map(({s,c})=>({cycle:s.cycle,conversation:s.conversation,context:s.contexte,analysisId:c.article_id})).sort((a,b)=>a.cycle.localeCompare(b.cycle)),[...closedContexts].sort((a,b)=>a.cycle.localeCompare(b.cycle)));
 for(const s of r.sujets)assert.equal(s.cloture.statut,s.cloture.analysis_id?'cloture_historique_confirmee':'aucune_cloture_enregistree');
});
test('dix contextes sans contribution, sans conversation ni identité inventée',()=>{
 const expected=d.contextes.map((x,i)=>({x,i})).filter(({x})=>!d.contributions.some(c=>c.cycle===x.cycle&&c.contexte===x.contexte));
 assert.equal(r.inventaire_a_instruire.length,10);
 assert.deepEqual(r.inventaire_a_instruire.map(x=>x.source_contexte_v88).sort((a,b)=>a-b),expected.map(x=>x.i));
 for(const x of r.inventaire_a_instruire){const s=d.contextes[x.source_contexte_v88];assert.deepEqual([x.cycle,x.contexte,x.intitule_source,x.titre_public_v88,x.presentation_publique_v88,x.statut_source],[s.cycle,s.contexte,s.intitule_source,s.titre_public,s.presentation_publique,s.statut]);assert.equal(x.conversation,null);assert.equal(x.subject_id,null);assert.equal(x.statut_inventaire,'a_instruire');}
});
