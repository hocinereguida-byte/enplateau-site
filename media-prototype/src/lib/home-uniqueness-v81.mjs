import { selectHomeArticles } from './home-selection.mjs';
import { rotatePunchlines } from './punchline-rotation.mjs';
import {homeEdition} from './home-edition-config.mjs';

// V8.1 : un contenu et une famille d'origine par accueil.
// Exception : le dossier thématique réunit volontairement trois formats d'une même source.
export const thematicSource=homeEdition.sourceId;
export const thematicQuoteKey=homeEdition.preferredThoughtKey;

export function reserveHomeSources(articles,punchlines,{source=thematicSource,quoteKey=thematicQuoteKey,allowAlternative=false}={}){
 const eligibleIds=new Set(articles.map(a=>a.id));
 const validQuotes=punchlines.filter(p=>eligibleIds.has(p.articleId));
 const sourceIds=[...new Set(validQuotes.map(p=>p.articleId))];
 const thematicQuote=validQuotes.find(p=>p.articleId===source&&p.key===quoteKey)??(allowAlternative?validQuotes.find(p=>p.articleId===source):undefined);
 const themeId=thematicQuote?source:null;
 const reserved=new Set(themeId?[themeId]:[]);
 const remaining=sourceIds.filter(id=>!reserved.has(id));
 // Garder jusqu'à trois places pour les Punchlines de la une ; 2 recueils avec le stock actuel.
 const collectionCount=Math.min(3,Math.max(remaining.length>=2?1:0,remaining.length-3));
 const collectionIds=remaining.slice(0,collectionCount);
 collectionIds.forEach(id=>reserved.add(id));
 const pool=validQuotes.filter(p=>!reserved.has(p.articleId));
 const quotes=rotatePunchlines(pool);
 const homePunchlines=[];
 for(const p of quotes){
  if(reserved.has(p.articleId))continue;
  homePunchlines.push(p);reserved.add(p.articleId);
  if(homePunchlines.length===3)break;
 }
 return {themeId,thematicQuote,collectionIds,homePunchlines,reserved};
}

export function planHomeV81(articles,punchlines,options){
 // Ne réserver que des origines réellement admissibles, sans modifier le registre de figeage.
 const {eligible}=selectHomeArticles(articles);
 const reservations=reserveHomeSources(eligible,punchlines,options);
 const {featured,latest}=selectHomeArticles(eligible.filter(a=>!reservations.reserved.has(a.id)));
 return {...reservations,featured,latest,eligible};
}
