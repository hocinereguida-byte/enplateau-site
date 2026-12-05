import fs from 'node:fs';
import assert from 'node:assert/strict';
import {allocateContextualThoughts} from '../src/lib/contextual-thought-exposure.mjs';
const read=p=>fs.readFileSync('dist'+p+'index.html','utf8');
const json=p=>JSON.parse(fs.readFileSync('../'+p,'utf8'));
const c=json('content/rubriques/compatibilite-routes-sujets-v90.json'),r=json('content/rubriques/sujets-contextualises-v90.json'),p=json('content/punchlines/corpus-actif-674.json');
const scopes=[c.annuaire_historique,...c.anciennes_routes_secteurs,...c.anciennes_routes_conversations,...c.anciennes_routes_contextes];
const byId=new Map(p.items.map(t=>[t.cmsId,t])),seen=new Set(),texts=new Set(),byAuthor=new Map();
const getIds=(h,k)=>[...h.matchAll(new RegExp(k+'="([^"]+)"','g'))].map(m=>m[1]);
const normalize=t=>t.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
for(const scope of scopes){
 const h=read(scope.path);assert(h.includes('name="sda-ux-revision" content="v9-paquet4.1"'),scope.path);
 for(const id of getIds(h,'data-v941-thought')){
  assert(!seen.has(id),'Pensée répétée : '+id);seen.add(id);
  const t=byId.get(id);assert(t);const n=normalize(t.text);assert(!texts.has(n));texts.add(n);
  byAuthor.set(t.author,(byAuthor.get(t.author)??0)+1);
  assert(h.includes('class="pl83-label pl83-format">PENSÉE</p>'));
 }
 assert(!h.includes('Voir les 1 autres publications'));
 if(scope.path.includes('/cycles/')&&scope.path.split('/').filter(Boolean).length===3){
  const n=getIds(h,'data-cycle-article').length;
  const composition=n<=1?'simple':n>=5?'rich':'standard';
  assert(h.includes('data-v941-composition="'+composition+'"'));
  if(n&&getIds(h,'data-v941-thought').length)assert(h.indexOf('data-cycle-article=')<h.indexOf('data-v941-thought='));
 }
 for(const id of getIds(h,'data-v941-collection'))assert(p.collections.some(c=>c.collectionId===id));
}
assert(seen.size>=50);assert.equal(byAuthor.size,6);
const samples=[{id:'one',cycle:'a',publicCycle:'a',conversation:'C1',quotes:[{key:'x',text:'Texte un',author:'A',priority:'prioritaire'},{key:'y',text:'Texte deux',author:'B',priority:'prioritaire'}]}];
const a=allocateContextualThoughts(samples,p=>p.key);assert.equal(a.size,2);assert.equal(new Set([...a.values()].map(x=>x.key)).size,2);
assert.deepEqual([...a.keys()],['directory:one','conversation:a|C1']); // absence de recyclage.
console.log('4.1 : '+seen.size+' pensées distinctes, '+byAuthor.size+' signatures ; '+scopes.length+' pages, hiérarchie et recueils contrôlés.');
