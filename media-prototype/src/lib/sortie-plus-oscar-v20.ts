// V2.0 — texte intégral et attribution des répliques explicites.
const groups: Record<number,string[]> = {
  "4": [
    "Mathieu Losteau"
  ],
  "11": [
    "Mathieu Losteau"
  ],
  "16": [
    "Mathieu Losteau"
  ],
  "22": [
    "Mathieu Losteau"
  ],
  "37": [
    "Mathieu Losteau"
  ],
  "40": [
    "Oscar Sansfroid",
    "Bernard"
  ],
  "44": [
    "Bernard"
  ],
  "49": [
    "Bernard",
    "Mathieu Losteau",
    "Bernard",
    "Mathieu Losteau"
  ],
  "54": [
    "Bernard"
  ],
  "60": [
    "Nadia Ralbol"
  ],
  "63": [
    "Nadia Ralbol"
  ],
  "65": [
    "Nadia Ralbol"
  ],
  "70": [
    "Mathieu Losteau",
    "Nadia Ralbol",
    "Mathieu Losteau",
    "Nadia Ralbol"
  ],
  "78": [
    "Mathieu Losteau",
    "Nadia Ralbol"
  ],
  "87": [
    "Nadia Ralbol",
    "Mathieu Losteau"
  ],
  "96": [
    "Bernard"
  ],
  "98": [
    "Bernard"
  ],
  "103": [
    "Nadia Ralbol",
    "Mathieu Losteau",
    "Nadia Ralbol",
    "Mathieu Losteau"
  ],
  "110": [
    "Mathieu Losteau",
    "Nadia Ralbol"
  ]
};
const isDialogue=(s:string|undefined)=>typeof s==='string'&&/^(«|— )/.test(s);
const escapeText=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
export function renderSortiePlusV20(body:string):string {
 const blocks=body.replace(/\r\n/g,'\n').trim().split(/\n[ \t]*\n+/).map(s=>s.trim()).filter(Boolean);
 const exact=blocks.join('\n\n');let h=2166136261>>>0;
 for(let i=0;i<exact.length;i++)h=Math.imul(h^exact.charCodeAt(i),16777619)>>>0;
 if(h.toString(16).padStart(8,'0')!=='e102e2b6')throw new Error('Sortie Plus / Oscar V2.0 : empreinte différente de Drive');
 const result:string[]=[];let headings=0,turns=0,seen=0;
 for(let i=0;i<blocks.length;){
  const b=blocks[i];
  if(b.startsWith('## ')){result.push('<h2>'+escapeText(b.slice(3))+'</h2>');headings++;i++;continue;}
  if(!isDialogue(b)){result.push('<p'+(b==='Par Oscar Sansfroid'?' class="interview-byline"':'')+'>'+escapeText(b)+'</p>');i++;continue;}
  const spec=groups[i];if(!spec)throw new Error('Sortie Plus / Oscar V2.0 : groupe sans attribution');
  result.push('<div class="fiction-dialogue" data-dialogue-verified="sortie-plus-oscar-v2-0" role="group" aria-label="Dialogue">');seen++;
  for(const voice of spec){
   const line=blocks[i++];if(!isDialogue(line))throw new Error('Sortie Plus / Oscar V2.0 : réplique non concordante');
   result.push('<div class="fiction-dialogue-turn"><span class="fiction-dialogue-speaker">'+escapeText(voice)+'</span><p class="fiction-dialogue-line">'+escapeText(line)+'</p></div>');turns++;
  }
  if(isDialogue(blocks[i]))throw new Error('Sortie Plus / Oscar V2.0 : groupe incomplet');
  result.push('</div>');
 }
 if(turns!==32||headings!==5||seen!==19)throw new Error('Sortie Plus / Oscar V2.0 : structure non conforme');
 return result.join('\n');
}
