import fs from 'node:fs';
import {parse} from 'yaml';
import assert from 'node:assert/strict';
import {admissions,validateAdmissions} from './admissions.mjs';
import {manuscriptFingerprint} from '../src/lib/home-selection.mjs';
import {frozenBibliographies} from '../src/lib/frozen-bibliographies.mjs';

const fnv=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return h.toString(16).padStart(8,'0')};
const registry=JSON.parse(fs.readFileSync('../content/programmation/angles.json','utf8'));
const blocked=/ANNEXE INTERNE|FICHE DE CLASSEMENT CMS — HORS TEXTE PUBLIC|REGISTRE ÉDITORIAL INTERNE — HORS PUBLICATION|Note interne — hors publication/;
for(const a of admissions){
 const source=fs.readFileSync('../content/articles/'+a.path,'utf8').replace(/\r\n/g,'\n');
 assert(!blocked.test(source),'Annexe interne importée : '+a.code);
 const m=source.match(/^---\n([\s\S]*?)\n---\n\n([\s\S]*)$/);
 assert(m,'Frontmatter invalide : '+a.code);
 const d=parse(m[1],{uniqueKeys:true}),body=m[2];
 const required={code_editorial:a.code,cycle:a.cycle,conversation:a.conversation,contexte:a.context,unite_programmation:a.unit,perspective_principale:a.perspective,source_document_version:a.version,validation_document_url:a.dossierUrl??a.visaUrl,reference_angle:a.angleId,angle:a.question,signature_auteur:a.author,traitement_editorial:a.format??'grand-entretien-approfondi',format:a.narrativeFormat??'entretien',genre_narratif:a.narrativeGenre??'grand-entretien',statut_editorial:'prepublication',autorisation_publication:'preproduction_uniquement',published:true};
 for(const [k,v] of Object.entries(required))assert.equal(d[k],v,a.code+' : '+k);
 assert(String(d.source_document_url).startsWith('https://docs.google.com/document/d/'+a.driveId+'/'),'Source Drive non conforme');
 for(const k of ['title','summary','source_notice','validation_narrative','validation_documentaire'])assert(typeof d[k]==='string'&&d[k].trim(),'Métadonnée manquante '+k);
 assert(Array.isArray(d.references_documentaires)&&d.references_documentaires.length===a.references,'Références incomplètes');
 for(const r of d.references_documentaires)assert(typeof r.title==='string'&&r.title.trim()&&/^https?:\/\//i.test(r.url)&&!r.url.includes(a.driveId)&&r.url!==a.visaUrl,'Référence non publique ou invalide');
 const paragraphs=body.trim().split(/\n\n+/);
 assert.equal(a.format==='petit-entretien'||a.sourceLayout==='signal-title-summary-signature-notice'?paragraphs.length+5:a.sourceSignaturePosition==='end'?paragraphs.length+3+paragraphs.filter(p=>p.startsWith('Oscar Sansfroid — ')||p.startsWith('Vincent Roulemapoule — ')).length:paragraphs.length+4,a.paragraphs,'Nombre de paragraphes publics');
 assert.equal(paragraphs.filter(p=>p.startsWith('## ')).length,a.headings,'Intertitres');
 assert((a.sourceSignaturePosition==='end'?paragraphs.at(-1)===a.sourceSignature&&!paragraphs.slice(0,-1).includes(a.sourceSignature):!paragraphs.includes(a.sourceSignature))&&!paragraphs.includes(d.source_notice),'Signature ou notice dupliquée dans le corps');
 const canonical=a.sourceLayout==='signal-title-summary-signature-notice'?[a.sourceFormat,d.title,d.summary,a.sourceSignature,d.source_notice,...paragraphs.map(p=>p.replace(/^## /,''))].join('\n'):a.sourceLayout==='title-summary-signature-notice'?[d.title,d.summary,a.sourceSignature,d.source_notice,...paragraphs.map(p=>p.replace(/^## /,''))].join('\n'):a.format==='petit-entretien'?[d.title,d.summary,a.sourceSignature,a.sourceFormat,d.source_notice,...paragraphs.map(p=>p.replace(/^## /,''))].join('\n'):a.sourceSignaturePosition==='end'?[d.title,d.summary,d.source_notice,...paragraphs.flatMap(p=>{const name=['Oscar Sansfroid','Vincent Roulemapoule'].find(n=>p.startsWith(n+' — '));return name?[name,p.slice(name.length+3)]:[p.replace(/^## /,'')];})].join('\n'):[a.sourceSignature,d.title,d.summary,d.source_notice,...paragraphs.map(p=>p.replace(/^## /,''))].join('\n');
 if(a.fullSourceFingerprint){const bibliography=frozenBibliographies[a.path.slice(0,-3)];assert(bibliography?.length===(a.bibliographyParagraphs??44),'Bibliographie figée absente');assert.equal(fnv(canonical+'\n'+bibliography.map(p=>p.text).join('\n')),a.fullSourceFingerprint,'Empreinte bibliographie intégrale différente');}
 assert.equal(fnv(canonical),a.publicFingerprint,'Empreinte source publique différente');
 assert.equal(manuscriptFingerprint({data:d,body}),a.homeFingerprint,'Empreinte accueil différente');
 const angle=registry.angles.find(x=>x.id===a.angleId);
 assert(angle?.statut==='valide'&&angle.question_editoriale===a.question&&(registry.schema===2?angle.treatments?.some(t=>t.article_id===a.path.slice(0,-3)&&t.format===(a.format??'grand-entretien-approfondi')):angle.articles?.[a.format==='petit-entretien'?'terrain':'approfondissement']===a.path.slice(0,-3)&&(a.format!=='petit-entretien'||angle.traitement_local==='petit-entretien')),'Angle non validé ou rattachement différent');
}
// Tests purement en mémoire ; aucune fiction créée dans le corpus.
assert.deepEqual(validateAdmissions([],false),[]);
assert.throws(()=>validateAdmissions([{}],false),/Admission interdite/);
assert.throws(()=>validateAdmissions([{}],true),/champ absent/);
assert.throws(()=>validateAdmissions(Array(16).fill({}),true),/quota/);
const fixture={path:'fixture/structure.md',code:'FIXTURE-TEST',cycle:'fixture',conversation:'C4',context:'TEST',unit:'TEST',perspective:'TEST',version:'V1.0',driveId:'TEST',visaUrl:'https://docs.google.com/document/d/TEST/edit',angleId:'TEST',question:'Test structure',author:'Test',sourceSignature:'Test — Les Grands Entretiens',date:'2026-01-01',bodySha256:'0'.repeat(64),metadataSha256:'1'.repeat(64),publicFingerprint:'00000000',homeFingerprint:'11111111',paragraphs:7,headings:1,references:1};
assert.deepEqual(validateAdmissions([fixture],true),[fixture]);
assert.throws(()=>validateAdmissions([fixture],false),/Admission interdite/);
const publicFixture={...fixture,previewExposure:'public_non_indexee',previewExposureAuthorization:'TEST — autorisation individuelle'};
assert.deepEqual(validateAdmissions([publicFixture],false),[publicFixture]);
assert.throws(()=>validateAdmissions([{...publicFixture,previewExposureAuthorization:''}],false),/Admission interdite/);
assert.throws(()=>validateAdmissions([fixture,fixture],true),/dupliquée/);
assert.throws(()=>validateAdmissions([{...fixture,bodySha256:'invalide'}],true),/SHA-256/);
assert.throws(()=>validateAdmissions([{...fixture,path:'../structure.md'}],true),/Chemin/);
assert.throws(()=>validateAdmissions([{...fixture,sourceSignature:'Autre'}],true),/Signature/);
console.log('E07.2 : '+admissions.length+' admission(s) contrôlée(s), verrou de préproduction et empreintes de lecture.');
