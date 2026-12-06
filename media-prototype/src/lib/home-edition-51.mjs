import {selectHomeArticles} from './home-selection.mjs';
import {formatOf} from './editorial-formats.mjs';
import {unexposedThoughts} from './home-edition-v9.mjs';
import {homeEdition51} from './home-edition-51-config.mjs';
export function planHome51(articles,thoughts,subjects,exposure,edition=homeEdition51){
 const {eligible,ordered:ranked}=selectHomeArticles(articles);
 const byId=new Map(eligible.map(a=>[a.id,a])),used=new Set();
 const exact=spec=>{const a=byId.get(spec?.id);return a&&formatOf(a.data)===spec.format&&a.data.title===spec.title?a:null;};
 const feature=exact(edition.featured)??selectHomeArticles(eligible).featured;
 if(feature)used.add(feature.id);
 const subject=subjects.find(s=>s.id===edition.subjectId);
 const source=subject?.items.some(a=>a.id===edition.sourceId)&&byId.has(edition.sourceId)&&!used.has(edition.sourceId)?edition.sourceId:null;
 if(source)used.add(source);
 const proposed=edition.elsewhere?.approved===true&&edition.elsewhere.articles?.length===2?edition.elsewhere.articles.map(exact):[];
 const cross=proposed.length===2&&proposed.every(a=>a&&!used.has(a.id))&&proposed[0].id!==proposed[1].id&&proposed[0].data.cycle!==proposed[1].data.cycle?proposed:[];
 cross.forEach(a=>used.add(a.id));
 const preferred=exact(edition.decryptage);
 const decryptage=preferred&&!used.has(preferred.id)?preferred:ranked.find(a=>!used.has(a.id)&&formatOf(a.data)==='grand-entretien-approfondi');
 if(decryptage)used.add(decryptage.id);
 const pool=unexposedThoughts(thoughts.filter(p=>byId.has(p.articleId)),exposure);
 const headlineThought=pool.find(p=>p.key===edition.headlineThought&&!used.has(p.articleId))??pool.find(p=>!used.has(p.articleId));
 if(headlineThought)used.add(headlineThought.articleId);
 const themeQuote=source?(unexposedThoughts(pool,headlineThought?[headlineThought]:[]).find(p=>p.articleId===source&&p.key===edition.preferredThoughtKey)??unexposedThoughts(pool,headlineThought?[headlineThought]:[]).find(p=>p.articleId===source)):undefined;
 const collectionIds=[];
 for(const id of edition.collectionSources??[]){if(used.has(id)||!byId.has(id)||!thoughts.some(p=>p.articleId===id))continue;collectionIds.push(id);used.add(id);}
 const chosen=[feature,decryptage].filter(Boolean);
 const author=a=>String(a.data.signature_auteur??'').replace(/^Jean Toksic$/i,'Jean Toksik');
 const fits=a=>!used.has(a.id)&&chosen.filter(x=>x.data.cycle===a.data.cycle).length<2&&(!author(a)||chosen.filter(x=>author(x)===author(a)).length<2);
 const add=a=>{if(a){chosen.push(a);used.add(a.id);}};
 const ordered=selectHomeArticles(eligible.filter(a=>!used.has(a.id)));
 const candidates=[ordered.featured,...ordered.latest,...ranked].filter(Boolean);
 const interview=candidates.find(a=>formatOf(a.data)==='petit-entretien'&&fits(a));add(interview);
 const headlineFiction=[feature,decryptage,interview].filter(Boolean);
 for(const a of candidates)if(chosen.length<7&&fits(a))add(a);
 return {eligible,featured:feature,latest:chosen.filter(a=>a!==feature),headlineFiction,more:chosen.filter(a=>!headlineFiction.includes(a)),headlineThought,subject,themeId:source,themeArticle:source?byId.get(source):null,thematicQuote:themeQuote,collectionIds,cross};
}
