// V4.7 — attribution revue réplique par réplique ; jamais d'alternance automatique.
const groups: Record<number,string> = {
  "4": "JAJAJA",
  "11": "AJA",
  "15": "JAJAJAJA",
  "25": "JAJAJA",
  "32": "AJA",
  "36": "A",
  "38": "JAJA",
  "43": "A",
  "45": "A",
  "47": "JAJ",
  "51": "AJAJAJ",
  "58": "AJAJA",
  "64": "JAJAJ",
  "70": "AJAJA",
  "76": "AJAJAJAJAJ",
  "87": "JAJAJA",
  "95": "JAJAJA",
  "102": "AJJAJ",
  "108": "AJA",
  "113": "JAJAJA",
  "120": "JAJAJA",
  "128": "JAJ",
  "132": "A",
  "134": "J",
  "136": "AJAJAJAJ",
  "145": "AJAJAJAJ",
  "154": "AJAJAJ",
  "162": "JAJAJ",
  "168": "JAJAJA",
  "175": "JA",
  "178": "JA",
  "183": "JAJAJ",
  "189": "AJAJA",
  "195": "ASAS",
  "200": "AJA",
  "204": "AJ"
};
const names: Record<string,string> = {J:'Emma Santhune',A:'Alain Ristourne',S:'Le serveur'};
const escapeText=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
export function renderAlainV47Interview(body:string):string {
 const blocks=body.replace(/\r\n/g,'\n').trim().split(/\n[ \t]*\n+/).map(s=>s.trim()).filter(Boolean);
 const exact=blocks.join('\n\n');let h=2166136261>>>0;
 for(let i=0;i<exact.length;i++)h=Math.imul(h^exact.charCodeAt(i),16777619)>>>0;
 if(h.toString(16).padStart(8,'0')!=='672c1200')throw new Error('Alain V4.7 Emma : empreinte différente de du manuscrit final Drive');
 const result:string[]=[];let turns=0,headings=0,seen=0;
 for(let i=0;i<blocks.length;){
  const b=blocks[i];
  if(b.startsWith('## ')){result.push('<h2>'+escapeText(b.slice(3))+'</h2>');headings++;i++;continue;}
  if(!b.startsWith('— ')){result.push('<p'+(b==='Par Emma Santhune'?' class="interview-byline"':'')+'>'+escapeText(b)+'</p>');i++;continue;}
  const spec=groups[i+3];if(!spec)throw new Error('Alain V4.7 : groupe sans attribution');
  result.push('<div class="interview-dialogue" data-interview-verified="alain-v4-7">');seen++;
  for(const voice of spec){
   const line=blocks[i++];if(!line?.startsWith('— ')||!names[voice])throw new Error('Alain V4.7 : réplique non concordante');
   result.push('<div class="interview-turn interview-'+(voice==='J'?'question':'answer')+'"><span class="interview-speaker">'+names[voice]+'</span><div class="interview-words"><p class="alain-dialogue-line">'+escapeText(line.slice(2))+'</p></div></div>');turns++;
  }
  if(blocks[i]?.startsWith('— '))throw new Error('Alain V4.7 : groupe incomplet');
  result.push('</div>');
 }
 if(turns!==160||headings!==5||seen!==36)throw new Error('Alain V4.7 : structure non conforme');
 return result.join('\n');
}
