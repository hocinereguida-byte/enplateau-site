// V2.1 — attribution revue réplique par réplique ; jamais d'alternance automatique.
const groups: Record<number,string> = {
  "1": "JEJ",
  "5": "EJ",
  "9": "JEJEJE",
  "16": "JEJEJ",
  "24": "JEJJEJ",
  "32": "JEJ",
  "36": "EJEJ",
  "41": "E",
  "43": "JEJEJJEJEJ",
  "54": "EJEJEJ",
  "62": "EJEJE",
  "68": "JEJEJ",
  "74": "JEJE",
  "79": "JEJEJEJEJJEJEJE",
  "95": "JEJEJEJEJE"
};
const names: Record<string,string> = {"J":"Jean Toksik","E":"Étienne Poindebase"};
const escapeText=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
export function renderPoindebaseV21Interview(body:string):string {
 const blocks=body.replace(/\r\n/g,'\n').trim().split(/\n[ \t]*\n+/).map(s=>s.trim()).filter(Boolean);
 const exact=blocks.join('\n\n');let h=2166136261>>>0;
 for(let i=0;i<exact.length;i++)h=Math.imul(h^exact.charCodeAt(i),16777619)>>>0;
 if(h.toString(16).padStart(8,'0')!=='dd4f82d6')throw new Error('Étienne Poindebase V2.1 Jean : empreinte différente du manuscrit final Drive');
 const result:string[]=[];let turns=0,headings=0,seen=0;
 for(let i=0;i<blocks.length;){
  const b=blocks[i];
  if(b.startsWith('## ')){result.push('<h2>'+escapeText(b.slice(3))+'</h2>');headings++;i++;continue;}
  if(!b.startsWith('— ')){result.push('<p'+(b==='Par Jean Toksik'?' class="interview-byline"':'')+'>'+escapeText(b)+'</p>');i++;continue;}
  const spec=groups[i];if(!spec)throw new Error('Étienne Poindebase V2.1 : groupe sans attribution');
  result.push('<div class="interview-dialogue" data-interview-verified="poindebase-v2-1">');seen++;
  for(const voice of spec){
   const line=blocks[i++];if(!line?.startsWith('— ')||!names[voice])throw new Error('Étienne Poindebase V2.1 : réplique non concordante');
   result.push('<div class="interview-turn interview-'+(voice==='J'?'question':'answer')+'"><span class="interview-speaker">'+names[voice]+'</span><div class="interview-words"><p class="poindebase-dialogue-line">'+escapeText(line.slice(2))+'</p></div></div>');turns++;
  }
  if(blocks[i]?.startsWith('— '))throw new Error('Étienne Poindebase V2.1 : groupe incomplet');
  result.push('</div>');
 }
 if(turns!==85||headings!==5||seen!==15)throw new Error('Étienne Poindebase V2.1 : structure non conforme');
 return result.join('\n');
}
