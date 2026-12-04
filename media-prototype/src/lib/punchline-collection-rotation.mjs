// Preserve priority within each signature and distribute the minority signatures.
export function rotateCollectionAuthors(entries){
 const groups=new Map();
 for(const p of entries){if(!groups.has(p.author))groups.set(p.author,[]);groups.get(p.author).push(p);}
 for(const q of groups.values())q.sort((a,b)=>Number(b.priority==='prioritaire')-Number(a.priority==='prioritaire'));
 const out=[];let last='',run=0;
 const max=Math.max(0,...[...groups.values()].map(q=>q.length));
 const cap=Math.max(1,Math.ceil(max/(entries.length-max+1)));
 while(out.length<entries.length){
  const active=[...groups].filter(([,q])=>q.length);
  const remaining=entries.length-out.length;
  const safe=active.filter(([a])=>[...groups].every(([b,q])=>{
   const n=q.length-Number(a===b),others=remaining-1-n;
   return n<=cap*(others+1)-(a===b?(last===a?run+1:1):0);
  }));
  const possible=(safe.length?safe:active).filter(([a])=>a!==last||run<cap);
  const pool=possible.length?possible:safe.length?safe:active;
  pool.sort((a,b)=>b[1].length-a[1].length);
  const [a,q]=pool[0];out.push(q.shift());run=a===last?run+1:1;last=a;
 }
 return out;
}
