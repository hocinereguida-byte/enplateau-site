// Passage par article avant répétition, signature et rapprochements audités comme critères de choix secondaires.
import {rotateCollectionAuthors,proximity} from './punchline-collection-rotation.mjs';
export function rotatePunchlines(entries){
 const groups=new Map();for(const entry of entries){if(!groups.has(entry.articleId))groups.set(entry.articleId,{id:entry.articleId,queue:[]});groups.get(entry.articleId).queue.push(entry);}
 for(const g of groups.values())g.queue=rotateCollectionAuthors(g.queue);
 const all=[...groups.values()],result=[];let last=null;
 const feasible=(counts,previous)=>{const total=counts.reduce((s,n)=>s+n,0);return counts.every((n,i)=>n<=total-n+(all[i].id===previous?0:1));};
 const score=(g,history)=>proximity(g.queue[0],history)+(g.queue[0].author===history.at(-1)?.author?10:0);
 const emit=g=>{result.push(g.queue.shift());last=g;};
 while(all.some(g=>g.queue.length)){
  const active=all.filter(g=>g.queue.length);let round=null;
  const counts=all.map(g=>g.queue.length-(g.queue.length?1:0));
  for(let offset=0;offset<active.length&&!round;offset++){
   const remaining=[...active.slice(offset),...active.slice(0,offset)],candidate=[];let previous=last;
   while(remaining.length){
    const history=[...result.slice(-6),...candidate.map(g=>g.queue[0])].slice(-6);
    let best=-1,bestScore=Infinity;
    for(let i=0;i<remaining.length;i++){const g=remaining[i];if(g===previous)continue;const s=score(g,history);if(s<bestScore){best=i;bestScore=s;}}
    if(best<0)break;
    const [g]=remaining.splice(best,1);candidate.push(g);previous=g;
   }
   if(!remaining.length&&feasible(counts,previous?.id))round=candidate;
  }
  if(round){for(const g of round)emit(g);continue;}
  const distinct=active.filter(g=>g!==last),candidates=distinct.length?distinct:active;
  const safe=candidates.filter(g=>feasible(all.map(x=>x.queue.length-(x===g?1:0)),g.id));
  const pool=safe.length?safe:candidates;
  pool.sort((a,b)=>score(a,result)-score(b,result)||b.queue.length-a.queue.length);
  emit(pool[0]);
 }
 return result;
}
