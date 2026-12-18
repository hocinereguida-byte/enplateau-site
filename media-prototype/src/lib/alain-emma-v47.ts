// V1.0 — attribution revue réplique par réplique ; jamais d'alternance automatique.
const groups: Record<number,string> = {
  "1": "JAJAJA",
  "8": "AJAAJAJAJA",
  "20": "JAJAJAA",
  "28": "A",
  "30": "JAJAA",
  "36": "A",
  "38": "JAJAJAJAJA",
  "49": "JAJAJ",
  "55": "AJAJA",
  "61": "AJA",
  "65": "JAJA",
  "70": "JAJAJA",
  "77": "AJAJ",
  "82": "AJA",
  "87": "JAJAJA",
  "94": "JAJAJA",
  "101": "JAJA",
  "106": "JAJAJAJAJ",
  "116": "AJAJAJ",
  "123": "AJAJAJ",
  "130": "JAJ",
  "134": "JAJAJA",
  "141": "JA",
  "144": "JA",
  "148": "JAJAJ",
  "154": "AJAJA",
  "160": "ASAS",
  "165": "AJA",
  "169": "AJ"
};
const names: Record<string,string> = {"J":"Emma Santhune","A":"Alain Ristourne","S":"Serveur"};
const escapeText=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
export function renderAlainV47Interview(body:string):string {
 const blocks=body.replace(/\r\n/g,'\n').trim().split(/\n[ \t]*\n+/).map(s=>s.trim()).filter(Boolean);
 const exact=blocks.join('\n\n');let h=2166136261>>>0;
 for(let i=0;i<exact.length;i++)h=Math.imul(h^exact.charCodeAt(i),16777619)>>>0;
 if(h.toString(16).padStart(8,'0')!=='1ff0883c')throw new Error('Alain V1.0 Emma : empreinte différente de du manuscrit final Drive');
 const result:string[]=[];let turns=0,headings=0,seen=0;
 for(let i=0;i<blocks.length;){
  const b=blocks[i];
  if(b.startsWith('## ')){result.push('<h2>'+escapeText(b.slice(3))+'</h2>');headings++;i++;continue;}
  if(!b.startsWith('— ')){result.push('<p'+(b==='Par Emma Santhune'?' class="interview-byline"':'')+'>'+escapeText(b)+'</p>');i++;continue;}
  const spec=groups[i];if(!spec)throw new Error('Alain V1.0 : groupe sans attribution');
  result.push('<div class="interview-dialogue" data-interview-verified="alain-v4-7">');seen++;
  for(const voice of spec){
   const line=blocks[i++];if(!line?.startsWith('— ')||!names[voice])throw new Error('Alain V1.0 : réplique non concordante');
   result.push('<div class="interview-turn interview-'+(voice==='J'?'question':'answer')+'"><span class="interview-speaker">'+names[voice]+'</span><div class="interview-words"><p class="alain-dialogue-line">'+escapeText(line.slice(2))+'</p></div></div>');turns++;
  }
  if(blocks[i]?.startsWith('— '))throw new Error('Alain V1.0 : groupe incomplet');
  result.push('</div>');
 }
 if(turns!==139||headings!==5||seen!==29)throw new Error('Alain V1.0 : structure non conforme');
 return result.join('\n');
}
