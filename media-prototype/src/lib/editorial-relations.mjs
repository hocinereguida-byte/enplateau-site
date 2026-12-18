// V9.0 — 3A : contrat de données autonome. Aucune relation réelle créée ici.
import {parseSubjectId,conversationId} from './subject-identity.mjs';

const freeze=x=>{
 if(x&&typeof x==='object'){for(const v of Object.values(x))freeze(v);Object.freeze(x);}
 return x;
};
const check=(ok,message)=>{if(!ok)throw new Error('Relations V9.0 : '+message);};
const nonEmpty=x=>typeof x==='string'&&x.trim().length>0;
const segment=x=>typeof x==='string'&&/^[A-Za-z0-9]+(?:[-_][A-Za-z0-9]+)*$/.test(x);
const formats=['sur-le-terrain','petit-entretien','grand-entretien-approfondi','benchmark','perspective','regard-croise'];
const local=formats.slice(0,2);
const fiction=formats.filter(f=>f!=='regard-croise');
const admissionStates=['admise','non_admise','non_evaluee','non_applicable'];
const matrixStates=['valide','a_valider','a_regulariser','hors_matrice','non_etabli','divergent','non_applicable'];
export const relationStatuses=freeze(['candidate','valide','reserve']);
const spec=(family,from,to,forward,inverse,options={})=>({family,from,to,forward,inverse,...options});
export const relationTypes=freeze({
 fiction_sujet:spec('proprietaire','article','subject','appartient_au_sujet','contient_la_fiction',{fromFormats:fiction,exclusiveFrom:true}),
 analyse_sujet:spec('proprietaire','article','subject','analyse_le_sujet_cloture','analyse_autorisee',{fromFormats:['regard-croise'],exclusiveFrom:true,exclusiveTo:true}),
 fiction_angle:spec('proprietaire','article','angle','angle_proprietaire','traitement_de_l_angle',{fromFormats:fiction,exclusiveFrom:true}),
 pensee_recueil:spec('proprietaire','thought','collection','appartient_au_recueil','contient_la_pensee',{exclusiveFrom:true}),
 pensee_angle:spec('proprietaire','thought','angle','angle_proprietaire','pensee_de_l_angle',{exclusiveFrom:true}),
 recueil_angle:spec('proprietaire','collection','angle','angle_proprietaire','recueil_de_l_angle',{exclusiveFrom:true}),
 histoire_decryptage:spec('complementaire','article','article','est_approfondie_par','approfondit_l_histoire',{fromFormats:local,toFormats:['grand-entretien-approfondi'],exclusiveFrom:true,exclusiveTo:true}),
 pensee_article:spec('complementaire','thought','article','eclaire_l_article','est_eclaire_par_la_pensee'),
 recueil_article:spec('complementaire','collection','article','est_associe_a_l_article','est_associe_au_recueil'),
 article_perspective_secondaire:spec('transversale','article','perspective','perspective_associee','article_associe',{fromFormats:fiction}),
 article_cycle_associe:spec('transversale','article','cycle','cycle_associe','article_associe'),
 article_angle_secondaire:spec('transversale','article','angle','angle_secondaire','article_associe',{fromFormats:fiction}),
 pensee_angle_secondaire:spec('transversale','thought','angle','angle_secondaire','pensee_associee'),
 recueil_angle_secondaire:spec('transversale','collection','angle','angle_secondaire','recueil_associe'),
 pensee_perspective_secondaire:spec('transversale','thought','perspective','perspective_associee','pensee_associee'),
 pensee_cycle_associe:spec('transversale','thought','cycle','cycle_associe','pensee_associee'),
 article_article_transversal:spec('transversale','article','article','rapprochement','rapprochement',{symmetric:true}),
 sujet_sujet_transversal:spec('transversale','subject','subject','rapprochement','rapprochement',{symmetric:true}),
});
const kinds=['article','subject','angle','thought','collection','cycle','perspective'];
function endpoint(value){
 check(value&&kinds.includes(value.kind)&&typeof value.id==='string','extrémité invalide');
 const {kind,id}=value;
 if(kind==='subject')parseSubjectId(id);
 else if(kind==='article')check(id.split('/').length===2&&id.split('/').every(segment)&&id.split('/')[0]!=='numerique','identifiant article propriétaire invalide');
 else if(kind==='thought')check(/^p[0-9]{4,}$/.test(id),'identifiant permanent de pensée invalide');
 else{
  check(segment(id),'identifiant '+kind+' invalide');
  if(kind==='cycle')conversationId(id,'controle');
 }
 return {kind,id};
}
const nodeKey=e=>JSON.stringify([e.kind,e.id]);
function canonical(type,source,target){
 const rule=Object.hasOwn(relationTypes,type)?relationTypes[type]:null;
 check(rule,'type de relation inconnu');
 let from=endpoint(source),to=endpoint(target);
 check(from.kind===rule.from&&to.kind===rule.to,'types d’extrémités incompatibles');
 check(nodeKey(from)!==nodeKey(to),'auto-relation interdite');
 if(rule.symmetric&&nodeKey(from)>nodeKey(to))[from,to]=[to,from];
 return {rule,from,to};
}
export function relationId(type,from,to){
 const c=canonical(type,from,to);
 // Sérialisation structurée, sans ambiguïté de séparateur ; statut et titre
 // n'entrent jamais dans l'identité. Une seule arête pour les deux sens.
 return 'rel:v1:'+JSON.stringify([type,c.from.kind,c.from.id,c.to.kind,c.to.id]);
}
function evidence(value,label){
 check(value&&typeof value==='object'&&nonEmpty(value.reference)&&nonEmpty(value.version)&&nonEmpty(value.repere),label+' : référence, version et repère requis');
 let u;try{u=new URL(value.reference);}catch{}
 check(u?.protocol==='https:'&&u.hostname&&!u.username&&!u.password,label+' : référence HTTPS requise');
 return {reference:value.reference,version:value.version,repere:value.repere};
}
function dateValid(value){
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
 const d=new Date(value+'T00:00:00Z');
 return !Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===value;
}
function provenance(value){
 const base=evidence(value,'Provenance');
 check(['registre_historique','decision_editoriale','qualification_candidate'].includes(value.nature),'nature de provenance inconnue');
 check(nonEmpty(value.motif)&&nonEmpty(value.par)&&dateValid(value.date),'motif, responsable et date de qualification requis');
 return {...base,nature:value.nature,motif:value.motif,par:value.par,date:value.date};
}
function visa(value){
 if(value===null)return null;
 const base=evidence(value,'Visa');
 check(nonEmpty(value.par)&&dateValid(value.date),'responsable et date du visa requis');
 return {...base,par:value.par,date:value.date};
}
export function defineRelation(record){
 check(record&&typeof record==='object','relation invalide');
 const {rule,from,to}=canonical(record.type,record.from,record.to);
 const id=relationId(record.type,from,to);
 check(record.id===undefined||record.id===id,'identifiant de relation divergent');
 check(record.family===undefined||record.family===rule.family,'famille de relation divergente');
 check(relationStatuses.includes(record.status),'statut de relation inconnu (absence non matérialisée)');
 const p=provenance(record.provenance),v=visa(record.visa??null);
 check(record.status!=='valide'||v!==null,'relation validée sans visa');
 return freeze({id,type:record.type,family:rule.family,from,to,status:record.status,provenance:p,visa:v});
}
function defineNode(record){
 const e=endpoint(record);
 const format=record.format??null;
 check(e.kind==='article'?formats.includes(format):format===null,'format de nœud incompatible');
 check(admissionStates.includes(record.admission)&&matrixStates.includes(record.matrixStatus),'états indépendants de nœud requis');
 return freeze({...e,format,admission:record.admission,matrixStatus:record.matrixStatus});
}
/**
 * Les nœuds et le vérificateur de visa doivent venir des autorités existantes.
 * 3A ne construit aucun registre réel et ne décide pas de la validité d'un visa.
 * Toute relation déclarée valide exige une preuve contrôlée par l'appelant ;
 * une relation candidate/réservée n'est jamais promue. Aucun état de publication,
 * de matrice ou de clôture n'est déduit de la présence d'une arête.
 */
