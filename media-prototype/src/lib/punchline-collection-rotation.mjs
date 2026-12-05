// Rotation stable : privilégier l'éloignement des rapprochements audités et limiter les séries d'une même signature.
export const proximity=(p,history)=>history.slice(-6).reduce((sum,r,i)=>sum+(((p.nearKeys??[]).includes(r.key)||(r.nearKeys??[]).includes(p.key))?(i+1)*100:0),0);
export function rotateCollectionAuthors(entries){
 const groups=new Map();for(const p of entries){if(!groups.has(p.author))groups.set(p.author,[]);groups.get(p.author).push(p);}
 for(const q of groups.values())q.sort((a,b)=>Number(b.priority==='prioritaire')-Number(a.priority==='prioritaire'));
 const out=[];let last='',run=0;
 const max=Math.max(0,...[...groups.values()].map(q=>q.length)),cap=Math.max(1,Math.ceil(max/(entries.length-max+1)));
 while(out.length<entries.length){
  const active=[...groups].filter(([,q])=>q.length),remaining=entries.length-out.length;
  const safe=active.filter(([a])=>[...groups].every(([b,q])=>{const n=q.length-Number(a===b),others=remaining-1-n;return n<=cap*(others+1)-(a===b?(last===a?run+1:1):0);}));
  const possible=(safe.length?safe:active).filter(([a])=>a!==last||run<cap);
  const pool=possible.length?possible:safe.length?safe:active;
  const ranked=pool.map(([a,q])=>{let i=0;for(let j=1;j<q.length&&q[j].priority===q[0].priority;j++)if(proximity(q[j],out)<proximity(q[i],out))i=j;return {a,q,i,score:proximity(q[i],out)+(a===last?1:0)};});
  ranked.sort((a,b)=>a.score-b.score||b.q.length-a.q.length);
  const {a,q,i}=ranked[0];out.push(q.splice(i,1)[0]);run=a===last?run+1:1;last=a;
 }
 return out;
}
