// Composition de présentation uniquement. Les admissions et manuscrits restent inchangés.
export function composeHomeV8(items){
 const n=items.length;
 if(!n)return [];
 if(n>16)throw Error('Composition V8 limitée à 16 cartes');
 const formats=new Set(items.map(x=>x.format));
 const firstWindow=formats.size;
 const feature=items.findIndex(x=>x.featured);
 const distinctStart=items.findIndex(x=>x.format==='punchline'&&x.author!==items[feature]?.author&&x.sector!==items[feature]?.sector&&x.source!==items[feature]?.source);
 const start=distinctStart>=0?distinctStart:items.findIndex(x=>x.format==='punchline');
 const memo=new Map();
 const full=(1<<n)-1;
 function solve(mask,last,used){
  if(mask===full)return {score:0,order:[]};
  const key=mask+':'+last+':'+used;
  if(memo.has(key))return memo.get(key);
  const position=mask.toString(2).replace(/0/g,'').length;
  let best=null;
  for(let i=0;i<n;i++){
   if(mask&(1<<i))continue;
   if(position===0&&start>=0&&i!==start)continue;
   if(position===1&&start>=0&&feature>=0&&i!==feature)continue;
   const item=items[i],prev=items[last];
   const bit=1<<[...formats].indexOf(item.format);
   let penalty=0;
   if(position<firstWindow&&(used&bit))penalty+=100;
   if(prev){
    if(item.format===prev.format)penalty+=40;
    if(item.author&&item.author===prev.author)penalty+=20;
    if(item.sector&&item.sector===prev.sector)penalty+=8;
    if(item.source&&item.source===prev.source)penalty+=60;
   }
   const next=solve(mask|(1<<i),i,position<firstWindow?used|bit:used);
   const score=penalty+next.score;
   if(!best||score<best.score)best={score,order:[i,...next.order]};
  }
  memo.set(key,best);return best;
 }
 return solve(0,-1,0).order.map(i=>items[i]);
}
