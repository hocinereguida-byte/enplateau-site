import {formatOf,investigationFormats} from './editorial-formats.mjs';
const local=new Set(['sur-le-terrain','petit-entretien']);
const keys=['cycle','conversation','contexte','unite_programmation','perspective_principale'];
export function validateAngleRegistry(registry,articles){
 const errors=[],ids=new Set(),used=new Set(),codes=new Set();
 const byId=new Map(articles.map(a=>[a.id,a]));
 const assert=(ok,msg)=>{if(!ok)errors.push(msg)};
 assert([1,2].includes(registry.schema)&&Array.isArray(registry.angles)&&Array.isArray(registry.rattachements_a_valider),'Schéma des angles invalide');
 if(errors.length)return errors;
 for(const angle of registry.angles){
  assert(typeof angle.id==='string'&&angle.id.trim()&&!ids.has(angle.id),'Angle absent ou dupliqué : '+angle.id);ids.add(angle.id);
  assert(angle.statut==='valide'&&typeof angle.question_editoriale==='string'&&angle.question_editoriale.trim(),'Question ou visa angle absent : '+angle.id);
  assert(keys.every(k=>typeof angle[k]==='string'&&angle[k].trim()),'Classification incomplète : '+angle.id);
  if(registry.schema===2){
   assert(Array.isArray(angle.treatments)&&angle.treatments.length>0,'Traitements absents : '+angle.id);
   assert(typeof angle.reference_validation==='string'&&angle.reference_validation.trim(),'Référence de validation absente : '+angle.id);
   for(const t of angle.treatments??[]){
    const id=t.article_id,a=byId.get(id);
    assert(a&&!used.has(id),'Article inexistant ou associé deux fois : '+id);used.add(id);
    assert(typeof t.validation_ref==='string'&&t.validation_ref.trim(),'Visa relationnel absent : '+id);
    assert(investigationFormats.includes(t.format),'Format de traitement invalide : '+id);
    if(a){assert(keys.every(k=>a.data[k]===angle[k]),'Classification incompatible avec angle : '+id);assert(formatOf(a.data)===t.format,'Format incompatible : '+id);}
   }
   if(angle.legacy_pair){const p=angle.legacy_pair;const story=byId.get(p.terrain),deep=byId.get(p.approfondissement);assert((angle.treatments??[]).some(t=>t.article_id===p.terrain)&&(angle.treatments??[]).some(t=>t.article_id===p.approfondissement)&&exactComplementaryPair({...angle,articles:p,traitement_local:story?formatOf(story.data):null},story,deep),'Binôme historique invalide : '+angle.id);}
   continue;
  }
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
// Concordance de la paire explicite, sans inférence par proximité.
// La façade historique reçoit des articles déjà admis ; le visa relationnel
// détaillé V9.0 relève de history-decryptage-relations.mjs.
export function exactComplementaryPair(angle,story,deep){
 return Boolean(angle?.statut==='valide'&&typeof angle.id==='string'&&angle.id.trim()&&
  typeof angle.question_editoriale==='string'&&angle.question_editoriale.trim()&&
  typeof angle.reference_validation==='string'&&angle.reference_validation.trim()&&
  angle.articles&&Object.keys(angle.articles).length===2&&
  story?.id&&deep?.id&&story.id!==deep.id&&angle.articles.terrain===story.id&&
  angle.articles.approfondissement===deep.id&&local.has(angle.traitement_local)&&
  story.data&&deep.data&&formatOf(story.data)===angle.traitement_local&&
  formatOf(deep.data)==='grand-entretien-approfondi'&&
  keys.every(k=>typeof angle[k]==='string'&&angle[k].trim()&&story.data[k]===angle[k]&&deep.data[k]===angle[k]));
}
export function complementaryArticle(registry,article,visibleArticles){
 if(!article?.id||!Array.isArray(registry?.angles)||!Array.isArray(registry?.rattachements_a_valider)||!Array.isArray(visibleArticles))return null;
 const containing=id=>registry.angles.filter(a=>angleArticleIds(a).includes(id));
 const matches=containing(article.id);
 if(matches.length!==1)return null;
 const angle=matches[0];
 const pair=registry.schema===2?angle.legacy_pair:angle.articles;
 const storyId=pair?.terrain,deepId=pair?.approfondissement;
 if(!storyId||!deepId||storyId===deepId)return null;
 if(registry.angles.filter(a=>a.id===angle.id).length!==1||
    containing(storyId).length!==1||containing(deepId).length!==1||
    registry.rattachements_a_valider.some(p=>p.article_id===storyId||p.article_id===deepId))return null;
 const stories=visibleArticles.filter(a=>a.id===storyId),deeps=visibleArticles.filter(a=>a.id===deepId);
 if(stories.length!==1||deeps.length!==1)return null;
 const story=article.id===storyId?article:stories[0],deep=article.id===deepId?article:deeps[0];
 const pairAngle=registry.schema===2?{...angle,articles:pair,traitement_local:formatOf(story.data)}:angle;
 if(!exactComplementaryPair(pairAngle,story,deep)||!exactComplementaryPair(pairAngle,stories[0],deeps[0]))return null;
 return {angle,article:article.id===storyId?deeps[0]:stories[0]};
}

export function angleArticleIds(angle){return Array.isArray(angle?.treatments)?angle.treatments.map(t=>t.article_id):Object.values(angle?.articles??{}).filter(Boolean);}
export function relatedAngleArticles(registry,article,visibleArticles){
 if(!article?.id||!Array.isArray(registry?.angles)||!Array.isArray(visibleArticles))return null;
 const matches=registry.angles.filter(a=>angleArticleIds(a).includes(article.id));
 if(matches.length!==1)return null;
 const angle=matches[0];if(angle.statut!=='valide')return null;
 const ids=angleArticleIds(angle);if(new Set(ids).size!==ids.length)return null;
 const entries=visibleArticles.filter(a=>a.id!==article.id&&ids.includes(a.id)&&keys.every(k=>a.data[k]===angle[k])&&investigationFormats.includes(formatOf(a.data))&&registry.angles.filter(x=>angleArticleIds(x).includes(a.id)).length===1&&!registry.rattachements_a_valider?.some(p=>p.article_id===a.id));
 return entries.length?{angle,articles:entries}:null;
}
