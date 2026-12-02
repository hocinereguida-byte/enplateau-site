// Rotation éditoriale stable : un passage par article, signatures alternées si possible.
// Aucun texte ni rattachement n'est modifié. Les derniers passages sont rééquilibrés
// pour éviter les répétitions d'article lorsque les tailles des lots sont différentes.
import {rotateCollectionAuthors} from './punchline-collection-rotation.mjs';
export function rotatePunchlines(entries){
  const groups=new Map();
  for(const entry of entries){
    if(!groups.has(entry.articleId))groups.set(entry.articleId,{id:entry.articleId,author:entry.author,queue:[]});
    groups.get(entry.articleId).queue.push(entry);
  }
  for(const group of groups.values())group.queue=rotateCollectionAuthors(group.queue);
  const all=[...groups.values()],result=[];
  let last=null,lastAuthor=null;
  const feasible=(counts,previous)=>{
    const total=counts.reduce((s,n)=>s+n,0);
    return counts.every((n,i)=>n<=total-n+(all[i].id===previous?0:1));
  };
  const emit=g=>{const p=g.queue.shift();result.push(p);last=g;lastAuthor=p.author;};
  while(all.some(g=>g.queue.length)){
    const active=all.filter(g=>g.queue.length);
    let round=null;
    const counts=all.map(g=>g.queue.length-(g.queue.length?1:0));
    for(let offset=0;offset<active.length&&!round;offset++){
      const remaining=[...active.slice(offset),...active.slice(0,offset)],candidate=[];
      let previous=last,previousAuthor=lastAuthor;
      while(remaining.length){
        let index=remaining.findIndex(g=>g!==previous&&g.queue[0].author!==previousAuthor);
        if(index<0)index=remaining.findIndex(g=>g!==previous);
        if(index<0)break;
        const [g]=remaining.splice(index,1);candidate.push(g);previous=g;previousAuthor=g.queue[0].author;
      }
      if(!remaining.length&&feasible(counts,previous?.id))round=candidate;
    }
    if(round){for(const g of round)emit(g);continue;}
    // Si les derniers tours stricts rendent l'alternance impossible, équilibrer le reliquat.
    const distinct=active.filter(g=>g!==last);
    const candidates=distinct.length?distinct:active;
    const safe=candidates.filter(g=>feasible(all.map(x=>x.queue.length-(x===g?1:0)),g.id));
    const pool=safe.length?safe:candidates;
    pool.sort((a,b)=>b.queue.length-a.queue.length);
    const chosen=pool.find(g=>g.queue[0].author!==lastAuthor)??pool[0];
    emit(chosen);
  }
  return result;
}
