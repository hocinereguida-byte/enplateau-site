// Interview V1.1 figée : les préfixes des locuteurs sont explicites dans la source.
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
export function renderJusteprixV11(body,headings){
 const blocks=(body??'').replace(/\r\n/g,'\n').trim().split(/\n\n+/), h2=headings.filter(h=>h.depth===2);
 if(blocks.length!==298||h2.length!==4)throw Error('Structure Interview V1.1 divergente');
 let e=0,a=0,h=0,n=0;
 const html=blocks.map((text,i)=>{
  if(text.startsWith('## ')){const heading=h2[h++];if(!heading?.slug)throw Error('Ancre Interview absente');return '<h2 id="'+esc(heading.slug)+'">'+esc(text.slice(3))+'</h2>';}
  const m=text.match(/^(Emma|Armand) — ([\s\S]+)$/);
  if(!m){n++;return '<p>'+esc(text)+'</p>';}
  const who=m[1],question=who==='Emma',prefix=who+' — ';if(question)e++;else a++;
  return '<div class="interview-turn interview-'+(question?'question':'answer')+'" data-explicit-turn="'+i+'" data-explicit-speaker="'+who+'"><span class="interview-speaker">'+who+'</span><div class="interview-words"><p><span hidden aria-hidden="true">'+esc(prefix)+'</span>'+esc(m[2])+'</p></div></div>';
 });
 if(e!==128||a!==127||n!==39||h!==4)throw Error('Attributions Interview V1.1 divergentes');
 return html.join('\n');
}
