// V9.0 — 3C. Projection des clôtures historiques, jamais création d'une clôture.
import {closedContexts,allowedAnalysis} from './cycle-composition-v85.mjs';
import {subjectId,parseSubjectId} from './subject-identity.mjs';
import {createSubjectResolver} from './subject-resolution.mjs';
import {createSubjectCatalogue} from './subject-selection.mjs';
import {createRelationIndex,defineRelation} from './editorial-relations.mjs';
import {createHistoryDecryptageIndex} from './history-decryptage-relations.mjs';
import {formatOf} from './editorial-formats.mjs';
import {allEditorialAdmissions} from './editorial-admissions.mjs';

const check=(ok,message)=>{if(!ok)throw new Error('Relations Regards croisés V9.0 : '+message);};
const freeze=x=>{if(x&&typeof x==='object'){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};
const ref=(kind,id)=>({kind,id});
const local=['sur-le-terrain','petit-entretien'];
const closurePath='media-prototype/src/lib/cycle-composition-v85.mjs';
const dossiersPath='content/rubriques/dossiers-publics-v88.json';
const registryPath='content/rubriques/sujets-contextualises-v90.json';
// Sources figées effectivement vérifiées lors du paquet 2F. La recette
// atteste une concordance technique, non un nouveau visa matriciel/littéraire.
const baseline='4ac39bcf07a5ce74632389593600420ad97491aa';
const sourceUrl=path=>'https://github.com/hocinereguida-byte/enplateau-site/blob/'+baseline+'/'+path;
const receipt='https://github.com/hocinereguida-byte/enplateau-site/actions/runs/47474402089';
const owner=d=>subjectId(d.cycle,d.conversation,d.contexte);
const validDoc=d=>d&&['source_document_url','validation_document_url','source_document_version','blob_git','fichier'].every(k=>typeof d[k]==='string'&&d[k].trim());
function memberProof(subject,contribution,dossiers){
 const row=dossiers.contributions[contribution.source_contribution_v88];
 check(row&&row.article_id===contribution.article_id&&owner(row)===subject.id&&row.statut_rattachement===contribution.statut_rattachement,'provenance historique de contribution divergente : '+contribution.article_id);
 check(validDoc(contribution.document)&&contribution.document.fichier==='content/articles/'+contribution.article_id+'.md','document de contribution absent ou divergent');
 return {reference:sourceUrl(dossiersPath),version:'UX V8.8',repere:'contributions['+contribution.source_contribution_v88+'] ; '+subject.id,nature:'registre_historique',motif:'Appartenance propriétaire constatée dans les registres historiques, sans nouveau visa matriciel.',par:'Registre historique V8.8',date:dossiers.date};
}
function closureProof(subject,closure){
 check(subject.cloture.source===closurePath&&subject.cloture.date_arbitrage==='2026-12-02'&&subject.cloture.analysis_id===closure.analysisId&&validDoc(subject.cloture.document)&&subject.cloture.document.fichier==='content/articles/'+closure.analysisId+'.md','provenance de clôture divergente');
 return {reference:sourceUrl(closurePath),version:baseline,repere:'closedContexts : '+subject.id+' / '+closure.analysisId,nature:'decision_editoriale',motif:'Clôture historique explicitement enregistrée, portant sur le triplet entier.',par:'Direction éditoriale (arbitrage historique consigné)',date:subject.cloture.date_arbitrage};
}
/**
 * Inventaire complet requis : l'admission peut changer, pas les preuves
 * d'appartenance. Aucune arête directe RC-histoire n'est enregistrée :
 * la réciprocité passe par le sujet propriétaire. Les arêtes validées de
 * fiction_sujet attestent uniquement la concordance historique 2B/2F.
 * Aucun visa matriciel ni autorisation de publication n'est produit.
 */
export function createSubjectAnalysisIndex({registry,angles,compatibility,dossiers,articles,policy,decisions=[],verifyRelationVisa}){
 check(Array.isArray(articles)&&Array.isArray(dossiers?.contributions)&&dossiers.revision==='UX V8.8'&&dossiers.date==='2026-12-02','inventaire ou référence V8.8 invalide');
 check(typeof policy?.isAdmitted==='function'&&typeof policy?.hasValidClassification==='function','politiques éditoriales explicites requises');
 const r=freeze(structuredClone(registry)),d=freeze(structuredClone(dossiers)),all=freeze(structuredClone(articles));
 const resolver=createSubjectResolver(r,angles,policy);
 const selection=createSubjectCatalogue(r,angles,compatibility,policy)(all);
 const pairs=createHistoryDecryptageIndex({registry:angles,articles:all,decisions,isAdmitted:policy.isAdmitted,verifyRelationVisa});
 const byId=new Map(all.map(a=>[a.id,a]));
 check(byId.size===all.length,'article dupliqué');
 const selected=new Map(selection.identifiedSubjects.map(s=>[s.id,s]));
 const groups=new Map(),articleSubjects=new Map(),nodes=[],edges=[],proofs=new Map();
 function addArticle(subject,id,expected,kind,provenance,visa){
  const article=byId.get(id);
  check(article,'manuscrit historique absent : '+id);
  const x=resolver.inspectArticle(article);
  check(x.membership==='concordant'&&x.subjectId===subject.id&&x.documentMatches&&x.formatMatches&&x.matrixStatus===expected,'concordance propriétaire ou documentaire divergente : '+id);
  check(kind==='analyse'?x.closureMatches&&allowedAnalysis(article):local.includes(formatOf(article.data))||formatOf(article.data)==='grand-entretien-approfondi','format ou clôture incompatible : '+id);
  check(!articleSubjects.has(id),'appartenance dupliquée : '+id);
  articleSubjects.set(id,subject.id);
  nodes.push({...ref('article',id),format:formatOf(article.data),admission:x.admission,matrixStatus:x.matrixStatus});
  const edge=defineRelation({type:kind==='analyse'?'analyse_sujet':'fiction_sujet',from:ref('article',id),to:ref('subject',subject.id),status:'valide',provenance,visa});
  proofs.set(edge.id,edge);edges.push(edge);
 }
 for(const closure of closedContexts){
  const id=subjectId(closure.cycle,closure.conversation,closure.context),s=resolver.resolveId(id),v=selected.get(id);
  check(s&&v&&s.cloture.statut==='cloture_historique_confirmee'&&s.cloture.analysis_id===closure.analysisId,'clôture non concordante : '+id);
  check(!groups.has(id),'clôture dupliquée');
  nodes.push({...ref('subject',id),admission:v.hasAdmittedContent?'admise':'non_admise',matrixStatus:'non_applicable'});
  const p=closureProof(s,closure);
  addArticle(s,closure.analysisId,'hors_matrice','analyse',p,{reference:p.reference,version:p.version,repere:p.repere,par:p.par,date:p.date});
  // Le dossier de clôture est historique : les Décryptages autonomes admis après
  // la clôture restent dans le catalogue du sujet, sans visa rétroactif du Regard croisé.
  const historical=s.contributions.filter(c=>{
   if(c.source_contribution_v88!==null)return true;
   const admission=allEditorialAdmissions.find(a=>a.path.slice(0,-3)===c.article_id&&a.collectionPolicy==='none');
   // Les nouveaux B/P de préproduction relèvent du sujet, sans créer un visa rétroactif de clôture.
   if(admission?.admissionSchema===2&&admission.derogationPreprod===true&&['benchmark','perspective'].includes(admission.format)){
    check(c.source_admission===admission.dossierUrl&&c.angle_id_valide===admission.angleId&&c.statut_rattachement==='valide'&&formatOf(byId.get(c.article_id)?.data)===admission.format&&validDoc(c.document)&&c.document.validation_document_url===admission.dossierUrl,'Admission multi-traitement ultérieure sans provenance : '+c.article_id);
    return false;
   }
   check(admission?.historicalCompanion,'Admission historique sans compagnonnage : '+c.article_id);
   check(admission&&c.source_admission===admission.visaUrl&&c.angle_id_valide===admission.angleId&&c.statut_rattachement==='valide'&&formatOf(byId.get(c.article_id)?.data)==='grand-entretien-approfondi'&&validDoc(c.document),'Admission ultérieure sans provenance : '+c.article_id);
   return false;
  });
  for(const c of historical){
   const provenance=memberProof(s,c,d);
   addArticle(s,c.article_id,c.statut_rattachement,'fiction',provenance,{reference:receipt,version:baseline,repere:'Recette 2F ; '+registryPath+' ; '+s.id+' ; '+c.article_id,par:'Contrôle technique de concordance 2B/2F',date:'2026-12-05'});
  }
  const stories=historical.map(c=>c.article_id).filter(id=>local.includes(formatOf(byId.get(id).data)));
  const decryptages=historical.map(c=>c.article_id).filter(id=>formatOf(byId.get(id).data)==='grand-entretien-approfondi');
  groups.set(id,freeze({subjectId:id,analysisId:closure.analysisId,storyIds:stories,registeredDecryptageIds:decryptages,closureStatus:s.cloture.statut,prospectivePath:v.prospectivePath,routeActive:false,presentationReady:v.readyForPresentation,analysisAvailable:v.admittedAnalysisIds.includes(closure.analysisId),admittedFictionIds:v.admittedFictionIds,closureDocument:s.cloture.document,contributionDocuments:historical.map(c=>({articleId:c.article_id,document:c.document}))}));
 }
 const index=createRelationIndex({nodes,relations:edges,verifyValidatedRelation:edge=>JSON.stringify(proofs.get(edge.id))===JSON.stringify(edge)});
 function groupForArticle(id){return groups.get(articleSubjects.get(id))??null;}
 function availableAnalysisForArticle(id){
  const g=groupForArticle(id);
  return g&&g.analysisAvailable&&g.admittedFictionIds.includes(id)?freeze({analysisId:g.analysisId,subjectId:g.subjectId}):null;
 }
 function availableContributionsForAnalysis(id){
  const g=groupForArticle(id);
  if(!g||g.analysisId!==id||!g.analysisAvailable)return null;
  const stories=g.storyIds.filter(id=>g.admittedFictionIds.includes(id));
  const decryptagePairs=stories.flatMap(storyId=>{
   const other=pairs.availableCounterpart(storyId);
   if(!other||!g.registeredDecryptageIds.includes(other.article.id)||!g.admittedFictionIds.includes(other.article.id))return [];
   return [{storyId,decryptageId:other.article.id,relationId:other.relation.id}];
  });
  return freeze({subjectId:g.subjectId,analysisId:id,storyIds:stories,decryptagePairs});
 }
 return Object.freeze({
  all:()=>index.all(),
  groups:()=>freeze([...groups.values()]),
  forSubject:id=>{parseSubjectId(id);return groups.get(id)??null;},
  forArticle:groupForArticle,
  linksFor:ref=>index.linksFor(ref),
  availableAnalysisForArticle,availableContributionsForAnalysis,
 });
}
