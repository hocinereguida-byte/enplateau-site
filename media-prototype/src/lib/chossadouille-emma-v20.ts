// V2.0 — attribution revue réplique par réplique ; jamais d'alternance automatique.
const groups: Record<number,string> = {
  "1": "EAEA",
  "6": "E",
  "8": "EAEA",
  "15": "EAEA",
  "20": "AEAEAE",
  "27": "AE",
  "30": "EA",
  "33": "AE",
  "39": "EAEA",
  "44": "EA",
  "47": "EAEAEAEAE",
  "58": "EAEAE",
  "66": "EAE",
  "70": "EAEAE",
  "76": "EA",
  "79": "EAEA",
  "87": "EAEAEA",
  "94": "E",
  "96": "EAE",
  "100": "EAE",
  "105": "AEAE",
  "111": "EAEAEAE",
  "119": "A",
  "125": "E"
};
const names: Record<string,string> = {E:'Emma Santhune',A:'Alain Chossadouille'};
const escapeText=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
export function renderChossadouilleV20Interview(body:string):string {
 const blocks=body.replace(/\r\n/g,'\n').trim().split(/\n[ \t]*\n+/).map(s=>s.trim()).filter(Boolean);
 const exact=blocks.join('\n\n');let h=2166136261>>>0;
 for(let i=0;i<exact.length;i++)h=Math.imul(h^exact.charCodeAt(i),16777619)>>>0;
 if(h.toString(16).padStart(8,'0')!=='d6bb48ea')throw new Error('Alain Chossadouille V2.0 Emma : empreinte différente du manuscrit final Drive');
 const result:string[]=[];let turns=0,headings=0,seen=0;
 for(let i=0;i<blocks.length;){
  const b=blocks[i];
  if(b.startsWith('## ')){result.push('<h2>'+escapeText(b.slice(3))+'</h2>');headings++;i++;continue;}
  if(!b.startsWith('— ')){result.push('<p'+(b==='Par Emma Santhune'?' class="interview-byline"':'')+'>'+escapeText(b)+'</p>');i++;continue;}
  const spec=groups[i];if(!spec)throw new Error('Alain Chossadouille V2.0 : groupe sans attribution');
  result.push('<div class="interview-dialogue" data-interview-verified="chossadouille-v2-0">');seen++;
  for(const voice of spec){
   const line=blocks[i++];if(!line?.startsWith('— ')||!names[voice])throw new Error('Alain Chossadouille V2.0 : réplique non concordante');
   result.push('<div class="interview-turn interview-'+(voice==='E'?'question':'answer')+'"><span class="interview-speaker">'+names[voice]+'</span><div class="interview-words"><p class="chossadouille-dialogue-line">'+escapeText(line.slice(2))+'</p></div></div>');turns++;
  }
  if(blocks[i]?.startsWith('— '))throw new Error('Alain Chossadouille V2.0 : groupe incomplet');
  result.push('</div>');
 }
 if(turns!==85||headings!==5||seen!==24)throw new Error('Alain Chossadouille V2.0 : structure non conforme');
 return result.join('\n');
}
