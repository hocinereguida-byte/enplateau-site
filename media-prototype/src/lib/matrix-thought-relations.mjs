import {admissionCounts,admissionMob,admissionSan} from './corpus-admission.mjs';
// V9.0 — 3E.2c : rattachements matriciels explicites, sans requalification.
import {createRelationIndex,defineRelation} from './editorial-relations.mjs';
import {createHistoricalCollectionRegistry} from './collection-registry.mjs';
import {createHistoricalMembershipIndex} from './thought-membership.mjs';
import {createHistoricalSourceArticleIndex} from './source-article-relations.mjs';
import {validateAngleRegistry,angleArticleIds} from './angle-registry.mjs';

const check=(ok,message)=>{if(!ok)throw new Error('Relations matricielles V9.0 : '+message);};
const freeze=x=>{if(x&&typeof x==='object'){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};
const ref=(kind,id)=>({kind,id});
const key=(kind,id)=>JSON.stringify([kind,id]);
const https=x=>{try{const u=new URL(x);return typeof x==='string'&&u.protocol==='https:'&&u.hostname&&!u.username&&!u.password;}catch{return false;}};
const nonEmpty=x=>typeof x==='string'&&x.trim().length>0;
const explicitTypes=new Set(['pensee_angle_secondaire','recueil_angle','recueil_angle_secondaire']);

/**
 * Les pensées propriétaires sont exclusivement celles déjà déclarées valides
 * par le registre 3D. Une pensée à régulariser reste sans angle propriétaire.
 * Un recueil n'hérite jamais d'un angle de ses pensées ou de ses sources.
 * Les décisions externes peuvent ajouter des relations de recueil ou des
 * angles secondaires ; elles n'altèrent aucun état matriciel ni d'admission.
 */
export function createMatrixRelationIndex({registry,angles,historicalProof,decisions=[],verifyHistorical,verifyRelationVisa}){
 check(registry&&typeof registry.all==='function'&&Array.isArray(angles)&&Array.isArray(decisions),'inventaires requis');
 const byAngle=new Map(),owners=new Map(),nodes=[],edges=[],proofs=new Map(),pairKeys=new Set();
 for(const a of freeze(structuredClone(angles))){
  check(a.statut==='valide'&&nonEmpty(a.question_editoriale)&&https(a.reference_validation)&&!byAngle.has(a.id),'angle non validé, invalide ou dupliqué');
  byAngle.set(a.id,a);nodes.push({...ref('angle',a.id),admission:'non_applicable',matrixStatus:'valide'});
 }
 const addOwner=(kind,id,owner,matrixStatus)=>{
  const k=key(kind,id);check(!owners.has(k),'propriétaire dupliqué');
  owners.set(k,owner);nodes.push({...ref(kind,id),admission:'non_evaluee',matrixStatus});
 };
 const addEdge=(edge,proof)=>{
  const k=JSON.stringify([edge.from.kind,edge.from.id,edge.to.id]);
  check(!pairKeys.has(k)&&!proofs.has(edge.id),'relation ou angle redondant');
  pairKeys.add(k);proofs.set(edge.id,proof);edges.push(edge);
 };
 for(const c of registry.all()){
  addOwner('collection',c.collectionId,c,'non_applicable');
  for(const p of c.thoughts){
   check(registry.forThought(p.cmsId)===c&&p.collectionId===c.collectionId,'appartenance 3D divergente');
   addOwner('thought',p.cmsId,p,p.angleStatus);
   if(p.angleStatus!=='valide'){
    check(p.angleId===null,'angle propriétaire non validé matérialisé : '+p.cmsId);continue;
   }
   const a=byAngle.get(p.angleId);
   check(a&&p.angleQuestion===a.question_editoriale&&typeof historicalProof==='function','angle historique divergent : '+p.cmsId);
   const proof=historicalProof(p,a);
   const edge=defineRelation({type:'pensee_angle',from:ref('thought',p.cmsId),to:ref('angle',a.id),status:'valide',provenance:proof.provenance,visa:proof.visa});
   check(edge.provenance.nature==='registre_historique','preuve historique requise');
   addEdge(edge,{historical:true,owner:p,angle:a});
  }
 }
 for(const raw of decisions){
  const edge=defineRelation(raw.relation),owner=owners.get(key(edge.from.kind,edge.from.id)),angle=byAngle.get(edge.to.id);
  check(explicitTypes.has(edge.type)&&owner&&angle,'association hors périmètre ou orpheline');
  check(raw.angleQuestion===angle.question_editoriale&&raw.angleVisaReference===angle.reference_validation,'preuve matricielle divergente');
  check(edge.status!=='valide'||edge.provenance.nature==='decision_editoriale','décision éditoriale propre requise');
  addEdge(edge,{historical:false,owner,angle});
 }
 const index=createRelationIndex({nodes,relations:edges,verifyValidatedRelation:edge=>{
  const p=proofs.get(edge.id);
  if(!p)return false;
  return p.historical?typeof verifyHistorical==='function'&&verifyHistorical(edge,p.owner,p.angle)===true:typeof verifyRelationVisa==='function'&&verifyRelationVisa(edge,p.owner,p.angle)===true;
 }});
 return index;
}

const corpusRef='https://github.com/hocinereguida-byte/enplateau-site/blob/35c19b70b717acdc02cdc91db6630ee78a66dcdf/content/punchlines/corpus-actif-674.json';
const date='2026-12-04';
/** Reprise technique des statuts explicites du corpus, non nouveau visa. */
export function createHistoricalMatrixRelationIndex(config,{decisions=[],verifyRelationVisa}={}){
 const registry=createHistoricalCollectionRegistry(config),membership=createHistoricalMembershipIndex(config),sources=createHistoricalSourceArticleIndex(config);
 const errors=validateAngleRegistry(config.angles,config.articles);
 check(errors.length===0,'registre matriciel invalide : '+errors.join('; '));
 const actual=new Map(config.corpus.items.map(p=>[p.cmsId,p]));
 const counts=new Map();
 for(const c of registry.all())for(const p of c.thoughts){
  check(membership.get('pensee_recueil',ref('thought',p.cmsId),ref('collection',c.collectionId))?.status==='valide','appartenance 3E.2a non confirmée');
  check(sources.source('thought',p.cmsId,p.articleId)?.collectionId===c.collectionId,'provenance 3E.2b non confirmée');
  if(p.angleStatus==='valide')counts.set(p.angleId,(counts.get(p.angleId)??0)+1);
  else check(p.angleStatus==='a_regulariser'&&p.angleId===null,'statut historique divergent');
 }
 const totals=admissionCounts(config.corpus);
 check(counts.size===2+totals.additional/18&&counts.get('TOU-C3-U1-TEC-01')===29&&counts.get('CUL-C5-U2-FIN-01')===16&&(counts.get(admissionMob.code)??0)===Math.min(totals.additional,18)&&(counts.get(admissionSan.code)??0)===Math.max(0,totals.additional-18)&&actual.size===totals.thoughts,'répartition historique divergente');
 const evidence=(p,a)=>{
  const repere=p.cmsId+' / '+p.collectionId+' / '+p.angleId+' / angleStatus=valide';
  if([admissionMob,admissionSan].some(a=>a.collectionId===p.collectionId)){const admission=[admissionMob,admissionSan].find(a=>a.collectionId===p.collectionId);const base={reference:admission.source,version:'Recueil définitif figé — '+admission.date.split('-').reverse().join('-'),repere};return {provenance:{...base,nature:'registre_historique',motif:'Rattachement explicite au code '+admission.code+', vérifié dans le recueil figé.',par:'Direction éditoriale',date:admission.date},visa:{...base,repere:repere+' ; visa : '+a.reference_validation,par:'Direction éditoriale — figeage consigné',date:admission.date}};}
  const base={reference:corpusRef,version:config.corpus.sourceVersion,repere};
  return {provenance:{...base,nature:'registre_historique',motif:'Projection du rattachement explicitement validé dans le corpus actif, concordant avec angles.json.',par:'Registre technique historique',date},visa:{...base,repere:repere+' ; référence matricielle : '+a.reference_validation,par:'Registre technique historique — statut conservé',date}};
 };
 return createMatrixRelationIndex({registry,angles:config.angles.angles,decisions,verifyRelationVisa,historicalProof:evidence,verifyHistorical:(edge,p,a)=>{
  const original=actual.get(p.cmsId),proof=evidence(p,a);
  // L'article source n'est qu'un contrôle de concordance, jamais une origine d'angle.
  return original?.angleStatus==='valide'&&original.angleId===a.id&&original.angleQuestion===a.question_editoriale&&original.collectionId===p.collectionId&&angleArticleIds(a).includes(p.articleId)&&edge.to.id===original.angleId&&JSON.stringify(edge.provenance)===JSON.stringify(proof.provenance)&&JSON.stringify(edge.visa)===JSON.stringify(proof.visa);
 }});
}
