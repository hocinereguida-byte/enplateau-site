import fs from 'node:fs';
import assert from 'node:assert/strict';
const registry=JSON.parse(fs.readFileSync('../content/rubriques/titres-publics-conversations.json','utf8')).conversations;
const editorial=fs.readFileSync('src/lib/editorial.ts','utf8');
const original=editorial.match(/export const historicalConversations:[\s\S]*? = (\{[\s\S]*?\n\});/)[1];
const historic=Function('return '+original)();
const keys=Object.entries(historic).flatMap(([cycle,group])=>Object.keys(group).map(code=>cycle+'_'+code));
assert.deepEqual(registry.map(x=>x.id).sort(),keys.sort());
assert.equal(new Set(registry.map(x=>x.id)).size,registry.length);
for(const x of registry){
 assert.equal(x.titre_public_precedent,historic[x.cycle][x.conversation]);
 assert(x.titre_public.trim());
 if(x.statut==='maintenu')assert.equal(x.titre_public,x.titre_public_precedent);
}
const read=route=>fs.readFileSync('dist'+route+'index.html','utf8');
const catalogue=read('/media/conversations/');
assert(catalogue.includes('name="sda-subject-revision" content="ux-v8.6"'));
assert(!catalogue.includes('id="conversation-search"'));
assert(catalogue.includes('id="su86-more"'));
const rows=[...catalogue.matchAll(/data-subject-id="([^"]+)"/g)].map(m=>m[1]);
assert.equal(rows.length,new Set(rows).size);
assert.equal((catalogue.match(/class="conversation-result su86-subject su86-featured"/g)||[]).length,1);
const decode=s=>s.replace(/&#39;|&#x27;|&apos;/gi,"'").replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
for(const x of registry){
 const route='/media/cycles/'+x.cycle+'/conversations/'+x.conversation+'/';
 const id=(x.cycle==='numerique-telecom'?'numerique':x.cycle)+'_'+x.conversation;
 if(!rows.some(row=>row.startsWith(x.cycle+'|'+x.conversation+'|')))continue;
 const html=read(route);
 assert(html.includes('name="sda-subject-detail-revision" content="ux-v8.6"'));
 assert.equal(decode(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1]).trim(),x.titre_public);
 const ids=[...html.matchAll(/data-subject-article="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(ids.length,new Set(ids).size,'Article répété : '+x.id);
 const rec=[...html.matchAll(/data-subject-recueil="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(rec.length,new Set(rec).size,'Recueil répété : '+x.id);
 const analyses=[...html.matchAll(/<article\b[^>]*data-subject-analysis[^>]*>/g)].map(m=>m[0].match(/data-subject-article="([^"]+)"/)?.[1]);
 for(const a of analyses)assert(['industrie/ind-c1-cst-regard-croise-01-brouillon','immobilier/imm-c1-rc-regard-01'].includes(a),'Analyse sans clôture');
}
console.log('V8.6 : '+registry.length+' correspondances, '+rows.length+' sujets publiés, identifiants, titres publics, unicité et clôtures vérifiés.');

 // La liste comporte des cartes en réserve dans un template : leurs ancres DOM sont préfixées.
 const cards=[...catalogue.matchAll(/<article\b[^>]*data-card-revision="ux-punchline-v1"[^>]*>([\s\S]*?)<\/article>/g)];
 assert(cards.length>0,'Aucune Punchline harmonisée dans les sujets');
 const anchors=cards.map(m=>m[0].match(/\sid="([^"]+)"/)?.[1]);
 assert(anchors.every(id=>id&&/^subject-(feature|breath)-p\d+$/.test(id)));
 assert.equal(new Set(anchors).size,anchors.length,'Ancres de sujets dupliquées');
 for(const [,body] of cards)assert(body.includes('class="pl83-label pl83-format">PUNCHLINE</p>'));
 for(const x of registry){
  const id=(x.cycle==='numerique-telecom'?'numerique':x.cycle)+'_'+x.conversation;
  if(!rows.some(row=>row.startsWith(x.cycle+'|'+x.conversation+'|')))continue;
  const page=read('/media/cycles/'+x.cycle+'/conversations/'+x.conversation+'/');
  const quote=page.match(/<article\b[^>]*data-card-revision="ux-punchline-v1"[^>]*>([\s\S]*?)<\/article>/);
  if(!quote)continue;
  assert(quote[1].includes('class="pl83-label pl83-format">PUNCHLINE</p>'));
  const extension=quote[1].match(/<div class="pl83-context"[^>]*>([\s\S]*?)<\/details>/)?.[1]??'';
  assert(!extension.includes('href="/media/cycles/'+x.cycle+'/conversations/'+x.conversation+'/"'),'Sujet courant répété');
 }
 console.log('Sujets : blocs communs, ancres distinctes et absence de lien vers le sujet courant.');
