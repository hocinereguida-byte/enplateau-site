// V9.0 — 3G.3d. Résolution prospective, sans routage ni contrôle HTTP.
// Une URL historique ne prouve pas sa disponibilité dans un déploiement.
import {createHistoricalEditorialCatalogue} from './editorial-catalogue.mjs';
import {createHistoricalCollectionRegistry} from './collection-registry.mjs';
import {createHistoricalOwnerSelection} from './owner-selection.mjs';
import {createHistoricalReadingSelection} from './reading-selection.mjs';
import {createHistoricalThoughtCollectionSelection} from './thought-collection-selection.mjs';
import {createHistoricalTransversalSelection} from './transversal-selection.mjs';
const check=(ok,message)=>{if(!ok)throw new Error('Destinations V9.0 : '+message);};
const freeze=x=>{if(x&&typeof x==='object'){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};
const copy=x=>freeze(structuredClone(x));
const key=r=>JSON.stringify([r.kind,r.id]);
const ref=(kind,id)=>({kind,id});
const same=(a,b)=>a&&b&&key(a)===key(b);
const pathValid=p=>typeof p==='string'&&/^\/media\/(?:[A-Za-z0-9_-]+\/)+$/.test(p);
// Les ancres historiques peuvent inclure un point de version (p0189).
const anchorValid=a=>typeof a==='string'&&/^[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+)*$/.test(a);
const https=s=>{try{const u=new URL(s);return typeof s==='string'&&u.protocol==='https:'&&u.hostname&&!u.username&&!u.password;}catch{return false;}};
const eligible=r=>!!r&&(['cycle','perspective','angle'].includes(r.kind)
 ?r.eligibility.identity==='concordante'&&r.eligibility.admission==='non_applicable'&&(r.kind!=='angle'||r.eligibility.matrixStatus==='valide')
 :r.eligibility.eligible===true);
const routeKey=(path,anchor=null)=>path+(anchor===null?'':'#'+anchor);
const scopeFields=['environment','indexable','baseUrl','revision'];
const scopeEqual=(a,b)=>scopeFields.every(k=>a?.[k]===b?.[k]);
/** Les preuves de disponibilité sont injectées par une autorité externe,
 * pour un environnement, un hôte et une révision précis. Aucune attestation
 * n'est produite ici. Une preuve n'accorde ni admission ni visa relationnel.
 * Les anciennes pages de regroupement et les sujets prospectifs ne sont pas
 * activés par cette version ; aucun basculement ou redirection automatique.
 */
export function createDestinationResolver({catalogue,collections,legacyRows,legacyAnchor,scope,attestations=[],verifyAttestation,selections={}}){
 check(typeof catalogue?.all==='function'&&typeof catalogue?.get==='function'&&typeof catalogue?.fromPublicCycle==='function'&&typeof collections?.all==='function'&&typeof collections?.fromLegacyAnchor==='function'&&typeof legacyAnchor==='function'&&Array.isArray(legacyRows)&&Array.isArray(attestations),'autorités explicites requises');
 check(scope&&['preview','production'].includes(scope.environment)&&typeof scope.indexable==='boolean'&&typeof scope.revision==='string'&&scope.revision.length>0&&https(scope.baseUrl)&&new URL(scope.baseUrl).origin===scope.baseUrl,'périmètre de preuve invalide');
 const context=copy(Object.fromEntries(scopeFields.map(k=>[k,scope[k]])));
 const entries=new Map(),byRef=new Map(),occupied=new Map(),proofs=new Map(),identities=new Set();
 const get=r=>catalogue.get(r);
 function reserve(row){
  const k=routeKey(row.path,row.anchor),lower=k.toLowerCase();
  check(pathValid(row.path)&&(row.anchor===null||anchorValid(row.anchor)),'destination invalide');
  check(!occupied.has(lower),'collision de destination : '+k);
  occupied.set(lower,k);entries.set(k,row);return row;
 }
 for(const r of catalogue.all()){
  const id=ref(r.kind,r.id);
  check(!identities.has(key(id))&&same(get(id),id),'identité dupliquée ou divergente');identities.add(key(id));
  check(!(r.historicalPath&&r.prospectivePath),'destinations concurrentes');
  const path=r.historicalPath??r.prospectivePath??null;
  if(path!==null){
   const row=reserve({path,anchor:null,identity:id,origin:r.prospectivePath?'prospective':'historique',correspondence:null,container:null,ambiguous:false});
   byRef.set(key(id),row);
  }
 }
 const legacySeen=new Set();
 for(const input of legacyRows){
  const r=copy(input),actual=catalogue.historicalSubjectCorrespondence(r.path);
  check(r.action==='conserver'&&actual&&JSON.stringify(actual)===JSON.stringify(r)&&!legacySeen.has(r.path),'correspondance historique divergente');legacySeen.add(r.path);
  for(const id of r.subject_ids??[])check(get(ref('subject',id)),'sujet historique inconnu');
  const row=entries.get(r.path);
  if(row){check(row.identity?.kind==='cycle'&&row.origin==='historique'&&!row.correspondence,'collision historique');row.correspondence=r;}
  else reserve({path:r.path,anchor:null,identity:null,origin:'historique',correspondence:r,container:null,ambiguous:r.statut==='ambigue'});
 }
 // Les ancres sont résolues par 3D. Une ancienne ancre partagée reste
 // ambiguë ; le cmsId de chaque pensée conserve une entrée distincte.
 for(const c of collections.all()){
  const owner=get(ref('collection',c.collectionId));
  check(owner&&owner.historicalPath===c.legacyUrl,'recueil divergent');
  if(c.legacyUrl===null)continue;
  const container=ref('collection',c.collectionId),anchors=new Map();
  for(const p of c.thoughts){
   const row=get(ref('thought',p.cmsId));
   check(row&&row.collectionId===c.collectionId&&collections.fromLegacyAnchor(c.legacyUrl,p.cmsId)?.cmsId===p.cmsId,'ancre permanente divergente');
   for(const a of new Set([p.cmsId,legacyAnchor(p)])){if(!anchors.has(a))anchors.set(a,[]);anchors.get(a).push(p.cmsId);}
  }
  for(const [a,ids] of anchors){
   const p=collections.fromLegacyAnchor(c.legacyUrl,a);
   check(p?ids.includes(p.cmsId):ids.length>1,'résolution d’ancre divergente');
   reserve({path:c.legacyUrl,anchor:a,identity:p?ref('thought',p.cmsId):null,origin:'historique',correspondence:null,container,ambiguous:!p});
  }
 }
 for(const input of attestations){
  const p=copy(input),k=routeKey(p.path,p.anchor??null),row=entries.get(k);
  check(row&&row.origin==='historique'&&row.identity&&!row.ambiguous&&same(row.identity,p.identity),'preuve hors destination historique identifiable');
  check(!proofs.has(k)&&scopeEqual(p.scope,context)&&p.result==='available'&&https(p.reference)&&typeof p.observedAt==='string'&&!Number.isNaN(Date.parse(p.observedAt)),'preuve de disponibilité divergente ou dupliquée');
  check(typeof verifyAttestation==='function'&&verifyAttestation(p,context)===true,'preuve non confirmée par l’autorité');
  proofs.set(k,p);
 }
 // Une ancre attestée exige également la preuve de sa page contenant le recueil.
 for(const [k,p] of proofs){const r=entries.get(k);if(r.anchor!==null)check(proofs.has(r.path),'page contenant l’ancre non attestée');}
 function result(identity,row,relationEligible=null){
  const r=identity?get(identity):null,proof=row?proofs.get(routeKey(row.path,row.anchor))??null:null;
  const reasons=[];
  const availability=!row?'absente':row.ambiguous?'ambigue':row.origin==='prospective'?'prospective_inactive':proof?'effective_attestee':'historique_non_attestee';
  if(!r)reasons.push('identite_non_resolue');
  if(r&&!eligible(r))reasons.push('contenu_non_eligible');
  if(row?.container&&!eligible(get(row.container)))reasons.push('recueil_non_eligible');
  if(availability!=='effective_attestee')reasons.push(availability);
  if(relationEligible===false)reasons.push('relation_non_eligible');
  const navigable=reasons.length===0;
  return copy({identity:r?ref(r.kind,r.id):null,known:!!r,admission:r?.eligibility.admission??'non_evaluee',contentEligible:eligible(r),relationEligible,
   destination:row?{path:row.path,anchor:row.anchor,origin:row.origin,correspondence:row.correspondence,container:row.container}:null,
   availability,attestation:proof,active:availability==='effective_attestee',navigable,href:navigable?routeKey(row.path,row.anchor):null,reasons});
 }
 function resolve(r){const x=get(r);return result(x?ref(x.kind,x.id):null,x?byRef.get(key(x)):null);}
 function byPublicCycle(code){const c=catalogue.fromPublicCycle(code);return c?resolve(ref('cycle',c.id)):result(null,null);}
 function byPath(path,anchor=null){
  if(!pathValid(path)||(anchor!==null&&!anchorValid(anchor)))return result(null,null);
  const row=entries.get(routeKey(path,anchor));return result(row?.identity??null,row);
 }
 function resolveMany(refs){
  check(Array.isArray(refs),'liste de destinations requise');
  const seen=new Set(),out=[];
  for(const r of refs){const k=key(r);if(!seen.has(k)){seen.add(k);out.push(resolve(r));}}
  return freeze(out);
 }
 // Ne jamais accepter un statut relationnel fourni par l'appelant comme preuve.
 // Reconsulter le sélecteur de la famille demandée. Aucun chemin de substitution.
 function related({family,from,to}){
  const a=get(from),b=get(to);let targets=[];
  if(eligible(a)&&b){
   if(family==='owner'&&['cycle','subject','perspective','angle'].includes(a.kind)&&selections.owners){
    const s=selections.owners.select(from);targets=[...s.articles,...s.subjects,...s.thoughts,...s.collections];
   }else if(family==='reading'&&selections.reading){
    if(a.kind==='article'){
     const s=selections.reading.forArticle(a.id),c=s.analysisContributions;
     targets=[s.subject,s.counterpart?.article,s.regardCroise,...(c?.stories??[]),...(c?.decryptagePairs??[]).map(p=>p.decryptage)];
    }else if(a.kind==='subject'){const s=selections.reading.bySubject(a.id);targets=[...s.contributions,s.regardCroise];}
   }else if(family==='thought'&&selections.thoughts){
    const t=selections.thoughts;
    if(a.kind==='thought'){const s=t.byThought(a.id);targets=[s.collection?.content,...s.articleAssociations.map(l=>l.content),...s.matrix.owner.map(l=>l.content),...s.matrix.secondary.map(l=>l.content)];}
    if(a.kind==='collection'){const s=t.byCollection(a.id);targets=[...s.members,...s.articleAssociations,...s.matrix.owner,...s.matrix.secondary].map(l=>l.content);}
    if(a.kind==='article'){const s=t.byArticle(a.id);targets=[...s.thoughts,...s.collections].map(l=>l.content);}
    if(a.kind==='angle'){const s=t.byAngle(a.id);targets=[...s.owner,...s.secondary].map(l=>l.content);}
   }else if(family==='transversal'&&selections.transversal)targets=selections.transversal.select(from).links.map(l=>l.other);
  }
  return result(b?ref(b.kind,b.id):null,b?byRef.get(key(b)):null,targets.some(r=>same(r,to)));
 }
 return Object.freeze({resolve,byPath,byPublicCycle,resolveMany,related,scope:context});
}
export function createHistoricalDestinationResolver(config){
 const catalogue=createHistoricalEditorialCatalogue(config),collections=createHistoricalCollectionRegistry(config);
 const c=config.compatibility,legacyRows=[...c.anciennes_routes_contextes,...c.anciennes_routes_conversations,...c.anciennes_routes_secteurs,c.annuaire_historique,c.index_secteurs];
 const selections={owners:createHistoricalOwnerSelection(config),reading:createHistoricalReadingSelection(config),thoughts:createHistoricalThoughtCollectionSelection(config),transversal:createHistoricalTransversalSelection(config)};
 return createDestinationResolver({catalogue,collections,legacyRows,legacyAnchor:config.legacyAnchor,scope:{...config.environment,revision:config.revision},attestations:config.attestations,verifyAttestation:config.verifyAttestation,selections});
}
