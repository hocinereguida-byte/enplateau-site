// V2.1 — attribution revue réplique par réplique ; jamais d'alternance automatique.
const groups: Record<number,string> = {
  "2": "MEMEMEME",
  "11": "E",
  "13": "MEMEME",
  "20": "M",
  "23": "SESESESE",
  "32": "ESESE",
  "38": "ESES",
  "44": "EME",
  "49": "ESES",
  "57": "EM",
  "61": "EMEME",
  "67": "MEMEMEME",
  "78": "EMEM",
  "84": "EMEME",
  "90": "EME",
  "94": "EMEM",
  "100": "EME",
  "104": "MEMEM",
  "110": "E",
  "112": "SEMEM",
  "118": "EME",
  "122": "EM",
  "125": "ME",
  "128": "M"
};
const names: Record<string,string> = {"E":"Emma Santhune","M":"Michel Geai de Cabrio","S":"Sylvie Captetout"};
const escapeText=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
export function renderCabrioV21Interview(body:string):string {
 const blocks=body.replace(/\r\n/g,'\n').trim().split(/\n[ \t]*\n+/).map(s=>s.trim()).filter(Boolean);
 const exact=blocks.join('\n\n');let h=2166136261>>>0;
 for(let i=0;i<exact.length;i++)h=Math.imul(h^exact.charCodeAt(i),16777619)>>>0;
 if(h.toString(16).padStart(8,'0')!=='18e32ffb')throw new Error('Michel Geai de Cabrio V2.1 Emma : empreinte différente du manuscrit final Drive');
 const result:string[]=[];let turns=0,headings=0,seen=0;
 for(let i=0;i<blocks.length;){
  const b=blocks[i];
  if(b.startsWith('## ')){result.push('<h2>'+escapeText(b.slice(3))+'</h2>');headings++;i++;continue;}
  if(!b.startsWith('— ')){result.push('<p'+(b==='Par Emma Santhune'?' class="interview-byline"':'')+'>'+escapeText(b)+'</p>');i++;continue;}
  const spec=groups[i];if(!spec)throw new Error('Michel Geai de Cabrio V2.1 : groupe sans attribution');
  result.push('<div class="interview-dialogue" data-interview-verified="cabrio-v2-1">');seen++;
  for(const voice of spec){
   const line=blocks[i++];if(!line?.startsWith('— ')||!names[voice])throw new Error('Michel Geai de Cabrio V2.1 : réplique non concordante');
   result.push('<div class="interview-turn interview-'+(voice==='E'?'question':'answer')+'"><span class="interview-speaker">'+names[voice]+'</span><div class="interview-words"><p class="cabrio-dialogue-line">'+escapeText(line.slice(2))+'</p></div></div>');turns++;
  }
  if(blocks[i]?.startsWith('— '))throw new Error('Michel Geai de Cabrio V2.1 : groupe incomplet');
  result.push('</div>');
 }
 if(turns!==93||headings!==5||seen!==24)throw new Error('Michel Geai de Cabrio V2.1 : structure non conforme');
 return result.join('\n');
}
