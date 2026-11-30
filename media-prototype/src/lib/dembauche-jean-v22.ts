// V2.2 — attribution revue réplique par réplique ; jamais d'alternance automatique.
const groups: Record<number,string> = {
  "1": "JG",
  "4": "GJGJGJ",
  "12": "JG",
  "15": "JGJGGJGJGJGJGJGJGJGJGJGJG",
  "41": "JGJGJGJGJGJGJGJGJG",
  "60": "JG",
  "63": "AJAJAJA",
  "71": "JA",
  "75": "JGJGJG",
  "82": "JAJA",
  "87": "AJAJA",
  "94": "JG",
  "97": "JGJGJGJ",
  "106": "JTJTJT",
  "113": "TJGJGJGJGJGJGJGJGJG"
};
const names: Record<string,string> = {"J":"Jean Toksik","G":"Gérard Dembauche","A":"Alain Coutet","T":"L’encadrant technique"};
const escapeText=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
export function renderDembaucheV22Interview(body:string):string {
 const blocks=body.replace(/\r\n/g,'\n').trim().split(/\n[ \t]*\n+/).map(s=>s.trim()).filter(Boolean);
 const exact=blocks.join('\n\n');let h=2166136261>>>0;
 for(let i=0;i<exact.length;i++)h=Math.imul(h^exact.charCodeAt(i),16777619)>>>0;
 if(h.toString(16).padStart(8,'0')!=='5024012e')throw new Error('Gérard Dembauche V2.2 Jean : empreinte différente du manuscrit final Drive');
 const result:string[]=[];let turns=0,headings=0,seen=0;
 for(let i=0;i<blocks.length;){
  const b=blocks[i];
  if(b.startsWith('## ')){result.push('<h2>'+escapeText(b.slice(3))+'</h2>');headings++;i++;continue;}
  if(!b.startsWith('— ')){result.push('<p'+(b==='Par Jean Toksik'?' class="interview-byline"':'')+'>'+escapeText(b)+'</p>');i++;continue;}
  const spec=groups[i];if(!spec)throw new Error('Gérard Dembauche V2.2 : groupe sans attribution');
  result.push('<div class="interview-dialogue" data-interview-verified="dembauche-v2-2">');seen++;
  for(const voice of spec){
   const line=blocks[i++];if(!line?.startsWith('— ')||!names[voice])throw new Error('Gérard Dembauche V2.2 : réplique non concordante');
   result.push('<div class="interview-turn interview-'+(voice==='J'?'question':'answer')+'"><span class="interview-speaker">'+names[voice]+'</span><div class="interview-words"><p class="dembauche-dialogue-line">'+escapeText(line.slice(2))+'</p></div></div>');turns++;
  }
  if(blocks[i]?.startsWith('— '))throw new Error('Gérard Dembauche V2.2 : groupe incomplet');
  result.push('</div>');
 }
 if(turns!==113||headings!==5||seen!==15)throw new Error('Gérard Dembauche V2.2 : structure non conforme');
 return result.join('\n');
}
