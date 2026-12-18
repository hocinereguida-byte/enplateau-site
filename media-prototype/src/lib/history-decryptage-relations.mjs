// V9.0 — 3B. Aucune association réelle ou autorisation créée par ce module.
// Le registre des angles fait autorité pour la matrice ; un visa de relation
// documenté reste distinct des visas individuels et de l'admission.
import {validateAngleRegistry,exactComplementaryPair} from './angle-registry.mjs';
import {createRelationIndex,defineRelation} from './editorial-relations.mjs';
import {subjectId} from './subject-identity.mjs';
import {formatOf} from './editorial-formats.mjs';

const check=(ok,message)=>{if(!ok)throw new Error('Binômes V9.0 : '+message);};
const freeze=x=>{if(x&&typeof x==='object'){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};
const nonEmpty=x=>typeof x==='string'&&x.trim().length>0;
const https=x=>{try{const u=new URL(x);return typeof x==='string'&&u.protocol==='https:'&&u.hostname&&!u.username&&!u.password;}catch{return false;}};
const ref=id=>({kind:'article',id});
const type='histoire_decryptage';
const fields=['source_document_url','source_document_version','validation_document_url'];
const document=a=>Object.fromEntries(fields.map(k=>[k,a.data[k]]));
const validDocument=d=>d&&https(d.source_document_url)&&nonEmpty(d.source_document_version)&&https(d.validation_document_url);
const sameDocument=(x,y)=>validDocument(x)&&validDocument(y)&&fields.every(k=>x[k]===y[k]);
const key=d=>subjectId(d.cycle,d.conversation,d.contexte);

/**
 * articles = inventaire complet, y compris les manuscrits non admis.
 * decisions = preuves explicites de complémentarité, jamais construites par
 * rapprochement thématique. Chaque preuve pointe vers les deux versions
 * et leurs visas individuels. verifyRelationVisa est l'autorité externe 3A.
 * Une paire matricielle sans décision est signalée, jamais publiée.
 */
export function createHistoryDecryptageIndex({registry,articles,decisions=[],isAdmitted,verifyRelationVisa}){
 check(Array.isArray(articles)&&Array.isArray(decisions)&&typeof isAdmitted==='function','inventaires et politique d’admission explicite requis');
 const a=freeze(structuredClone(registry)),all=freeze(structuredClone(articles));
 const errors=validateAngleRegistry(a,all);
 check(errors.length===0,'registre matriciel invalide : '+errors.join('; '));
 const byId=new Map();
 for(const article of all){
  check(nonEmpty(article.id)&&!byId.has(article.id),'article dupliqué ou invalide');
  byId.set(article.id,article);
 }
 const pairs=new Map(),reports=[];
 for(const angle of a.angles){
  const slots=a.schema===2?angle.legacy_pair:angle.articles;
  const storyId=slots?.terrain,deepId=slots?.approfondissement;
  if(!storyId||!deepId){reports.push({angleId:angle.id,storyId:storyId??null,decryptageId:deepId??null,status:'incomplet'});continue;}
  const story=byId.get(storyId),deep=byId.get(deepId);
  const pairAngle=a.schema===2?{...angle,articles:slots,traitement_local:story?formatOf(story.data):null}:angle;
  check(exactComplementaryPair(pairAngle,story,deep),'paire matricielle divergente : '+angle.id);
  check(key(story.data)===key(angle)&&key(deep.data)===key(angle),'triplet propriétaire divergent');
  check(story.data.reference_angle===angle.id&&deep.data.reference_angle===angle.id,'référence d’angle exacte requise : '+angle.id);
  check(https(angle.reference_validation)&&validDocument(document(story))&&validDocument(document(deep)),'références documentaires ou visas individuels manquants');
  pairs.set(angle.id,{angle,story,deep});
 }
 const proofByRelation=new Map(),edges=[],usedAngles=new Set();
 for(const raw of decisions){
  check(raw&&pairs.has(raw.angleId)&&!usedAngles.has(raw.angleId),'décision sans paire exacte ou angle dupliqué');
  const pair=pairs.get(raw.angleId);
  const edge=defineRelation(raw.relation);
  check(edge.type===type&&edge.from.id===pair.story.id&&edge.to.id===pair.deep.id,'extrémités de décision divergentes');
  check(raw.angleVisaReference===pair.angle.reference_validation,'visa matriciel divergent');
  check(sameDocument(raw.documents?.story,document(pair.story))&&sameDocument(raw.documents?.decryptage,document(pair.deep)),'version, source ou visa individuel divergent');
  usedAngles.add(raw.angleId);
  const proof=freeze(structuredClone({angleId:raw.angleId,angleVisaReference:raw.angleVisaReference,documents:raw.documents}));
  proofByRelation.set(edge.id,{proof,pair});
  edges.push(edge);
 }
 const nodes=[...new Map([...pairs.values()].flatMap(({story,deep})=>[story,deep]).map(x=>[x.id,x])).values()].map(x=>({
  ...ref(x.id),format:formatOf(x.data),admission:isAdmitted(x.data)===true?'admise':'non_admise',matrixStatus:'valide',
 }));
 const index=createRelationIndex({nodes,relations:edges,verifyValidatedRelation:(edge,from,to)=>{
  const found=proofByRelation.get(edge.id);
  return Boolean(found&&typeof verifyRelationVisa==='function'&&verifyRelationVisa(edge,found.proof,found.pair.angle,found.pair.story,found.pair.deep)===true);
 }});
 for(const [angleId,pair] of pairs){
  const relation=index.get(type,ref(pair.story.id),ref(pair.deep.id));
  reports.push({angleId,storyId:pair.story.id,decryptageId:pair.deep.id,status:relation?.status??'non_documente'});
 }
 return Object.freeze({
  reports:()=>freeze([...reports].sort((x,y)=>x.angleId.localeCompare(y.angleId))),
  linksFor:id=>index.linksFor(ref(id)),
  all:()=>index.all(),
  // Les deux extrémités doivent être admises. Un visa n'est pas une admission.
  availableCounterpart:id=>{
   const link=index.linksFor(ref(id)).find(x=>x.relation.status==='valide'&&x.self.admission==='admise'&&x.other.admission==='admise');
   return link?freeze({relation:link.relation,article:byId.get(link.other.id),angleId:proofByRelation.get(link.relation.id).proof.angleId,direction:link.direction}):null;
  }
 });
}
