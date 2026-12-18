// V9.0 — 3G.2c : sélection propriétaire prospective et sans création de relations.
// Une provenance ou une association complémentaire/transversale n'est jamais
// un critère d'appartenance. Les angles explicites sont consultables séparément.
import {createHistoricalEditorialCatalogue} from './editorial-catalogue.mjs';
import {createHistoricalMatrixRelationIndex} from './matrix-thought-relations.mjs';
import {subjectId} from './subject-identity.mjs';
import {angleArticleIds} from './angle-registry.mjs';
import {defineRelation} from './editorial-relations.mjs';
const check=(ok,message)=>{if(!ok)throw new Error('Sélection propriétaire V9.0 : '+message);};
const freeze=x=>{if(x&&typeof x==='object'){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};
const ref=(kind,id)=>({kind,id});
const key=r=>JSON.stringify([r.kind,r.id]);
const scopes=['cycle','subject','perspective','angle'];
const kinds=['article','subject','thought','collection'];
const count=rows=>Object.fromEntries(kinds.map(kind=>[kind,rows.filter(r=>r.kind===kind).length]));
const ordered=rows=>[...rows].sort((a,b)=>a.identityKey<b.identityKey?-1:a.identityKey>b.identityKey?1:0);
const emptyCounts=()=>count([]);
/** Le catalogue est l'autorité d'identité/éligibilité, 2B/2C la source des
 * propriétaires et clôtures, angles.json et 3E.2c les autorités matricielles.
 * Les arêtes déjà contrôlées sont lues, non recréées ou promues.
 */
export function createOwnerSelection({catalogue,registry,angles,matrix}){
 check(typeof catalogue?.get==='function'&&typeof catalogue?.all==='function'&&typeof matrix?.all==='function'&&Array.isArray(registry?.sujets)&&Array.isArray(angles?.angles),'autorités requises');
 const buckets=new Map(),closure=new Map(),owners=new Map();
 const get=r=>catalogue.get(r);
 const known=r=>{const x=get(r);check(x,'référence inconnue : '+key(r));return x;};
 for(const kind of scopes)for(const r of catalogue.all(kind))buckets.set(key(r),new Map());
 const add=(scope,row)=>{
  const b=buckets.get(key(scope));check(b,'périmètre inconnu : '+key(scope));
  check(!b.has(row.identityKey),'rattachement propriétaire dupliqué : '+row.identityKey);b.set(row.identityKey,row);
 };
 const articlesSeen=new Set(),subjectsSeen=new Set();
 for(const s of registry.sujets){
  const sr=known(ref('subject',s.id)),cycle=ref('cycle',s.cycle);
  check(!subjectsSeen.has(s.id)&&s.id===subjectId(s.cycle,s.conversation,s.contexte)&&sr.cycle===s.cycle,'sujet divergent ou dupliqué');
  subjectsSeen.add(s.id);add(cycle,sr);
  const closed=s.cloture?.statut==='cloture_historique_confirmee';
  check(closed?typeof s.cloture.analysis_id==='string':s.cloture?.statut==='aucune_cloture_enregistree'&&s.cloture.analysis_id===null,'clôture divergente');
  closure.set(s.id,freeze({status:s.cloture.statut,analysisId:s.cloture.analysis_id}));
  const members=[...s.contributions.map(c=>({id:c.article_id,analysis:false})),...(closed?[{id:s.cloture.analysis_id,analysis:true}]:[])];
  for(const m of members){
   const a=known(ref('article',m.id));
   check(!articlesSeen.has(m.id)&&a.subjectId===s.id&&a.cycle===s.cycle&&(a.format==='regard-croise')===m.analysis,'article propriétaire divergent ou dupliqué : '+m.id);
   articlesSeen.add(m.id);add(cycle,a);add(ref('subject',s.id),a);
   if(m.analysis)check(a.perspectiveId===null&&a.eligibility.matrixStatus==='hors_matrice','analyse matricielle interdite');
   else{check(a.perspectiveId!==null,'perspective principale absente');add(ref('perspective',a.perspectiveId),a);}
  }
 }
 check(articlesSeen.size===catalogue.all('article').length&&subjectsSeen.size===catalogue.all('subject').length,'inventaire propriétaire incomplet');
 const angleSeen=new Set(),angleArticles=new Set();
 for(const a of angles.angles){
  const r=known(ref('angle',a.id)),sid=subjectId(a.cycle,a.conversation,a.contexte);
  check(!angleSeen.has(a.id)&&a.statut==='valide'&&r.subjectId===sid&&r.perspectiveId===a.perspective_principale&&r.validationReference===a.reference_validation&&r.eligibility.matrixStatus==='valide','angle divergent ou dupliqué');
  angleSeen.add(a.id);
  for(const id of angleArticleIds(a)){
   const art=known(ref('article',id));
   check(!angleArticles.has(id)&&art.subjectId===sid&&art.perspectiveId===r.perspectiveId&&art.eligibility.matrixStatus==='valide','article matriciel divergent');
   angleArticles.add(id);add(ref('angle',a.id),art);
  }
 }
 check(angleSeen.size===catalogue.all('angle').length&&catalogue.all('article').every(a=>angleArticles.has(a.id)===(a.eligibility.matrixStatus==='valide')),'inventaire matriciel incomplet');
 // Seules les arêtes propriétaires validées 3E.2c sont utilisables.
 // Une relation secondaire même valide, une candidate ou une réserve ne
 // devient pas un rattachement propriétaire. Aucun héritage du recueil.
 for(const raw of matrix.all()){
  const e=defineRelation(raw);
  if(!['pensee_angle','recueil_angle'].includes(e.type)||e.status!=='valide')continue;
  const row=known(e.from),a=known(e.to);
  check(a.kind==='angle'&&angleSeen.has(a.id)&&!owners.has(key(row)),'angle propriétaire concurrent ou inconnu');
  if(row.kind==='thought')check(row.eligibility.matrixStatus==='valide','pensée non régularisée');
  owners.set(key(row),a.id);add(e.to,row);
 }
 for(const p of catalogue.all('thought'))check(owners.has(key(p))===(p.eligibility.matrixStatus==='valide'),'angle explicite de pensée manquant ou divergent');
 const result=(scope,anchor)=>{
  const rows=ordered(buckets.get(key(scope))?.values()??[]),selected=rows.filter(r=>r.eligibility.eligible===true);
  // Les entrées non éligibles ne sont pas retournées comme contenus ; les
  // compteurs d'inventaire les distinguent explicitement de la sélection.
  return freeze({scope,known:anchor!==null,counts:{identified:count(rows),eligible:count(selected),identifiedTotal:rows.length,eligibleTotal:selected.length},
   articles:selected.filter(r=>r.kind==='article'),subjects:selected.filter(r=>r.kind==='subject'),thoughts:selected.filter(r=>r.kind==='thought'),collections:selected.filter(r=>r.kind==='collection'),
   closure:scope.kind==='subject'&&anchor?closure.get(scope.id):null,navigable:false});
 };
 const select=scope=>{
  check(scope&&scopes.includes(scope.kind),'type de sélection inconnu');
  const r=ref(scope.kind,scope.id);
  return result(r,get(r));
 };
 // Consultation explicite des angles d'un périmètre, pas une promotion de
 // leurs contenus en propriétaires directs du secteur/sujet/perspective.
 function viaValidatedAngles(scope){
  check(scope&&['cycle','subject','perspective'].includes(scope.kind),'périmètre des angles invalide');
  if(!get(scope))return freeze([]);
  return freeze(ordered(catalogue.all('angle').filter(a=>{
   if(scope.kind==='subject')return a.subjectId===scope.id;
   if(scope.kind==='perspective')return a.perspectiveId===scope.id;
   return known(ref('subject',a.subjectId)).cycle===scope.id;
  })).map(a=>select(ref('angle',a.id))));
 }
 return Object.freeze({select,byCycle:id=>select(ref('cycle',id)),byPublicCycle:code=>{
  const c=catalogue.fromPublicCycle(code);return c?select(ref('cycle',c.id)):result(ref('cycle',code),null);
 },bySubject:id=>select(ref('subject',id)),byPerspective:id=>select(ref('perspective',id)),byAngle:id=>select(ref('angle',id)),viaValidatedAngles});
}
export function createHistoricalOwnerSelection(config){
 const catalogue=createHistoricalEditorialCatalogue(config),matrix=createHistoricalMatrixRelationIndex(config);
 return createOwnerSelection({catalogue,registry:config.registry,angles:config.angles,matrix});
}