export function createRelationIndex({nodes,relations,verifyValidatedRelation}){
 check(Array.isArray(nodes)&&Array.isArray(relations),'inventaires requis');
 const byNode=new Map(),byId=new Map(),adjacency=new Map(),ownership=new Set();
 for(const input of nodes){
  const n=defineNode(input),key=nodeKey(n);
  check(!byNode.has(key),'nœud dupliqué : '+key);
  byNode.set(key,n);adjacency.set(key,[]);
 }
 const exclusive=(type,side,key)=>{
  const k=JSON.stringify([type,side,key]);
  check(!ownership.has(k),'cardinalité exclusive dépassée : '+type);ownership.add(k);
 };
 for(const input of relations){
  const edge=defineRelation(input),rule=relationTypes[edge.type];
  const fk=nodeKey(edge.from),tk=nodeKey(edge.to),from=byNode.get(fk),to=byNode.get(tk);
  check(from&&to,'relation orpheline : '+edge.id);
  check(!byId.has(edge.id),'relation dupliquée : '+edge.id);
  check(!rule.fromFormats||rule.fromFormats.includes(from.format),'format source incompatible : '+edge.type);
  check(!rule.toFormats||rule.toFormats.includes(to.format),'format cible incompatible : '+edge.type);
  if(edge.status==='valide'){
   check(typeof verifyValidatedRelation==='function'&&verifyValidatedRelation(edge,from,to)===true,'visa non confirmé par l’autorité : '+edge.id);
   if(rule.exclusiveFrom)exclusive(edge.type,'from',fk);
   if(rule.exclusiveTo)exclusive(edge.type,'to',tk);
  }
  byId.set(edge.id,edge);
  adjacency.get(fk).push(freeze({relation:edge,direction:rule.symmetric?'symetrique':'directe',role:rule.forward,other:to,self:from}));
  adjacency.get(tk).push(freeze({relation:edge,direction:rule.symmetric?'symetrique':'inverse',role:rule.inverse,other:from,self:to}));
 }
 return Object.freeze({
  // Absence = null, et non une fausse relation ou un nouveau statut matriciel.
  get:(type,from,to)=>byId.get(relationId(type,from,to))??null,
  node:ref=>byNode.get(nodeKey(endpoint(ref)))??null,
  linksFor:ref=>freeze([...(adjacency.get(nodeKey(endpoint(ref)))??[])]),
  all:()=>freeze([...byId.values()]),
 });
}
