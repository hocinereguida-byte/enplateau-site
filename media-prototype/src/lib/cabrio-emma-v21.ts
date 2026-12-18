// V1.0 — attribution revue réplique par réplique ; jamais d'alternance automatique.
const groups: Record<number,string> = {
  "2": "AEAE",
  "7": "AEAE",
  "12": "A",
  "15": "BEBEBE",
  "22": "EBEBE",
  "28": "EBEB",
  "34": "EAE",
  "39": "EBEB",
  "47": "EA",
  "51": "EAE",
  "55": "AEAEA",
  "63": "EAEA",
  "69": "EAEAE",
  "75": "EAE",
  "79": "EA",
  "83": "EAE",
  "87": "AEAEA",
  "93": "E",
  "95": "BEAEA",
  "101": "EAE",
  "105": "EA",
  "108": "AE",
  "111": "A"
};
const names: Record<string,string> = {"E":"Emma Santhune","A":"Michel Geai de Cabrio","B":"Sylvie Captetout"};
const escapeText=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
export function renderCabrioV21Interview(body:string):string {
 const blocks=body.replace(/\r\n/g,'\n').trim().split(/\n[ \t]*\n+/).map(s=>s.trim()).filter(Boolean);
 const exact=blocks.join('\n\n');let h=2166136261>>>0;
 for(let i=0;i<exact.length;i++)h=Math.imul(h^exact.charCodeAt(i),16777619)>>>0;
 if(h.toString(16).padStart(8,'0')!=='0c192b2e')throw new Error('Michel Geai de Cabrio V1.0 Emma : empreinte différente du manuscrit final Drive');
 const result:string[]=[];let turns=0,headings=0,seen=0;
 for(let i=0;i<blocks.length;){
  const b=blocks[i];
  if(b.startsWith('## ')){result.push('<h2>'+escapeText(b.slice(3))+'</h2>');headings++;i++;continue;}
  if(!b.startsWith('— ')){result.push('<p'+(b==='Par Emma Santhune'?' class="interview-byline"':'')+'>'+escapeText(b)+'</p>');i++;continue;}
  const spec=groups[i];if(!spec)throw new Error('Michel Geai de Cabrio V1.0 : groupe sans attribution');
  result.push('<div class="interview-dialogue" data-interview-verified="cabrio-v2-1">');seen++;
  for(const voice of spec){
   const line=blocks[i++];if(!line?.startsWith('— ')||!names[voice])throw new Error('Michel Geai de Cabrio V1.0 : réplique non concordante');
   result.push('<div class="interview-turn interview-'+(voice==='E'?'question':'answer')+'"><span class="interview-speaker">'+names[voice]+'</span><div class="interview-words"><p class="cabrio-dialogue-line">'+escapeText(line.slice(2))+'</p></div></div>');turns++;
  }
  if(blocks[i]?.startsWith('— '))throw new Error('Michel Geai de Cabrio V1.0 : groupe incomplet');
  result.push('</div>');
 }
 if(turns!==77||headings!==5||seen!==23)throw new Error('Michel Geai de Cabrio V1.0 : structure non conforme');
 return result.join('\n');
}
