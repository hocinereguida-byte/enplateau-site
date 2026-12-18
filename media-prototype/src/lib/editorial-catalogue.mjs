import {allEditorialAdmissions} from './editorial-admissions.mjs';
import {admissionCounts,admissionMob} from './corpus-admission.mjs';
// V9.0 — 3G.2b : catalogue d'identités typées, sans sélection propriétaire,
// création de relations, résolution de destinations actives ou exposition publique.
import {createRelationIndex} from './editorial-relations.mjs';
import {ownerCycleFromPublicAlias,publicCycleFromOwner,subjectId} from './subject-identity.mjs';
import {createSubjectResolver} from './subject-resolution.mjs';
import {createSubjectRouteContract} from './subject-routes.mjs';
import {createHistoricalCollectionRegistry} from './collection-registry.mjs';
import {createContentEligibility} from './content-eligibility.mjs';
import {validateAngleRegistry,angleArticleIds} from './angle-registry.mjs';
import {formatOf} from './editorial-formats.mjs';

const check=(ok,message)=>{if(!ok)throw new Error('Catalogue V9.0 : '+message);};
const freeze=x=>{if(x&&typeof x==='object'){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};
const copy=x=>freeze(structuredClone(x));
const nonEmpty=x=>typeof x==='string'&&x.trim().length>0;
const ref=(kind,id)=>({kind,id});
const key=r=>JSON.stringify([r.kind,r.id]);
const kinds=['article','subject','thought','collection','cycle','perspective','angle'];
const unassessed=()=>({status:'non_evaluee',active:false,path:null});
const referenceState=matrixStatus=>({identity:'concordante',admission:'non_applicable',matrixStatus,eligible:false,route:unassessed()});

/** Le registre 3D peut être injecté pour des fixtures autonomes.
 * En historique, utiliser la façade stricte ci-dessous.
 * Les chemins sont des correspondances déclarées, jamais des routes attestées.
 */
export function createEditorialCatalogue({registry,angles,compatibility,articles,collections,corpusUsage,policy,environment,cycles,perspectives,signatures,articleUrl,thoughtUrl,displayedAuthor,canonicalAuthor,publicCycleLabel}){
 check(Array.isArray(articles)&&Array.isArray(cycles)&&Array.isArray(signatures)&&perspectives&&typeof collections?.all==='function','inventaires contrôlés requis');
 check([articleUrl,thoughtUrl,displayedAuthor,canonicalAuthor,publicCycleLabel].every(f=>typeof f==='function'),'fonctions historiques explicites requises');
 check(new Set(signatures).size===signatures.length&&signatures.length===6&&signatures.every(nonEmpty),'référentiel de signatures invalide');
 const resolver=createSubjectResolver(registry,angles),routes=createSubjectRouteContract(registry,angles,compatibility);
 const errors=validateAngleRegistry(angles,articles);check(errors.length===0,'matrice divergente : '+errors.join('; '));
 const knownArticleIds=registry.sujets.flatMap(s=>[...s.contributions.map(c=>c.article_id),...(s.cloture.analysis_id?[s.cloture.analysis_id]:[])]);
 check(articles.length===knownArticleIds.length&&new Set(articles.map(a=>a.id)).size===articles.length&&articles.every(a=>knownArticleIds.includes(a.id)),'inventaire articles divergent');
 const eligibility=createContentEligibility({registry,angles,compatibility,articles,collections,corpusUsage,policy,environment});
 const map=new Map(),nodes=[],paths=new Map(),alias=new Map(),signatureSet=new Set(signatures);
 const add=(r,metadata,state)=>{
  check(kinds.includes(r.kind)&&!map.has(key(r)),'identité dupliquée : '+key(r));
  const row=copy({...r,identityKey:key(r),...metadata,eligibility:state});
  map.set(key(r),row);
  nodes.push({...r,format:r.kind==='article'?row.format:null,admission:state.admission,matrixStatus:state.matrixStatus});
  return row;
 };
 const reserve=(path,r)=>{
  if(path===null)return;
  check(typeof path==='string'&&/^\/media\/(?:[A-Za-z0-9_-]+\/)+$/.test(path),'correspondance URL invalide : '+path);
  const k=path.toLowerCase();check(!paths.has(k),'collision de correspondance URL : '+path);
  paths.set(k,r);
 };
 check(cycles.length===20&&new Set(cycles.map(c=>c.code)).size===20,'référentiel des vingt secteurs divergent');
 for(const c of cycles){
  const id=ownerCycleFromPublicAlias(c.code),r=ref('cycle',id);
  check(publicCycleFromOwner(id)===c.code&&nonEmpty(c.label)&&nonEmpty(publicCycleLabel(c.code)),'code public ou libellé divergent');
  const path='/media/cycles/'+c.code+'/';
  check(routes.legacyRoute(path)?.action==='conserver','secteur hors correspondance 2D : '+id);
  add(r,{publicCode:c.code,label:c.label,publicLabel:publicCycleLabel(c.code),historicalPath:path},referenceState('non_applicable'));
  reserve(path,r);alias.set(c.code,id);
 }
 const perspectiveIds=Object.keys(perspectives);
 check(perspectiveIds.length===8,'référentiel des huit perspectives divergent');
 for(const id of perspectiveIds){
  const p=perspectives[id];check(nonEmpty(p.label)&&nonEmpty(p.description),'perspective invalide');
  const r=ref('perspective',id),path='/media/lectures/'+id+'/';
  add(r,{label:p.label,description:p.description,historicalPath:path},referenceState('non_applicable'));reserve(path,r);
 }
 const get=r=>index.node(r)?map.get(key(r)):null;
 // Contrôle de références sans matérialiser aucune arête.
 const requireRef=r=>check(map.has(key(r)),'référence inconnue : '+key(r));
 for(const s of registry.sujets){
  check(resolver.resolveId(s.id)?.id===s.id,'sujet divergent');
  requireRef(ref('cycle',s.cycle));
  const path=routes.canonicalPath(s.id),r=ref('subject',s.id);
  check(path&&routes.resolveCanonicalPath(path)?.id===s.id,'correspondance prospective divergente');
  add(r,{cycle:s.cycle,conversation:s.conversation,contexte:s.contexte,conversationId:s.conversation_id,prospectivePath:path,presentationStatus:s.statut_presentation_v90},eligibility.subject(s.id));reserve(path,r);
 }
 for(const a of angles.angles){
  check(a.statut==='valide'&&nonEmpty(a.reference_validation),'angle non validé');
  const sid=subjectId(a.cycle,a.conversation,a.contexte);
  requireRef(ref('subject',sid));requireRef(ref('perspective',a.perspective_principale));
  add(ref('angle',a.id),{subjectId:sid,perspectiveId:a.perspective_principale,question:a.question_editoriale,validationReference:a.reference_validation},referenceState('valide'));
 }
 for(const a of articles){
  const x=resolver.inspectArticle(a),format=formatOf(a.data);
  check(x.membership==='concordant'&&x.documentMatches&&x.formatMatches&&['valide','a_valider','hors_matrice'].includes(x.matrixStatus),'article divergent : '+a.id);
  requireRef(ref('subject',x.subjectId));requireRef(ref('cycle',a.data.cycle));
  const perspectiveId=format==='regard-croise'?null:a.data.perspective_principale;
  if(perspectiveId!==null)requireRef(ref('perspective',perspectiveId));
  const signature=typeof a.data.signature_auteur==='string'?a.data.signature_auteur:null,display=displayedAuthor(a.data);
  const canonical=display===null?null:canonicalAuthor(display);
  check(format==='regard-croise'||signatureSet.has(canonical),'signature de fiction inconnue : '+a.id);
  const path=articleUrl(a.id);check(path==='/media/articles/'+a.id+'/','URL article historique divergente');
  add(ref('article',a.id),{title:a.data.title,format,signature,canonicalSignature:canonical,subjectId:x.subjectId,cycle:a.data.cycle,perspectiveId,documentVersion:a.data.source_document_version,historicalPath:path},eligibility.article(a.id));reserve(path,ref('article',a.id));
 }
 // Les 77 anciennes routes 2D sont conservées comme regroupements ou
 // correspondances historiques ; elles ne deviennent pas des identités.
 for(const row of [...compatibility.anciennes_routes_contextes,...compatibility.anciennes_routes_conversations,compatibility.annuaire_historique,compatibility.index_secteurs]){
  check(routes.legacyRoute(row.path)?.action==='conserver','route historique divergente');
  reserve(row.path,null);
  for(const id of row.subject_ids??[])requireRef(ref('subject',id));
 }
 for(const c of collections.all()){
  const r=ref('collection',c.collectionId);
  check(collections.get(c.collectionId)===c&&Array.isArray(c.thoughtIds)&&Array.isArray(c.sourceArticleIds),'recueil non concordant');
  for(const id of c.sourceArticleIds)requireRef(ref('article',id));
  if(c.legacyArticleId!==null)check(collections.fromLegacyArticle(c.legacyArticleId)===c&&collections.fromLegacyUrl(c.legacyUrl)===c,'correspondance de recueil divergente');
  add(r,{legacyArticleId:c.legacyArticleId,historicalPath:c.legacyUrl,thoughtIds:c.thoughtIds,sourceArticleIds:c.sourceArticleIds,contributors:c.contributors},eligibility.collection(c.collectionId));reserve(c.legacyUrl,r);
  for(const p of c.thoughts){
   check(collections.thought(p.cmsId)===p&&collections.forThought(p.cmsId)===c&&p.collectionId===c.collectionId&&signatureSet.has(p.author),'pensée ou signature non concordante');
   if(p.articleId!==null)requireRef(ref('article',p.articleId));
   if(p.angleStatus==='valide')requireRef(ref('angle',p.angleId));else check(p.angleId===null,'angle de pensée non validé');
   const path=thoughtUrl(p);check(path==='/media/punchlines/'+p.cmsId+'/'&&collections.forThoughtUrl(path)===p,'permalien de pensée divergent');
   const r=ref('thought',p.cmsId);
   add(r,{signature:p.author,collectionId:p.collectionId,sourceArticleId:p.articleId,reference:p.reference??null,version:p.version??null,historicalPath:path},eligibility.thought(p.cmsId));reserve(path,r);
  }
  for(const id of c.thoughtIds)requireRef(ref('thought',id));
 }
 const index=createRelationIndex({nodes,relations:[]});
 const all=kind=>{check(kind===undefined||kinds.includes(kind),'type inconnu');return freeze([...map.values()].filter(r=>kind===undefined||r.kind===kind));};
 const fromCollection=c=>c?get(ref('collection',c.collectionId)):null;
 const fromThought=p=>p?get(ref('thought',p.cmsId)):null;
 return Object.freeze({get,all,fromPublicCycle:code=>alias.has(code)?get(ref('cycle',alias.get(code))):null,
  fromHistoricalCollectionArticle:id=>fromCollection(collections.fromLegacyArticle(id)),
  fromHistoricalCollectionUrl:url=>fromCollection(collections.fromLegacyUrl(url)),
  fromHistoricalThoughtUrl:url=>fromThought(collections.forThoughtUrl(url)),
  fromHistoricalAnchor:(url,anchor)=>fromThought(collections.fromLegacyAnchor(url,anchor)),
  historicalSubjectCorrespondence:path=>{const row=routes.legacyRoute(path);return row?copy(row):null;},
  relationCount:()=>index.all().length
 });
}
export function createHistoricalEditorialCatalogue(config){
 const collections=createHistoricalCollectionRegistry(config);
 const x=createEditorialCatalogue({...config,collections,corpusUsage:config.corpus.usage});
 const counts=admissionCounts(config.corpus);
 const standalone=allEditorialAdmissions.filter(a=>a.collectionPolicy==='none'&&config.articles.some(x=>x.id===a.path.slice(0,-3)));
 for(const a of standalone){check(config.angles.angles.some(x=>x.id===a.angleId&&angleArticleIds(x).includes(a.path.slice(0,-3))),'Angle de l’article seul absent');check(!collections.fromLegacyArticle(a.path.slice(0,-3)),'Recueil non autorisé');}
 const expected={article:counts.articles+standalone.length,subject:25,thought:counts.thoughts,collection:counts.collections,cycle:20,perspective:8,angle:counts.angles+new Set(standalone.filter(a=>!allEditorialAdmissions.some(b=>b.collectionPolicy!=='none'&&b.angleId===a.angleId)).map(a=>a.angleId)).size};
 for(const [kind,count] of Object.entries(expected))check(x.all(kind).length===count,'couverture historique divergente : '+kind);
 return x;
}
