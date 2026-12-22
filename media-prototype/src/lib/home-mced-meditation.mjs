import {config} from './home-mced-config.mjs';
import {rotationPlan,exposure} from './home-mced-rotation.mjs';
const canonical=s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
// Inputs must be independently admitted. Thought and collection identities are separate from articles.
export function planMeditation({date,thoughts=[],collections=[],previous,history=[],collectionLimit=config.collectionLimit,includeMeditationThought=false,reservedSources=[]}){
 if(!Number.isInteger(collectionLimit)||collectionLimit<0)throw Error('Invalid collection limit');
 const items=[...thoughts.map(t=>({...t,kind:'thought'})),...collections.map(t=>({...t,kind:'collection'}))];
 const map=new Map();for(const t of items){if(typeof t.id!=='string'||!t.id.trim())throw Error('Invalid identity');const key=`${t.kind}:${t.id}`;if(map.has(key))throw Error('Duplicate identity');map.set(key,{...t,key});}
 const rotation=rotationPlan(date,previous,[...map.keys()]);
 const counts=exposure(history,date,'key',config.historyDays.key);const sources=new Set(reservedSources);const used=new Set(),texts=new Set(),near=new Set();
 const sections={};const warnings=[];
 for(const [section,kind,limit] of [['headlineThought','thought',1],...(includeMeditationThought?[['meditationThought','thought',1]]:[]),['meditation','collection',collectionLimit]]){
  const old=rotation[section];const chosen=[];
  const accept=t=>{if(!t||t.kind!==kind||used.has(t.key))return false;const source=t.sourceId??(kind==='collection'?t.id:null);if(source&&sources.has(source))return false;const text=kind==='thought'?canonical(t.text??''):'';const keys=[...new Set([...(t.nearKeys??[]),t.nearKey].filter(Boolean))];if(kind==='thought'&&(!text||texts.has(text)||keys.some(k=>near.has(k))))return false;used.add(t.key);if(source)sources.add(source);if(text)texts.add(text);if(kind==='thought')keys.forEach(k=>near.add(k));chosen.push(t.key);return true;};
  if(old.keep)for(const key of old.articleIds){if(chosen.length<limit)accept(map.get(key));}
  const ranked=[...map.values()].filter(t=>t.kind===kind).sort((a,b)=>(counts.get(a.key)??0)-(counts.get(b.key)??0)||a.key.localeCompare(b.key));
  for(const t of ranked){if(chosen.length>=limit)break;accept(t);}
  const retained=old.keep&&JSON.stringify(chosen)===JSON.stringify(old.articleIds);
  sections[section]={articleIds:chosen,since:retained?old.since:date};if(chosen.length<limit)warnings.push(`Stock insuffisant: ${section}`);
 }
 return {sections,items:[...used].map(k=>map.get(k)),warnings};
}
