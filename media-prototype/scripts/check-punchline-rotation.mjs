import fs from 'node:fs';
import assert from 'node:assert/strict';
import {rotatePunchlines} from '../src/lib/punchline-rotation.mjs';
const source=JSON.parse(fs.readFileSync('../content/punchlines/preprod.json','utf8')).items;
const result=rotatePunchlines(source);
assert.equal(result.length,source.length);
assert.equal(new Set(result.map(p=>p.key)).size,source.length,'Punchline dupliquée ou perdue');
const check=(entries)=>{
 const ordered=rotatePunchlines(entries);
 const counts=new Map();
 for(const p of entries)counts.set(p.articleId,(counts.get(p.articleId)??0)+1);
 const max=Math.max(0,...counts.values());
 if(max<=entries.length-max+1)
  assert(!ordered.some((p,i)=>i>0&&p.articleId===ordered[i-1].articleId),'Deux articles identiques consécutifs alors qu’une alternance est possible');
 assert.equal(ordered.length,entries.length);
 return ordered;
};
check(source);
for(const counts of [[2,2,2],[5,4,1],[8,3,3,2],[23,21,20,19,19,18],[10,1],[3,3,2,1]]){
 const entries=counts.flatMap((n,i)=>Array.from({length:n},(_,j)=>({articleId:String(i),author:String(i%3),priority:j===0?'prioritaire':'complementaire',key:i+':'+j})));
 check(entries);
}
const html=fs.readFileSync('dist/media/punchlines/index.html','utf8');
const rendered=[...html.matchAll(/data-punchline="([^"]+)"/g)].map(m=>m[1]);
assert.deepEqual(rendered,result.map(p=>p.key),'Ordre de rotation non respecté dans la page compilée');
console.log('Rotation vérifiée : '+result.length+' Punchlines, intégrité, alternance et ordre du HTML.');
