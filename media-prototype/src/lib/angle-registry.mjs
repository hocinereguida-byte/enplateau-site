import {formatOf} from './editorial-formats.mjs';
const local=new Set(['sur-le-terrain','petit-entretien']);
const keys=['cycle','conversation','contexte','unite_programmation','perspective_principale'];
export function validateAngleRegistry(registry,articles){
 const errors=[],ids=new Set(),used=new Set(),codes=new Set();
 const byId=new Map(articles.map(a=>[a.id,a]));
 const assert=(ok,msg)=>{if(!ok)errors.push(msg)};
 assert(registry.schema===1&&Array.isArray(registry.angles)&&Array.isArray(registry.rattachements_a_valider),'Schéma des angles invalide');
 if(errors.length)return errors;
 for(const angle of registry.angles){
  assert(typeof angle.id==='string'&&angle.id.trim()&&!ids.has(angle.id),'Angle absent ou dupliqué : '+angle.id);ids.add(angle.id);
  assert(angle.statut==='valide'&&typeof angle.question_editoriale==='string'&&angle.question_editoriale.trim(),'Question ou visa angle absent : '+angle.id);
  assert(keys.every(k=>typeof angle[k]==='string'&&angle[k].trim()),'Classification incomplète : '+angle.id);
  assert(local.has(angle.traitement_local)||(angle.traitement_local===null&&!angle.articles?.terrain),'Traitement local invalide : '+angle.id);
  assert(typeof angle.reference_validation==='string'&&angle.reference_validation.trim(),'Référence de validation absente : '+angle.id);
  assert(angle.articles&&Object.keys(angle.articles).every(k=>['terrain','approfondissement'].includes(k)),'Deux emplacements exclusivement : '+angle.id);
  for(const [role,id] of Object.entries(angle.articles??{})){
   if(id==null)continue;
   const a=byId.get(id);
   assert(a&&!used.has(id),'Article inexistant ou associé deux fois : '+id);used.add(id);
   if(!a)continue;
   assert(keys.every(k=>a.data[k]===angle[k]),'Classification incompatible avec angle : '+id);
   assert(formatOf(a.data)===(role==='terrain'?angle.traitement_local:'grand-entretien-approfondi'),'Format incompatible avec emplacement : '+id);
  }
 }
 for(const p of registry.rattachements_a_valider){
  const a=byId.get(p.article_id);
  assert(a&&!used.has(p.article_id)&&p.statut==='a_valider','Rattachement historique invalide : '+p.article_id);used.add(p.article_id);
  if(!a)continue;
  assert(local.has(formatOf(a.data))&&p.traitement_local===formatOf(a.data),'Genre historique incompatible : '+p.article_id);
  assert(keys.every(k=>p[k]===a.data[k])&&p.code_editorial===a.data.code_editorial,'Métadonnées historiques divergentes : '+p.article_id);
  assert(p.reference_angle_historique===(a.data.reference_angle??null)&&p.question_historique===(a.data.angle??null),'Référence historique divergente : '+p.article_id);
 }
 for(const a of articles){
  assert(!codes.has(a.data.code_editorial),'Code éditorial dupliqué : '+a.data.code_editorial);codes.add(a.data.code_editorial);
  if(formatOf(a.data)!=='regard-croise')assert(used.has(a.id),'Fiction sans rattachement ni réserve : '+a.id);
  else assert(!used.has(a.id),'Analyse transversale dans un binôme : '+a.id);
 }
 return errors;
}
export function complementaryArticle(registry,article,visibleArticles){
 const angle=registry.angles.find(a=>a.statut==='valide'&&Object.values(a.articles??{}).includes(article.id));
 if(!angle)return null;
 const id=angle.articles.terrain===article.id?angle.articles.approfondissement:angle.articles.terrain;
 const other=visibleArticles.find(a=>a.id===id);
 return other&&other.id!==article.id?{angle,article:other}:null;
}
