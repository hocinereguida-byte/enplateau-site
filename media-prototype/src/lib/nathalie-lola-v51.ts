// V1.0 — intégrité du manuscrit et attribution des répliques explicites.
const groups: Record<number,string[]> = {
  "10": [
    "Vincent Tracker",
    "Nathalie",
    "Vincent Tracker"
  ],
  "17": [
    "Mina Mano"
  ],
  "19": [
    "Mina Mano"
  ],
  "22": [
    "Mina Mano"
  ],
  "28": [
    "Nathalie Solo"
  ],
  "30": [
    "Nathalie"
  ],
  "44": [
    "Tracker"
  ],
  "46": [
    "Nathalie",
    "Vincent Tracker"
  ],
  "50": [
    "Mina Mano"
  ],
  "54": [
    "Mina Mano"
  ]
};
const escapeText=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
export function renderNathalieLolaV51(body:string):string {
 const blocks=body.replace(/\r\n/g,'\n').trim().split(/\n[ \t]*\n+/).map(s=>s.trim()).filter(Boolean);
 const exact=blocks.join('\n\n');let h=2166136261>>>0;
 for(let i=0;i<exact.length;i++)h=Math.imul(h^exact.charCodeAt(i),16777619)>>>0;
 if(h.toString(16).padStart(8,'0')!=='f00e5a60')throw new Error('Nathalie Lola V1.0 : empreinte différente de Drive');
 const result:string[]=[];let headings=0,turns=0,seen=0;
 for(let i=0;i<blocks.length;){
  const b=blocks[i];
  if(b.startsWith('## ')){result.push('<h2>'+escapeText(b.slice(3))+'</h2>');headings++;i++;continue;}
  if(!b.startsWith('— ')){result.push('<p'+(b==='Par Lola Genzed'?' class="interview-byline"':'')+'>'+escapeText(b)+'</p>');i++;continue;}
  const spec=groups[i];if(!spec)throw new Error('Nathalie Lola V1.0 : groupe sans attribution');
  result.push('<div class="fiction-dialogue" data-dialogue-verified="nathalie-lola-v5-1" role="group" aria-label="Dialogue">');seen++;
  for(const voice of spec){
   const line=blocks[i++];if(!line?.startsWith('— '))throw new Error('Nathalie Lola V1.0 : réplique non concordante');
   result.push('<div class="fiction-dialogue-turn"><span class="fiction-dialogue-speaker">'+escapeText(voice)+'</span><p class="fiction-dialogue-line">'+escapeText(line)+'</p></div>');turns++;
  }
  if(blocks[i]?.startsWith('— '))throw new Error('Nathalie Lola V1.0 : groupe incomplet');
  result.push('</div>');
 }
 if(turns!==13||headings!==3||seen!==10)throw new Error('Nathalie Lola V1.0 : structure non conforme');
 return result.join('\n');
}
