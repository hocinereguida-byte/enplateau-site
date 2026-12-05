import {admissionCounts,admissionMob} from './corpus-admission.mjs';
// V9.0 — 3E.2b : provenance article et associations qualifiées, séparées.
import {createRelationIndex,defineRelation,relationId} from './editorial-relations.mjs';
import {createHistoricalCollectionRegistry} from './collection-registry.mjs';
import {createHistoricalMembershipIndex} from './thought-membership.mjs';
import {formatOf} from './editorial-formats.mjs';

const check=(ok,message)=>{if(!ok)throw new Error('Sources et associations V9.0 : '+message);};
const freeze=x=>{if(x&&typeof x==='object'){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};
const ref=(kind,id)=>({kind,id});
const typeFor={thought:'pensee_article',collection:'recueil_article'};
const sourceKey=(kind,id,articleId)=>relationId(typeFor[kind],ref(kind,id),ref('article',articleId));
const documentFields=['source_document_url','source_document_version','validation_document_url'];
const document=a=>Object.fromEntries(documentFields.map(k=>[k,a.data[k]]));
const nonEmpty=x=>typeof x==='string'&&x.trim().length>0;
const https=x=>{try{const u=new URL(x);return typeof x==='string'&&u.protocol==='https:'&&u.hostname&&!u.username&&!u.password;}catch{return false;}};
const validDocument=d=>d&&https(d.source_document_url)&&nonEmpty(d.source_document_version)&&https(d.validation_document_url);
const sameDocument=(a,b)=>validDocument(a)&&validDocument(b)&&documentFields.every(k=>a[k]===b[k]);

/**
 * registry = registre 3D validé ; articles = inventaire documentaire explicite.
 * Les références sources ne sont jamais des arêtes 3A ni des visas.
 * decisions = associations explicites (candidates, validées ou réservées).
 * Une association validée exige une décision éditoriale propre, la version
 * exacte de l'article et la confirmation de son visa par une autorité externe.
 * Aucune propagation par appartenance, source commune, angle ou proximité.
 */
export function createSourceArticleIndex({registry,articles,decisions=[],verifyRelationVisa}){
 check(registry&&typeof registry.all==='function'&&Array.isArray(articles)&&Array.isArray(decisions),'inventaires requis');
 const byArticle=new Map(),owners=new Map(),sources=new Map(),byOwner=new Map(),byTarget=new Map(),nodes=[];
 for(const a of freeze(structuredClone(articles))){
  check(a&&a.data&&!byArticle.has(a.id)&&validDocument(document(a)),'article documentaire invalide ou dupliqué');
  byArticle.set(a.id,a);
  // Aucun calcul de matrice ni d'admission dans 3E.2b.
  nodes.push({...ref('article',a.id),format:formatOf(a.data),admission:'non_evaluee',matrixStatus:'non_etabli'});
 }
 const ownerKey=(kind,id)=>JSON.stringify([kind,id]);
 const addOwner=(kind,id,value,matrixStatus)=>{
  const k=ownerKey(kind,id);check(!owners.has(k),'identité propriétaire dupliquée');
  owners.set(k,value);nodes.push({...ref(kind,id),admission:'non_evaluee',matrixStatus});
 };
 const addSource=(kind,id,articleId,collection)=>{
  const k=sourceKey(kind,id,articleId),o=ownerKey(kind,id);
  check(byArticle.has(articleId)&&!sources.has(k),'source orpheline ou dupliquée');
  const source=freeze({kind,id,articleId,collectionId:collection.collectionId,collectionSource:collection.source,nature:'provenance_source'});
  sources.set(k,source);
  if(!byOwner.has(o))byOwner.set(o,[]);byOwner.get(o).push(source);
  if(!byTarget.has(articleId))byTarget.set(articleId,[]);byTarget.get(articleId).push(source);
 };
 for(const c of registry.all()){
  addOwner('collection',c.collectionId,c,'non_applicable');
  for(const id of c.sourceArticleIds)addSource('collection',c.collectionId,id,c);
  for(const p of c.thoughts){
   check(registry.forThought(p.cmsId)===c&&p.collectionId===c.collectionId,'appartenance 3D divergente');
   addOwner('thought',p.cmsId,p,p.angleStatus);
   if(p.articleId!==null)addSource('thought',p.cmsId,p.articleId,c);
  }
 }
 const proofs=new Map(),edges=[];
 for(const raw of decisions){
  const edge=defineRelation(raw.relation),owner=owners.get(ownerKey(edge.from.kind,edge.from.id)),article=byArticle.get(edge.to.id);
  check(typeFor[edge.from.kind]===edge.type&&owner&&article&&!proofs.has(edge.id),'association hors périmètre, orpheline ou dupliquée');
  check(sameDocument(raw.articleDocument,document(article)),'version, source ou visa individuel divergent');
  check(edge.status!=='valide'||edge.provenance.nature==='decision_editoriale','décision éditoriale propre requise');
  proofs.set(edge.id,{owner,article,document:freeze(structuredClone(raw.articleDocument))});
  edges.push(edge);
 }
 const index=createRelationIndex({nodes,relations:edges,verifyValidatedRelation:(edge)=>{
  const p=proofs.get(edge.id);
  return !!p&&typeof verifyRelationVisa==='function'&&verifyRelationVisa(edge,p.document,p.owner,p.article)===true;
 }});
 return Object.freeze({
  allSources:()=>freeze([...sources.values()]),
  source:(kind,id,articleId)=>sources.get(sourceKey(kind,id,articleId))??null,
  sourcesFor:(kind,id)=>freeze([...(byOwner.get(ownerKey(kind,id))??[])]),
  sourcesOfArticle:id=>freeze([...(byTarget.get(id)??[])]),
  association:(kind,id,articleId)=>index.get(typeFor[kind],ref(kind,id),ref('article',articleId)),
  associationsFor:node=>index.linksFor(node),
  allAssociations:()=>index.all(),
  node:node=>index.node(node)
 });
}

/** La projection historique exige également les 674 appartenances 3E.2a.
 * Aucun registre de décisions d'association n'est créé ou rempli ici.
 */
export function createHistoricalSourceArticleIndex(config,{decisions=[],verifyRelationVisa}={}){
 const registry=createHistoricalCollectionRegistry(config),membership=createHistoricalMembershipIndex(config);
 for(const c of registry.all())for(const p of c.thoughts){
  check(membership.get('pensee_recueil',ref('thought',p.cmsId),ref('collection',c.collectionId))?.status==='valide','appartenance 3E.2a non confirmée');
 }
 const index=createSourceArticleIndex({registry,articles:config.articles,decisions,verifyRelationVisa});
 check(index.allSources().filter(x=>x.kind==='thought').length===admissionCounts(config.corpus).thoughts&&index.allSources().filter(x=>x.kind==='collection').length===admissionCounts(config.corpus).collections,'couverture de provenance historique divergente');
 return index;
}
