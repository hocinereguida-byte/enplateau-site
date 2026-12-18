// V9.0 — paquet 2C. Résolution exacte, sans sélection publique ni changement de visa.
import {subjectId,conversationId,parseSubjectId} from './subject-identity.mjs';
import {closedContexts,allowedAnalysis} from './cycle-composition-v85.mjs';
import {formatOf,investigationFormats} from './editorial-formats.mjs';

const key=d=>subjectId(d.cycle,d.conversation,d.contexte);
const immutable=value=>{
  if(value&&typeof value==='object'){
    for(const v of Object.values(value))immutable(v);
    Object.freeze(value);
  }
  return value;
};
const require=(ok,message)=>{if(!ok)throw new Error('Résolution V9.0 : '+message);};
const sameTriplet=(x,id)=>key(x)===id;

/**
 * Le registre 2B est un instantané de concordance, non une source de nouveaux visas.
 * Les angles et clôtures historiques font autorité. Une divergence bloque la résolution.
 * L'admission est évaluée séparément par la politique existante, injectée par l'appelant.
 */
export function createSubjectResolver(registry,angleRegistry,{isAdmitted,hasValidClassification}={}){
  require(registry?.schema===1&&Array.isArray(registry.sujets)&&Array.isArray(registry.inventaire_a_instruire),'registre de sujets invalide');
  require([1,2].includes(angleRegistry?.schema)&&Array.isArray(angleRegistry.angles)&&Array.isArray(angleRegistry.rattachements_a_valider),'registre matriciel invalide');
  const r=immutable(structuredClone(registry)),a=immutable(structuredClone(angleRegistry));
  const subjects=new Map(),members=new Map(),inventory=new Set(),closures=new Map();
  const matricial=new Map();
  const addAngle=(id,entry)=>{
    require(typeof id==='string'&&id&&!matricial.has(id),'article matriciel dupliqué ou invalide : '+id);
    matricial.set(id,entry);
  };
  for(const angle of a.angles){
    require(angle.statut==='valide'&&typeof angle.id==='string'&&angle.id&&typeof angle.reference_validation==='string'&&angle.reference_validation.trim(),'visa matriciel invalide');
    if(a.schema===2){
      require(Array.isArray(angle.treatments)&&angle.treatments.length>0,'traitements absents');
      for(const t of angle.treatments){require(investigationFormats.includes(t.format)&&typeof t.validation_ref==='string'&&t.validation_ref.trim(),'traitement matrice invalide');addAngle(t.article_id,{angle,role:'traitement',expectedFormat:t.format,status:'valide'});}
      continue;
    }
    for(const [role,id] of Object.entries(angle.articles??{})){
      require(role==='terrain'||role==='approfondissement','rôle matriciel inconnu');
      if(id!==null) addAngle(id,{angle,role,status:'valide'});
    }
  }
  for(const angle of a.rattachements_a_valider){
    require(angle.statut==='a_valider','statut historique inattendu');
    addAngle(angle.article_id,{angle,role:'historique',status:'a_valider'});
  }
  for(const c of closedContexts){
    const id=subjectId(c.cycle,c.conversation,c.context);
    require(!closures.has(id),'clôture historique dupliquée : '+id);
    closures.set(id,c.analysisId);
  }
  for(const s of r.sujets){
    require(s.id===key(s)&&s.conversation_id===conversationId(s.cycle,s.conversation)&&!subjects.has(s.id),'identité incohérente ou dupliquée : '+s.id);
    require(Array.isArray(s.contributions)&&s.contributions.length>0,'sujet sans contribution : '+s.id);
    subjects.set(s.id,s);
    for(const c of s.contributions){
      const m=matricial.get(c.article_id);
      require(m&&!members.has(c.article_id)&&sameTriplet(m.angle,s.id)&&m.status===c.statut_rattachement,'rattachement incohérent : '+c.article_id);
      require(m.status==='valide'?c.angle_id_valide===m.angle.id&&c.reference_validation_angle===m.angle.reference_validation:c.angle_id_valide===null&&c.reference_validation_angle===null,'visa divergent : '+c.article_id);
      members.set(c.article_id,{subject:s,kind:'fiction',document:c.document,matrix:m});
    }
    const expected=closures.get(s.id)??null;
    require(s.cloture?.analysis_id===expected&&s.cloture.statut===(expected?'cloture_historique_confirmee':'aucune_cloture_enregistree'),'clôture divergente : '+s.id);
    if(expected){
      require(!members.has(expected)&&!matricial.has(expected),'Regard croisé dupliqué ou matriciel : '+expected);
      members.set(expected,{subject:s,kind:'analyse',document:s.cloture.document,matrix:null});
    }
  }
  for(const [id] of closures)require(subjects.has(id),'clôture hors registre : '+id);
  for(const [id] of matricial)require(members.has(id),'article matriciel hors registre : '+id);
  for(const x of r.inventaire_a_instruire){
    require(x.conversation===null&&x.subject_id===null&&x.statut_inventaire==='a_instruire','contexte à instruire attribué');
    // Cette clé n'est pas une identité de sujet : elle sert uniquement au contrôle d'inventaire.
    const pair=conversationId(x.cycle,x.contexte);
    require(!inventory.has(pair)&&!r.sujets.some(s=>s.cycle===x.cycle&&s.contexte===x.contexte),'contexte en double dans l’inventaire');
    inventory.add(pair);
  }

  function resolve(cycle,conversation,contexte){
    return subjects.get(subjectId(cycle,conversation,contexte))??null;
  }
  function resolveId(id){
    const p=parseSubjectId(id);
    return resolve(p.cycle,p.conversation,p.contexte);
  }
  function inspectArticle(article){
    const d=article?.data, id=article?.id;
    let triplet=null;
    try{triplet=key(d);}catch{}
    const subject=triplet===null?null:subjects.get(triplet)??null;
    const member=members.get(id);
    const membership=triplet===null?'identite_invalide':!member?'article_non_reference':member.subject.id!==triplet?'triplet_divergent':'concordant';
    // Le statut du registre est informatif ; il ne valide pas les données reçues.
    const recorded=member?.matrix?.status??(member?.kind==='analyse'?'hors_matrice':null);
    const documentMatches=membership==='concordant'&&!!member.document&&
      ['source_document_version','source_document_url','validation_document_url'].every(k=>typeof d[k]==='string'&&d[k]===member.document[k]);
    const format=d?formatOf(d):null;
    let matrixStatus='non_etabli',formatMatches=false,closureMatches=false;
    if(membership==='concordant'){
      if(member.kind==='analyse'){
        closureMatches=format==='regard-croise'&&allowedAnalysis(article);
        formatMatches=closureMatches;
        matrixStatus='hors_matrice';
      }else{
        const {angle,role,status}=member.matrix;
        const expectedFormat=member.matrix.expectedFormat??(role==='approfondissement'?'grand-entretien-approfondi':angle.traitement_local);
        formatMatches=investigationFormats.includes(format)&&format===expectedFormat;
        const compatible= ['unite_programmation','perspective_principale'].every(k=>typeof d[k]==='string'&&d[k]===angle[k])
          &&(status==='valide'||(d.code_editorial===angle.code_editorial&&(d.reference_angle??null)===angle.reference_angle_historique&&(d.angle??null)===angle.question_historique));
        matrixStatus=compatible&&formatMatches?status:'divergent';
      }
    }
    const admission=!d||typeof isAdmitted!=='function'?'non_evaluee':isAdmitted(d)===true?'admise':'non_admise';
    const classification=!d||typeof hasValidClassification!=='function'?'non_evaluee':hasValidClassification(d)===true?'conforme':'non_conforme';
    return Object.freeze({subject,subjectId:triplet,registeredSubjectId:member?.subject.id??null,membership,
      documentMatches,formatMatches,closureMatches,recordedMatrixStatus:recorded,matrixStatus,admission,classification});
  }
  return Object.freeze({resolve,resolveId,inspectArticle});
}
