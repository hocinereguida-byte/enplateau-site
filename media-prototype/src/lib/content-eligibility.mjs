// V9.0 — 3G.2a : décisions d'éligibilité prospectives, sans sélection de liens ni routage.
// Les politiques 2C/2E restent les autorités de l'admission des articles.
import {createSubjectResolver} from './subject-resolution.mjs';
import {createSubjectCatalogue} from './subject-selection.mjs';
import {defineRelation} from './editorial-relations.mjs';
const freeze=x=>{if(x&&typeof x==='object'){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};
const check=(ok,message)=>{if(!ok)throw new Error('Eligibilité V9.0 : '+message);};
const nonEmpty=x=>typeof x==='string'&&x.trim().length>0;
const literaryStates=['fige','retenu_pour_pilote','valide','retenu_comite_go_preprod'];
const ref=(kind,id)=>({kind,id});
const noRoute=()=>({status:'non_evaluee',path:null,active:false});
const base=(kind,id)=>({kind,id,identity:'non_etablie',admission:'non_evaluee',policyAdmission:'non_evaluee',classification:'non_evaluee',literary:{status:'non_evaluee',reference:null},matrixStatus:'non_etabli',presentation:{status:'non_applicable',ready:false},route:noRoute(),eligible:false,reasons:[]});
const missing=(kind,id)=>freeze({...base(kind,id),reasons:['identite_non_etablie']});
/**
 * Les états restent distincts. eligible = contenu sélectionnable, non pas lien
 * navigable. Aucune route effective n'est attestée ici (3G.3d).
 * collections est le registre contrôlé 3D ; une identité n'est pas une admission.
 */
export function createContentEligibility({registry,angles,compatibility,articles,collections,corpusUsage,policy,environment}){
 check(typeof policy?.isAdmitted==='function'&&typeof policy?.hasValidClassification==='function','politiques explicites requises');
 check(environment&&['preview','production'].includes(environment.environment)&&typeof environment.indexable==='boolean','environnement explicite requis');
 check(Array.isArray(articles)&&typeof collections?.thought==='function'&&typeof collections?.get==='function'&&typeof collections?.forThought==='function','inventaires contrôlés requis');
 const env={environment:environment.environment,indexable:environment.indexable};
 const preview=env.environment==='preview'&&!env.indexable;
 // La politique existante est évaluée telle quelle ; une autorisation limitée
 // ne vaut jamais permission de production, même si la politique injectée est vraie.
 const scope=d=>d.autorisation_publication!=='preproduction_uniquement'||preview;
 const scoped={isAdmitted:d=>policy.isAdmitted(d)===true&&scope(d),hasValidClassification:policy.hasValidClassification};
 const resolver=createSubjectResolver(registry,angles,policy);
 const selection=createSubjectCatalogue(registry,angles,compatibility,scoped)(articles);
 const decisions=new Map(selection.identifiedSubjects.flatMap(s=>s.decisions.map(d=>[d.articleId,d])));
 const articleStates=new Map(),subjectStates=new Map(),thoughtStates=new Map(),collectionStates=new Map();
 for(const a of articles){
  const x=resolver.inspectArticle(a),d=decisions.get(a.id),identity=x.membership==='concordant'?'concordante':'non_concordante';
  const reasons=d?[...d.reasons]:['article_non_reference'];
  if(!scope(a.data))reasons.push('autorisation_limitee_preproduction');
  const literary={status:x.documentMatches&&nonEmpty(a.data.validation_narrative)?'documentee':'non_evaluee',reference:x.documentMatches&&nonEmpty(a.data.validation_narrative)?a.data.validation_narrative:null};
  // Le libellé de visa est une trace documentaire, pas une nouvelle validation.
  articleStates.set(a.id,freeze({...base('article',a.id),identity,admission:x.admission==='admise'&&scope(a.data)?'admise':'non_admise',policyAdmission:x.admission,classification:x.classification,literary,matrixStatus:x.matrixStatus,subjectId:x.subjectId,documentMatches:x.documentMatches,formatMatches:x.formatMatches,eligible:d?.selected===true,reasons}));
 }
 const article=id=>articleStates.get(id)??missing('article',id);
 for(const s of selection.identifiedSubjects){
  const reasons=[];if(!s.hasAdmittedContent)reasons.push('aucun_contenu_admis');if(!s.presentation.ready)reasons.push('presentation_non_validee');
  subjectStates.set(s.id,freeze({...base('subject',s.id),identity:'concordante',admission:s.hasAdmittedContent?'admise':'non_admise',matrixStatus:'non_applicable',presentation:{...s.presentation},route:{status:'prospective_inactive',path:s.prospectivePath,active:false},eligible:s.readyForPresentation,reasons}));
 }
 const subject=id=>subjectStates.get(id)??missing('subject',id);
 function thought(id){
  if(thoughtStates.has(id))return thoughtStates.get(id);
  const p=collections.thought(id);if(!p)return missing('thought',id);
  const owner=collections.forThought(id),identity=owner?.collectionId===p.collectionId&&p.cmsId===id?'concordante':'non_concordante';
  const literary={status:literaryStates.includes(p.literaryStatus)?p.literaryStatus:'non_evaluee',reference:nonEmpty(p.reference)?p.reference:null};
  const reasons=[];
  if(identity!=='concordante')reasons.push('appartenance_non_concordante');
  if(!literaryStates.includes(p.literaryStatus)||!literary.reference)reasons.push('validation_litteraire_non_etablie');
  if(!preview||corpusUsage!=='preproduction_uniquement')reasons.push('corpus_non_autorise_dans_environnement');
  // La règle historique dépend de l'article source admis. Aucun nouveau
  // régime pour les pensées autonomes ou hors corpus n'est décidé en 3G.2a.
  if(p.articleId===null)reasons.push('admission_autonome_non_etablie');
  else if(!article(p.articleId).eligible)reasons.push('source_non_eligible');
  const eligible=reasons.length===0;
  const admission=eligible?'admise':p.articleId===null&&reasons.length===1?'non_evaluee':'non_admise';
  const state=freeze({...base('thought',id),identity,admission,literary,matrixStatus:p.angleStatus,collectionId:p.collectionId,sourceArticleId:p.articleId,eligible,reasons});
  thoughtStates.set(id,state);return state;
 }
 function collection(id){
  if(collectionStates.has(id))return collectionStates.get(id);
  const c=collections.get(id);if(!c)return missing('collection',id);
  const reasons=[],members=c.thoughtIds.map(thought),eligibleCount=members.filter(p=>p.eligible).length;
  if(!preview||corpusUsage!=='preproduction_uniquement')reasons.push('corpus_non_autorise_dans_environnement');
  if(c.sourceArticleIds.length===0)reasons.push('admission_autonome_non_etablie');
  if(!eligibleCount)reasons.push('aucune_pensee_eligible');
  const eligible=reasons.length===0;
  const state=freeze({...base('collection',id),identity:'concordante',admission:eligible?'admise':c.sourceArticleIds.length===0&&preview&&corpusUsage==='preproduction_uniquement'?'non_evaluee':'non_admise',matrixStatus:'non_applicable',literary:{status:'non_applicable',reference:null},eligible,eligibleThoughtCount:eligibleCount,reasons});
  collectionStates.set(id,state);return state;
 }
 const evaluate=r=>({article,subject,thought,collection}[r.kind]?.(r.id)??missing(r.kind,r.id));
 // Les index sont les autorités déjà contrôlées 3A–3F. Aucun record brut
 // ni qualification documentaire ne peut tenir lieu de visa dans cette API.
 function relation(index,id){
  const all=index?.allAssociations??index?.all;
  check(typeof all==='function','index relationnel contrôlé requis');
  const found=all.call(index).filter(e=>e.id===id);check(found.length<=1,'relation dupliquée');
  if(!found.length)return freeze({id,status:'absente',eligible:false,navigable:false,reasons:['relation_absente']});
  const e=defineRelation(found[0]),from=evaluate(e.from),to=evaluate(e.to),reasons=[];
  if(e.status!=='valide')reasons.push('relation_non_validee');
  if(!from.eligible||!to.eligible)reasons.push('extremite_non_eligible');
  // La validation relationnelle reste celle de l'index injecté ; aucune
  // route active n'est déduite de l'existence d'une relation.
  return freeze({id:e.id,status:e.status,from:e.from,to:e.to,eligible:reasons.length===0,navigable:false,routeStatus:'non_evaluee',reasons});
 }
 return Object.freeze({article,subject,thought,collection,evaluate,relation,environment:freeze(env)});
}
