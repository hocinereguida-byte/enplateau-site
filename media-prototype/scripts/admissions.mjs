import assert from 'node:assert/strict';
import {allEditorialAdmissions} from '../src/lib/editorial-admissions.mjs';

export function validateAdmissions(entries, protectedPreview=false){
 assert(Array.isArray(entries),'Registre d’admission invalide');
 const historical=entries.filter(a=>a?.admissionSchema!==2);
 assert(historical.length<=15,'Registre E07.2 invalide ou quota historique dépassé');
 for(const a of entries)assert(protectedPreview||(a?.previewExposure==='public_non_indexee'&&typeof a.previewExposureAuthorization==='string'&&a.previewExposureAuthorization.trim()),'Admission interdite : aperçu protégé ou autorisation explicite individuelle de préproduction publique requise.');
 const paths=new Set(),codes=new Set(),angles=new Set();
 for(const a of entries){
  assert(a&&typeof a==='object','Entrée d’admission invalide');
  for(const k of ['path','code','cycle','conversation','context','unit','perspective','version','driveId','angleId','question','author','sourceSignature','date','bodySha256','metadataSha256','publicFingerprint','homeFingerprint'])assert(typeof a[k]==='string'&&a[k].trim(),'Admission : champ absent '+k);
  assert(/^[a-z0-9-]+\/[a-z0-9-]+\.md$/.test(a.path)&&a.path.startsWith(a.cycle+'/'),'Chemin admission invalide');
  assert(/^C[0-9]+$/.test(a.conversation)&&/^V[0-9]+\.[0-9]+$/.test(a.version),'Conversation ou version invalide');
  assert(/^[0-9a-f]{64}$/.test(a.bodySha256)&&/^[0-9a-f]{64}$/.test(a.metadataSha256),'SHA-256 manquant');
  assert(/^[0-9a-f]{8}$/.test(a.publicFingerprint)&&/^[0-9a-f]{8}$/.test(a.homeFingerprint),'Empreinte de lecture invalide');
  assert(/^\d{4}-\d{2}-\d{2}$/.test(a.date)&&!Number.isNaN(Date.parse(a.date)),'Date d’admission invalide');
  assert(/^[A-Za-z0-9_-]+$/.test(a.driveId)&&/^https:\/\/docs\.google\.com\/document\/d\/[A-Za-z0-9_-]+\//.test(a.admissionSchema===2&&a.derogationPreprod===true?a.dossierUrl:a.visaUrl),'Source ou référence de validation invalide');
  if(a.derogationPreprod===true)assert(a.admissionSchema===2&&a.previewExposure==='public_non_indexee'&&a.previewExposureAuthorization?.trim(),'Dérogation limitée à la préproduction');
  assert(a.admissionSchema===2?(['Benchmark','Perspective','Décryptage','Interview','Reportage','Chronique'].some(f=>typeof a.sourceFormat==='string'&&a.sourceFormat.toLowerCase().startsWith(f.toLowerCase()))&&(a.sourceSignature==='Par '+a.author||(['title-summary-signature-notice','signature-title-summary-notice'].includes(a.sourceLayout)&&(a.sourceSignature===a.author+' — '+a.sourceFormat||a.sourceSignature==='Par '+a.author+' — '+a.sourceFormat)))):a.format==='petit-entretien'?a.sourceSignature==='Par '+a.author&&typeof a.sourceFormat==='string'&&(a.sourceFormat.startsWith('INTERVIEW — ')||a.sourceFormat==='Interview | Santé | Droit & régulation'):a.sourceLayout==='signal-title-summary-signature-notice'?a.sourceSignature==='Par '+a.author&&typeof a.sourceFormat==='string'&&a.sourceFormat.startsWith('Décryptage · '):a.sourceLayout==='title-summary-signature-notice'?a.sourceSignature.startsWith(a.author+' — Décryptage — '):a.sourceSignaturePosition==='end'?a.sourceSignature===a.author:a.sourceSignature===a.author+' — Les Grands Entretiens','Signature source invalide');
  assert(a.admissionSchema===2?['petit-entretien','grand-entretien-approfondi','benchmark','perspective','sur-le-terrain'].includes(a.format):a.format===undefined||a.format==='petit-entretien','Format admission invalide');
  for(const k of ['paragraphs','headings','references'])assert(Number.isInteger(a[k])&&a[k]>0,'Structure admission invalide : '+k);
  assert(a.paragraphs>a.headings+4,'Structure du corps invalide');
  assert(!paths.has(a.path)&&!codes.has(a.code)&&(a.admissionSchema===2||!angles.has(a.angleId)),'Admission dupliquée');
  paths.add(a.path);codes.add(a.code);if(a.admissionSchema!==2)angles.add(a.angleId);
 }
 return entries;
}
export const admissions=validateAdmissions(allEditorialAdmissions,process.env.SDA_PROTECTED_PREVIEW==='1');
export const expectedArticleCount=32+admissions.length;
