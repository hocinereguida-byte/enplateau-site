// V9.0 — 3G.3a : sélection de lecture, sans création d'arêtes ni routage.
// 3B/3C sont les autorités relationnelles ; 3G.2b/2c fournissent identité,
// éligibilité et appartenance. Un sujet identifié n'est pas une page admise.
import {createHistoricalEditorialCatalogue} from './editorial-catalogue.mjs';
import {createOwnerSelection} from './owner-selection.mjs';
import {createHistoricalMatrixRelationIndex} from './matrix-thought-relations.mjs';
import {createHistoryDecryptageIndex} from './history-decryptage-relations.mjs';
import {createSubjectAnalysisIndex} from './subject-analysis-relations.mjs';
const check=(ok,message)=>{if(!ok)throw new Error('Sélection de lecture V9.0 : '+message);};
const freeze=x=>{if(x&&typeof x==='object'){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};
const ref=(kind,id)=>({kind,id});
const local=['sur-le-terrain','petit-entretien'];
const order=rows=>[...rows].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
const unique=rows=>order([...new Map(rows.map(r=>[r.identityKey,r])).values()]);
export function createReadingSelection({catalogue,owners,pairs,analyses}){
 check(typeof catalogue?.get==='function'&&typeof owners?.bySubject==='function'&&typeof pairs?.availableCounterpart==='function'&&typeof pairs?.all==='function'&&typeof analyses?.groups==='function'&&typeof analyses?.all==='function','autorités de lecture requises');
 const article=id=>catalogue.get(ref('article',id)),subject=id=>catalogue.get(ref('subject',id));
 const eligible=x=>x?.eligibility.eligible===true;
 const groups=new Map(),edges=new Map();
 for(const e of analyses.all()){
  check(['fiction_sujet','analyse_sujet'].includes(e.type)&&e.status==='valide'&&e.visa&&article(e.from.id)&&subject(e.to.id)&&!edges.has(e.id),'preuve de clôture divergente');
  check(article(e.from.id).subjectId===e.to.id,'appartenance de clôture divergente');edges.set(e.id,e);
 }
 for(const g of analyses.groups()){
  const s=subject(g.subjectId),r=article(g.analysisId),o=owners.bySubject(g.subjectId);
  check(s&&r&&r.format==='regard-croise'&&r.subjectId===s.id&&o.closure?.status==='cloture_historique_confirmee'&&o.closure.analysisId===r.id&&!groups.has(s.id),'clôture divergente');
  const members=[...g.storyIds,...g.registeredDecryptageIds];
  check(new Set(members).size===members.length&&members.every(id=>article(id)?.subjectId===s.id),'contributions de clôture divergentes');
  for(const id of [r.id,...members]){
   const type=id===r.id?'analyse_sujet':'fiction_sujet';
   check([...edges.values()].some(e=>e.type===type&&e.from.id===id&&e.to.id===s.id),'preuve propriétaire absente');
  }
  groups.set(s.id,g);
 }
 for(const s of catalogue.all('subject')){
  const o=owners.bySubject(s.id);
  check((o.closure?.status==='cloture_historique_confirmee')===groups.has(s.id),'clôture absente ou non autorisée');
 }
 const registeredPairs=new Map();
 for(const e of pairs.all()){
  const a=article(e.from.id),b=article(e.to.id);
  check(e.type==='histoire_decryptage'&&a&&b&&local.includes(a.format)&&b.format==='grand-entretien-approfondi'&&a.subjectId===b.subjectId&&!registeredPairs.has(e.id),'binôme divergent');
  registeredPairs.set(e.id,e);
 }
 function counterpart(id){
  const a=article(id);if(!eligible(a))return null;
  const x=pairs.availableCounterpart(id);if(!x)return null;
  const b=article(x.article.id),e=registeredPairs.get(x.relation.id);
  check(e&&e.status==='valide'&&e.visa&&b&&a.subjectId===b.subjectId,'binôme non autorisé');
  if(!eligible(b))return null;
  const back=pairs.availableCounterpart(b.id);
  check(back?.article.id===id&&back.relation.id===e.id&&back.direction!==x.direction,'réciprocité divergente');
  return freeze({article:b,relation:e,angleId:x.angleId,direction:x.direction,navigable:false});
 }
 function bySubject(id){
  const s=subject(id),o=owners.bySubject(id),g=groups.get(id);
  const contributions=unique(o.articles.filter(a=>a.format!=='regard-croise'&&eligible(a)));
  const rc=g?article(g.analysisId):null;
  const regardCroise=g?.analysisAvailable&&eligible(rc)&&o.articles.some(a=>a.id===rc.id)?rc:null;
  return freeze({subjectId:id,known:!!s,presentation:eligible(s)?s:null,presentationEligible:eligible(s),closure:o.closure,contributions,regardCroise,counts:{identified:o.counts.identified.article,contributions:contributions.length,analyses:regardCroise?1:0},navigable:false});
 }
 // Le Regard croisé ne fournit que les Histoires contributrices admises et
 // les Décryptages explicitement associés à ces Histoires selon 3C.
 function contributionsForAnalysis(id){
  const rc=article(id);
  if(!eligible(rc)||rc.format!=='regard-croise')return null;
  const g=groups.get(rc.subjectId),x=analyses.availableContributionsForAnalysis(id);
  if(!g||!x||g.analysisId!==id||x.subjectId!==g.subjectId)return null;
  const view=bySubject(g.subjectId);if(view.regardCroise?.id!==id)return null;
  const allowed=new Set(view.contributions.map(a=>a.id));
  const stories=unique(x.storyIds.map(article).filter(a=>eligible(a)&&allowed.has(a.id)&&local.includes(a.format)));
  const decryptagePairs=[];
  for(const s of stories){
   const b=counterpart(s.id);
   if(b&&allowed.has(b.article.id)&&x.decryptagePairs.some(p=>p.storyId===s.id&&p.decryptageId===b.article.id&&p.relationId===b.relation.id))
    decryptagePairs.push(freeze({story:s,decryptage:b.article,relation:b.relation}));
  }
  return freeze({subjectId:g.subjectId,analysis:rc,stories,decryptagePairs,navigable:false});
 }
 function forArticle(id){
  const a=article(id);
  const empty={articleId:id,known:!!a,eligible:eligible(a),subjectId:null,subject:null,counterpart:null,regardCroise:null,analysisContributions:null,navigable:false};
  if(!eligible(a))return freeze(empty);
  const v=bySubject(a.subjectId);
  check(v.known,'sujet propriétaire absent');
  if(a.format==='regard-croise')return freeze({...empty,subjectId:a.subjectId,subject:v.presentation,analysisContributions:contributionsForAnalysis(id)});
  let rc=null;
  const authorized=analyses.availableAnalysisForArticle(id);
  if(authorized&&authorized.subjectId===a.subjectId&&v.regardCroise?.id===authorized.analysisId){
   const reverse=contributionsForAnalysis(authorized.analysisId);
   if(reverse&&(reverse.stories.some(s=>s.id===id)||reverse.decryptagePairs.some(p=>p.decryptage.id===id)))rc=v.regardCroise;
  }
  return freeze({...empty,subjectId:a.subjectId,subject:v.presentation,counterpart:counterpart(id),regardCroise:rc});
 }
 return Object.freeze({bySubject,forArticle,counterpart,contributionsForAnalysis});
}
export function createHistoricalReadingSelection(config){
 const catalogue=createHistoricalEditorialCatalogue(config);
 const owners=createOwnerSelection({catalogue,registry:config.registry,angles:config.angles,matrix:createHistoricalMatrixRelationIndex(config)});
 const pairs=createHistoryDecryptageIndex({registry:config.angles,articles:config.articles,isAdmitted:config.policy.isAdmitted});
 const analyses=createSubjectAnalysisIndex({registry:config.registry,angles:config.angles,compatibility:config.compatibility,dossiers:config.dossiers,articles:config.articles,policy:config.policy});
 return createReadingSelection({catalogue,owners,pairs,analyses});
}
