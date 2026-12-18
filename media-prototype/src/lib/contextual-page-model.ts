// V9 paquet 4 : projection du patrimoine contrôlé pour les pages historiques.
// Pas de nouvelle admission, de relation implicite ni de route prospective.
import {getCollection} from 'astro:content';
import registry from '../../../content/rubriques/sujets-contextualises-v90.json';
import angles from '../../../content/programmation/angles.json';
import compatibility from '../../../content/rubriques/compatibilite-routes-sujets-v90.json';
import mapping from '../../../content/punchlines/compatibilite-recueils-v90.json';
import corpus from '../../../content/punchlines/corpus-actif-674.json';
import exported from '../../../content/punchlines/preprod.json';
import dossiers from '../../../content/rubriques/dossiers-publics-v88.json';
import {isPublic,validClassification,cycleCatalogue,publicPerspectives,urlOf,publicCycleLabel,publicContextLabel,canonicalCycleCode,conversations} from './editorial';
import {displayedAuthor,canonicalAuthor} from './authors';
import {siteSettings} from './site-settings';
import {collectionTitles} from './punchline-collections';
import {permanentIds,punchlineId,punchlineUrl,collectionUrl,legacyAnchor} from './punchline-identities';
import {createHistoricalReadingSelection} from './reading-selection.mjs';
import {createHistoricalThoughtCollectionSelection} from './thought-collection-selection.mjs';
import {selectContextualSubjects} from './subject-catalogue';
import {publicSituation} from './public-dossiers';
import {getPunchlineLibrary} from './punchline-library';
import {allocateContextualThoughts} from './contextual-thought-exposure.mjs';

async function build(){
 const all=await getCollection('articles');
 const known=new Set(registry.sujets.flatMap(s=>[...s.contributions.map(c=>c.article_id),...(s.cloture.analysis_id?[s.cloture.analysis_id]:[])]));
 const articles=all.filter(a=>known.has(a.id)),byId=new Map(articles.map(a=>[a.id,a]));
 const now=new Date(),policy={isAdmitted:(d:any)=>isPublic(d,now),hasValidClassification:validClassification};
 const config={registry,angles,compatibility,mapping,corpus,exported,articles,dossiers,collectionTitles,permanentIds,legacyCollectionUrl:collectionUrl,permanentId:punchlineId,legacyThoughtUrl:punchlineUrl,legacyAnchor,
 policy,environment:siteSettings,cycles:cycleCatalogue,perspectives:publicPerspectives,signatures:['Jean Toksik','Oscar Sansfroid','Lola Genzed','Thierry Chmonfils','Emma Santhune','Winnie Bouba'],articleUrl:urlOf,thoughtUrl:punchlineUrl,displayedAuthor,canonicalAuthor,publicCycleLabel};
 const model=selectContextualSubjects(articles,now),reading=createHistoricalReadingSelection(config),thoughts=createHistoricalThoughtCollectionSelection(config);
 const permitted=thoughts.library(),allowedThoughts=new Set(permitted.thoughts.map(p=>p.id)),allowedCollections=new Set(permitted.collections.map(c=>c.id));
 const oldLibrary=await getPunchlineLibrary();
 const library={...oldLibrary,entries:oldLibrary.entries.filter(p=>allowedThoughts.has(punchlineId(p))),collections:oldLibrary.collections.filter(c=>c.entries.length&&allowedCollections.has(c.entries[0].collectionId)).map(c=>({...c,collectionId:c.entries[0].collectionId}))};
 const subjects=model.subjectsWithAdmittedContent.flatMap(s=>{
  const v=reading.bySubject(s.id);
  const ids=[...v.contributions.map(a=>a.id),...(v.regardCroise?[v.regardCroise.id]:[])];
  const items=ids.map(id=>byId.get(id)!).filter(Boolean);
  if(!items.length) return [];
  const legacy=compatibility.anciennes_routes_conversations.find(r=>r.subject_ids.includes(s.id));
  const historicalContext=compatibility.anciennes_routes_contextes.find(r=>r.subject_ids.includes(s.id)&&r.subject_ids.length===1);
  if(!legacy) throw Error('Regroupement historique absent : '+s.id);
  const sourceIds=new Set(ids);
  // Les recueils historiques sont proposés au titre de leur provenance,
  // jamais comme des associations complémentaires ou matricielles validées.
  const rec=library.collections.filter(c=>sourceIds.has(c.id));
  const quotes=library.entries.filter(p=>sourceIds.has(p.articleId));
  return [{...s,publicCycle:canonicalCycleCode(s.cycle),title:conversations[s.cycle]?.[s.conversation],contextLabel:publicContextLabel(s.cycle,s.contexte),
   description:historicalContext?publicSituation(s.cycle,s.contexte)?.presentation_publique??'':'',url:legacy.path+'#ctx-'+s.contexte,
   contextUrl:historicalContext?.path??null,items,rec,quotes,analysis:v.regardCroise?byId.get(v.regardCroise.id):null}];
 });
 const selected=new Set(subjects.flatMap(s=>s.items.map(a=>a.id)));
 return {subjects,articles:articles.filter(a=>selected.has(a.id)),library,exposure:allocateContextualThoughts(subjects,punchlineId),mcedPolicy:{...policy,registeredIds:known}};
}
let cached:ReturnType<typeof build>|undefined;
export function getContextualPageModel(){return cached??=build();}
