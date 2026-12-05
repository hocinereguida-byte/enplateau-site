import {planHomeV81} from './home-uniqueness-v81.mjs';
import {homeEdition} from './home-edition-config.mjs';
const norm=t=>t.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export function unexposedThoughts(items,exposure){
 const keys=new Set(),texts=new Set();
 for(const p of exposure){keys.add(p.key);texts.add(norm(p.text));for(const n of p.nearKeys??[])keys.add(n);}
 return items.filter(p=>!keys.has(p.key)&&!texts.has(norm(p.text))&&!(p.nearKeys??[]).some(n=>keys.has(n)));
}
export function planHomeV9(articles,thoughts,subjects,exposure,edition=homeEdition){
 const subject=subjects.find(s=>s.id===edition.subjectId);
 const source=subject?.items.some(a=>a.id===edition.sourceId)?edition.sourceId:null;
 const pool=unexposedThoughts(thoughts,exposure);
 const plan=planHomeV81(articles,pool,{source,quoteKey:edition.preferredThoughtKey,allowAlternative:true});
 return {...plan,subject};
}
export function partitionHome(feed,firstWindow=homeEdition.firstWindow){
 // La vedette doit être la première carte dans le DOM et sur mobile.
 const hero=feed.find(x=>x.featured);
 const ordered=hero?[hero,...feed.filter(x=>x!==hero)]:[...feed];
 const headline=ordered.slice(0,firstWindow),rest=ordered.slice(firstWindow);
 return {headline,meditation:rest.filter(x=>x.quote),more:rest.filter(x=>!x.quote)};
}
