// Présentation 4.1 seulement : allocation déterministe, sans relation éditoriale.
export function allocateContextualThoughts(subjects, identity){
 const pools=new Map(),out=new Map(),usedIds=new Set(),usedTexts=new Set(),usedKeys=new Set(),counts=new Map();
 const normalize=t=>t.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 for(const s of [...subjects].sort((a,b)=>a.id.localeCompare(b.id))){
  for(const scope of ['directory:'+s.id,'conversation:'+s.cycle+'|'+s.conversation,'sector:'+s.publicCycle])pools.set(scope,[...(pools.get(scope)??[]),...s.quotes]);
 }
 // Les périmètres les plus fins sont servis en premier ; jamais de recyclage.
 const order=k=>k.startsWith('directory:')?0:k.startsWith('conversation:')?1:2;
 for(const k of [...pools.keys()].sort((a,b)=>order(a)-order(b)||a.localeCompare(b))){
  const options=pools.get(k).filter(p=>!usedIds.has(identity(p))&&!usedTexts.has(normalize(p.text))&&!usedKeys.has(p.key)&&!(p.nearKeys??[]).some(n=>usedKeys.has(n)));
  options.sort((a,b)=>(a.text.length>190?1:0)-(b.text.length>190?1:0)||(counts.get(a.author)??0)-(counts.get(b.author)??0)||(a.priority==='prioritaire'?0:1)-(b.priority==='prioritaire'?0:1)||identity(a).localeCompare(identity(b)));
  const p=options[0];if(!p)continue;
  out.set(k,p);usedIds.add(identity(p));usedTexts.add(normalize(p.text));usedKeys.add(p.key);for(const n of p.nearKeys??[])usedKeys.add(n);counts.set(p.author,(counts.get(p.author)??0)+1);
 }
 return out;
}
