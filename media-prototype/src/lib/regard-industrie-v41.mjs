// Rendu littéral du Regard croisé V4.1 : un bloc par paragraphe, liens natifs conservés.
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const fingerprint=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return h.toString(16).padStart(8,'0')};
export function renderRegardIndustrieV41(body,headings){
 const source=(body??'').replace(/\r\n/g,'\n').trim();
 if(fingerprint(source)!=='858cb879')throw Error('Regard croisé V4.1 : source divergente');
 const blocks=source.split(/\n\n+/),anchors=headings.filter(h=>h.depth===2||h.depth===3);
 let n=0,links=0;
 const html=blocks.map(block=>{
  const heading=block.match(/^(#{2,3}) (.*)$/);
  if(heading){const h=anchors[n++],tag='h'+heading[1].length;if(!h?.slug||h.depth!==heading[1].length)throw Error('Intertitre divergent');return '<'+tag+' id="'+esc(h.slug)+'">'+esc(heading[2])+'</'+tag+'>';}
  let cursor=0,out='';
  for(const m of block.matchAll(/\[([^\]]+)\]\(<([^>]+)>\)/g)){
   if(!/^https?:\/\//.test(m[2]))throw Error('Lien non HTTP');
   out+=esc(block.slice(cursor,m.index))+'<a href="'+esc(m[2])+'">'+esc(m[1])+'</a>';cursor=m.index+m[0].length;links++;
  }
  return '<p>'+out+esc(block.slice(cursor))+'</p>';
 });
 if(blocks.length!==125||n!==10||anchors.length!==10||links!==61)throw Error('Structure du Regard croisé divergente');
 return html.join('\n');
}
