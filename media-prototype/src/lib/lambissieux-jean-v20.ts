// V2.0 — attribution revue réplique par réplique ; jamais d'alternance automatique.
const groups: Record<number,string> = {
  "2": "JAJ",
  "6": "JAJA",
  "11": "JAJ",
  "17": "JUJUJU",
  "24": "UJU",
  "28": "JU",
  "33": "M",
  "36": "JM",
  "41": "JCJC",
  "47": "LCL",
  "51": "JC",
  "56": "L",
  "58": "L",
  "62": "J",
  "64": "JM",
  "68": "JM",
  "71": "JM",
  "74": "JMJMJAJ",
  "82": "JAJA",
  "92": "JAJA",
  "98": "JAJAJA",
  "105": "L",
  "107": "JM",
  "110": "JAJA",
  "115": "J"
};
const names: Record<string,string> = {"J":"Jean Toksik","A":"Arnaud Lambissieux","U":"Julien Campagnol","M":"Matthieu Chouyastress","C":"Claire Chaudevant","L":"Lin Xiaoyu"};
const escapeText=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
export function renderLambissieuxV20Interview(body:string):string {
 const blocks=body.replace(/\r\n/g,'\n').trim().split(/\n[ \t]*\n+/).map(s=>s.trim()).filter(Boolean);
 const exact=blocks.join('\n\n');let h=2166136261>>>0;
 for(let i=0;i<exact.length;i++)h=Math.imul(h^exact.charCodeAt(i),16777619)>>>0;
 if(h.toString(16).padStart(8,'0')!=='2d1cf19d')throw new Error('Arnaud Lambissieux V2.0 Jean : empreinte différente du manuscrit final Drive');
 const result:string[]=[];let turns=0,headings=0,seen=0;
 for(let i=0;i<blocks.length;){
  const b=blocks[i];
  if(b.startsWith('## ')){result.push('<h2>'+escapeText(b.slice(3))+'</h2>');headings++;i++;continue;}
  if(!b.startsWith('— ')){result.push('<p'+(b==='Par Jean Toksik'?' class="interview-byline"':'')+'>'+escapeText(b)+'</p>');i++;continue;}
  const spec=groups[i];if(!spec)throw new Error('Arnaud Lambissieux V2.0 : groupe sans attribution');
  result.push('<div class="interview-dialogue" data-interview-verified="lambissieux-v2-0">');seen++;
  for(const voice of spec){
   const line=blocks[i++];if(!line?.startsWith('— ')||!names[voice])throw new Error('Arnaud Lambissieux V2.0 : réplique non concordante');
   result.push('<div class="interview-turn interview-'+(voice==='J'?'question':'answer')+'"><span class="interview-speaker">'+names[voice]+'</span><div class="interview-words"><p class="lambissieux-dialogue-line">'+escapeText(line.slice(2))+'</p></div></div>');turns++;
  }
  if(blocks[i]?.startsWith('— '))throw new Error('Arnaud Lambissieux V2.0 : groupe incomplet');
  result.push('</div>');
 }
 if(turns!==71||headings!==5||seen!==25)throw new Error('Arnaud Lambissieux V2.0 : structure non conforme');
 return result.join('\n');
}
