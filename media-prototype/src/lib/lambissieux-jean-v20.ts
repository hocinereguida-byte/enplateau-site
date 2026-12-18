// V1.0 — attribution revue réplique par réplique ; jamais d'alternance automatique.
const groups: Record<number,string> = {
  "2": "JAJ",
  "6": "JAJA",
  "11": "JAJ",
  "16": "JBJBJB",
  "23": "JB",
  "26": "JB",
  "30": "C",
  "33": "JC",
  "37": "JDD",
  "42": "EDE",
  "46": "JD",
  "51": "E",
  "53": "E",
  "56": "J",
  "58": "JC",
  "62": "JC",
  "65": "JC",
  "68": "JCJCJAJ",
  "76": "JAJA",
  "85": "JAJA",
  "91": "JAJAJA",
  "98": "E",
  "100": "JC",
  "103": "JAJA",
  "108": "J"
};
const names: Record<string,string> = {"J":"Jean Toksik","A":"Arnaud Lambissieux","B":"Julien Campagnol","C":"Matthieu Chouyastress","D":"Claire Chaudevant","E":"Lin Xiaoyu"};
const escapeText=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
export function renderLambissieuxV20Interview(body:string):string {
 const blocks=body.replace(/\r\n/g,'\n').trim().split(/\n[ \t]*\n+/).map(s=>s.trim()).filter(Boolean);
 const exact=blocks.join('\n\n');let h=2166136261>>>0;
 for(let i=0;i<exact.length;i++)h=Math.imul(h^exact.charCodeAt(i),16777619)>>>0;
 if(h.toString(16).padStart(8,'0')!=='6aeba0ca')throw new Error('Arnaud Lambissieux V1.0 Jean : empreinte différente du manuscrit final Drive');
 const result:string[]=[];let turns=0,headings=0,seen=0;
 for(let i=0;i<blocks.length;){
  const b=blocks[i];
  if(b.startsWith('## ')){result.push('<h2>'+escapeText(b.slice(3))+'</h2>');headings++;i++;continue;}
  if(!b.startsWith('— ')){result.push('<p'+(b==='Par Jean Toksik'?' class="interview-byline"':'')+'>'+escapeText(b)+'</p>');i++;continue;}
  const spec=groups[i];if(!spec)throw new Error('Arnaud Lambissieux V1.0 : groupe sans attribution');
  result.push('<div class="interview-dialogue" data-interview-verified="lambissieux-v2-0">');seen++;
  for(const voice of spec){
   const line=blocks[i++];if(!line?.startsWith('— ')||!names[voice])throw new Error('Arnaud Lambissieux V1.0 : réplique non concordante');
   result.push('<div class="interview-turn interview-'+(voice==='J'?'question':'answer')+'"><span class="interview-speaker">'+names[voice]+'</span><div class="interview-words"><p class="lambissieux-dialogue-line">'+escapeText(line.slice(2))+'</p></div></div>');turns++;
  }
  if(blocks[i]?.startsWith('— '))throw new Error('Arnaud Lambissieux V1.0 : groupe incomplet');
  result.push('</div>');
 }
 if(turns!==69||headings!==5||seen!==25)throw new Error('Arnaud Lambissieux V1.0 : structure non conforme');
 return result.join('\n');
}
