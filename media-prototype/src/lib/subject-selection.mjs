// V9.0 — 2E : sélection commune, prospective et sans effet sur les pages publiques.
import {createSubjectResolver} from './subject-resolution.mjs';
import {createSubjectRouteContract} from './subject-routes.mjs';

const nonEmpty=x=>typeof x==='string'&&x.trim().length>0;
const immutable=x=>{
 if(x&&typeof x==='object'){for(const v of Object.values(x))immutable(v);Object.freeze(x);}
 return x;
};
// Convention technique : un visa explicite "valide" et les deux textes sont
// indispensables. Les reformulations V8.8 ne constituent pas ce visa.
export function presentationState(subject){
 const status=subject.statut_presentation_v90;
 const question=subject.question_contextualisee;
 const chapo=subject.chapo_editorial_valide;
 return Object.freeze({status,ready:status==='valide'&&nonEmpty(question)&&nonEmpty(chapo)});
}

export function createSubjectCatalogue(registry,angles,compatibility,policy){
 if(typeof policy?.isAdmitted!=='function'||typeof policy?.hasValidClassification!=='function')
  throw new TypeError('Politiques éditoriales explicites requises');
 const resolver=createSubjectResolver(registry,angles,policy);
 const routes=createSubjectRouteContract(registry,angles,compatibility);
 const subjects=registry.sujets.map(s=>resolver.resolveId(s.id));
 const knownIds=new Set(subjects.flatMap(s=>[...s.contributions.map(c=>c.article_id),...(s.cloture.analysis_id?[s.cloture.analysis_id]:[])]));
 const inventoryCount=registry.inventaire_a_instruire.length;
 return function select(articles){
  if(!Array.isArray(articles))throw new TypeError('Liste de publications requise');
  const byId=new Map(),diagnostics=[];
  for(const a of articles){
   if(!nonEmpty(a?.id)||!a.data||typeof a.data!=='object')throw new TypeError('Publication invalide');
   if(byId.has(a.id))throw new Error('Identifiant de publication dupliqué : '+a.id);
   byId.set(a.id,a);
   if(!knownIds.has(a.id))diagnostics.push({articleId:a.id,reason:'article_non_reference'});
  }
  function evaluate(id,subject,kind){
   const a=byId.get(id);
   if(!a)return {articleId:id,kind,selected:false,reasons:['article_absent'],admission:'non_evaluee',membership:'non_evaluee',matrixStatus:'non_etabli'};
   const result=resolver.inspectArticle(a);
   const reasons=[];
   if(result.membership!=='concordant'||result.subjectId!==subject.id)reasons.push('appartenance_non_concordante');
   if(result.admission!=='admise')reasons.push('admission_non_etablie');
   if(result.classification!=='conforme')reasons.push('classification_non_conforme');
   if(!result.documentMatches)reasons.push('document_non_concordant');
   if(!result.formatMatches)reasons.push('format_non_concordant');
   if(kind==='analyse'){
    if(!result.closureMatches||result.matrixStatus!=='hors_matrice')reasons.push('cloture_non_concordante');
   }else if(!['valide','a_valider'].includes(result.matrixStatus))reasons.push('matrice_non_concordante');
   return {articleId:id,kind,selected:reasons.length===0,reasons,admission:result.admission,membership:result.membership,matrixStatus:result.matrixStatus,recordedMatrixStatus:result.recordedMatrixStatus,classification:result.classification,documentMatches:result.documentMatches};
  }
  const identifiedSubjects=subjects.map(subject=>{
   const decisions=subject.contributions.map(c=>evaluate(c.article_id,subject,'fiction'));
   if(subject.cloture.analysis_id)decisions.push(evaluate(subject.cloture.analysis_id,subject,'analyse'));
   const selected=decisions.filter(x=>x.selected);
   const presentation=presentationState(subject);
   const hasAdmittedContent=selected.length>0;
   // Une analyse autorisée peut être un contenu admis, mais ne crée jamais
   // un sujet ou une clôture : seuls les sujets du registre sont parcourus.
   return {id:subject.id,cycle:subject.cycle,conversation:subject.conversation,contexte:subject.contexte,
    conversationId:subject.conversation_id,prospectivePath:routes.canonicalPath(subject.id),routeActive:false,
    presentation,hasAdmittedContent,readyForPresentation:hasAdmittedContent&&presentation.ready,
    question: presentation.ready?subject.question_contextualisee:null,
    chapo: presentation.ready?subject.chapo_editorial_valide:null,
    closureStatus:subject.cloture.statut,
    admittedFictionIds:selected.filter(x=>x.kind==='fiction').map(x=>x.articleId),
    admittedAnalysisIds:selected.filter(x=>x.kind==='analyse').map(x=>x.articleId),
    decisions};
  });
  return immutable({identifiedSubjects,subjectsWithAdmittedContent:identifiedSubjects.filter(s=>s.hasAdmittedContent),
   subjectsReadyForPresentation:identifiedSubjects.filter(s=>s.readyForPresentation),unassignedContextCount:inventoryCount,diagnostics});
 };
}
