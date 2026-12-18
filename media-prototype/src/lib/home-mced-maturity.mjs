// Input: admitted articles and independently verified, validated syntheses.
// The caller must adapt historical format aliases and verify editorial visas.
export function calculateMaturity(articles, validatedSyntheses = []) {
 const conversations = new Map(), cycles = new Map(), seen = new Set();
 const diagnostics = [];
 const key = d => d.cycle && d.conversation && d.contexte ? JSON.stringify([d.cycle,d.conversation,d.contexte]) : null;
 const cycle = id => { if (!cycles.has(id)) cycles.set(id,{cycle:id,count:0,finalized:false}); return cycles.get(id); };
 for (const a of articles) {
  if (!a.id || seen.has(a.id)) throw new Error('Missing or duplicate article ID');
  seen.add(a.id); const d=a.data;
  if (!d.cycle) { diagnostics.push({id:a.id,reason:'missing-cycle'}); continue; }
  if (['regard-croise','fond-du-probleme'].includes(d.format)) continue;
  cycle(d.cycle).count++;
  const k=key(d); if (!k) {diagnostics.push({id:a.id,reason:'missing-conversation-context'});continue;}
  if (!conversations.has(k)) conversations.set(k,{cycle:d.cycle,conversation:d.conversation,contexte:d.contexte,count:0,finalized:false});
  conversations.get(k).count++;
 }
 for (const a of validatedSyntheses) {
  const d=a.data;
  if(d.format==='regard-croise') {const c=conversations.get(key(d)); if(c)c.finalized=true;else diagnostics.push({id:a.id,reason:'unmatched-synthesis'});}
  if(d.format==='fond-du-probleme') {const c=cycles.get(d.cycle);if(c)c.finalized=true;else diagnostics.push({id:a.id,reason:'unmatched-cycle-synthesis'});}
 }
 const state=c=>({...c,state:c.finalized?'finalisee':c.count===1?'nouvelle':'en-cours'});
 return {conversations:[...conversations.values()].map(state),cycles:[...cycles.values()].map(state),diagnostics};
}
