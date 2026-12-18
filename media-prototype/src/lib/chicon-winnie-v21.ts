// V1.0 — attribution revue réplique par réplique ; jamais d'alternance automatique.
const groups: Record<number,string> = {
  "2": "AJA",
  "7": "AJ",
  "11": "JAJAJ",
  "17": "JAJ",
  "21": "JAJAJ",
  "27": "JA",
  "31": "JAJAJ",
  "37": "JAJ",
  "41": "J",
  "43": "JAJAJAJAJ",
  "53": "AJA",
  "59": "BJB",
  "64": "JBJBJBJ",
  "72": "AJ",
  "76": "JBJJBJB",
  "84": "JAJAJ",
  "90": "JA",
  "93": "JAJAJAJA",
  "102": "JAJAJAJ",
  "110": "JAJAJJAJ",
  "119": "AJ",
  "124": "J",
  "127": "JAJA",
  "133": "J",
  "135": "AJAJ"
};
const names: Record<string,string> = {"J":"Winnie Bouba","A":"Léa Chicon","B":"Romain Skyzovitch"};
const escapeText=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
export function renderChiconV21Interview(body:string):string {
 const blocks=body.replace(/\r\n/g,'\n').trim().split(/\n[ \t]*\n+/).map(s=>s.trim()).filter(Boolean);
 const exact=blocks.join('\n\n');let h=2166136261>>>0;
 for(let i=0;i<exact.length;i++)h=Math.imul(h^exact.charCodeAt(i),16777619)>>>0;
 if(h.toString(16).padStart(8,'0')!=='cad874a4')throw new Error('Léa Chicon V1.0 Winnie : empreinte différente du manuscrit final Drive');
 const result:string[]=[];let turns=0,headings=0,seen=0;
 for(let i=0;i<blocks.length;){
  const b=blocks[i];
  if(b.startsWith('## ')){result.push('<h2>'+escapeText(b.slice(3))+'</h2>');headings++;i++;continue;}
  if(!b.startsWith('— ')){result.push('<p'+(b==='Par Winnie Bouba'?' class="interview-byline"':'')+'>'+escapeText(b)+'</p>');i++;continue;}
  const spec=groups[i];if(!spec)throw new Error('Léa Chicon V1.0 : groupe sans attribution');
  result.push('<div class="interview-dialogue" data-interview-verified="chicon-v2-1">');seen++;
  for(const voice of spec){
   const line=blocks[i++];if(!line?.startsWith('— ')||!names[voice])throw new Error('Léa Chicon V1.0 : réplique non concordante');
   result.push('<div class="interview-turn interview-'+(voice==='J'?'question':'answer')+'"><span class="interview-speaker">'+names[voice]+'</span><div class="interview-words"><p class="chicon-dialogue-line">'+escapeText(line.slice(2))+'</p></div></div>');turns++;
  }
  if(blocks[i]?.startsWith('— '))throw new Error('Léa Chicon V1.0 : groupe incomplet');
  result.push('</div>');
 }
 if(turns!==102||headings!==5||seen!==25)throw new Error('Léa Chicon V1.0 : structure non conforme');
 return result.join('\n');
}
