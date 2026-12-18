// V2.1 — texte intégral et attribution des répliques explicites.
const groups: Record<number,string[]> = {
  "10": [
    "Gérard Messie",
    "Patrick Lacourge",
    "Gérard Messie"
  ],
  "16": [
    "Patrick Lacourge"
  ],
  "25": [
    "Éric Fovert"
  ],
  "31": [
    "Thierry Chmonfils",
    "Bruno Spiaggia",
    "Thierry Chmonfils"
  ],
  "35": [
    "Karine Cash"
  ],
  "39": [
    "Gérard Messie",
    "Alain Concret"
  ],
  "42": [
    "Gérard Messie",
    "Alain Concret"
  ],
  "49": [
    "Thierry Chmonfils",
    "Patrick Lacourge"
  ],
  "52": [
    "Gérard Messie",
    "Karine Cash"
  ],
  "63": [
    "Gérard Messie"
  ],
  "79": [
    "Patrick Lacourge"
  ]
};
const escapeText=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
export function renderGerardMessieV21(body:string):string {
 const blocks=body.replace(/\r\n/g,'\n').trim().split(/\n[ \t]*\n+/).map(s=>s.trim()).filter(Boolean);
 const exact=blocks.join('\n\n');let h=2166136261>>>0;
 for(let i=0;i<exact.length;i++)h=Math.imul(h^exact.charCodeAt(i),16777619)>>>0;
 if(h.toString(16).padStart(8,'0')!=='8c3c008a')throw new Error('Gérard Messie / Thierry V2.1 : empreinte différente de Drive');
 const result:string[]=[];let headings=0,turns=0,seen=0;
 for(let i=0;i<blocks.length;){
  const b=blocks[i];
  if(b.startsWith('## ')){result.push('<h2>'+escapeText(b.slice(3))+'</h2>');headings++;i++;continue;}
  if(!b.startsWith('— ')){result.push('<p'+(b==='Par Thierry Chmonfils'?' class="interview-byline"':'')+'>'+escapeText(b)+'</p>');i++;continue;}
  const spec=groups[i];if(!spec)throw new Error('Gérard Messie / Thierry V2.1 : groupe sans attribution');
  result.push('<div class="fiction-dialogue" data-dialogue-verified="gerard-messie-v2-1" role="group" aria-label="Dialogue">');seen++;
  for(const voice of spec){
   const line=blocks[i++];if(!line?.startsWith('— '))throw new Error('Gérard Messie / Thierry V2.1 : réplique non concordante');
   result.push('<div class="fiction-dialogue-turn"><span class="fiction-dialogue-speaker">'+escapeText(voice)+'</span><p class="fiction-dialogue-line">'+escapeText(line)+'</p></div>');turns++;
  }
  if(blocks[i]?.startsWith('— '))throw new Error('Gérard Messie / Thierry V2.1 : groupe incomplet');
  result.push('</div>');
 }
 if(turns!==19||headings!==5||seen!==11)throw new Error('Gérard Messie / Thierry V2.1 : structure non conforme');
 return result.join('\n');
}

// V1.0 courte — texte intégral et attribution des répliques explicites.
const shortGroups: Record<number,string[]> = {
  "7": [
    "Gérard Messie",
    "Patrick Lacourge",
    "Gérard Messie"
  ],
  "13": [
    "Patrick Lacourge"
  ],
  "22": [
    "Bruno Spiaggia",
    "Thierry Chmonfils",
    "Bruno Spiaggia",
    "Thierry Chmonfils"
  ],
  "27": [
    "Karine Cash"
  ],
  "31": [
    "Gérard Messie",
    "Alain Concret"
  ],
  "34": [
    "Gérard Messie",
    "Alain Concret"
  ],
  "39": [
    "Patrick Lacourge",
    "Thierry Chmonfils",
    "Patrick Lacourge"
  ],
  "43": [
    "Karine Cash"
  ],
  "47": [
    "Gérard Messie",
    "Karine Cash"
  ],
  "57": [
    "Patrick Lacourge"
  ]
};
export function renderGerardMessieV21Short(body:string):string {
 const blocks=body.replace(/\r\n/g,'\n').trim().split(/\n[ \t]*\n+/).map(s=>s.trim()).filter(Boolean);
 const exact=blocks.join('\n\n');let h=2166136261>>>0;
 for(let i=0;i<exact.length;i++)h=Math.imul(h^exact.charCodeAt(i),16777619)>>>0;
 if(h.toString(16).padStart(8,'0')!=='a2c6006f')throw new Error('Gérard Messie / Thierry V1.0 courte : empreinte différente de Drive');
 const result:string[]=[];let headings=0,turns=0,seen=0;
 for(let i=0;i<blocks.length;){
  const b=blocks[i];
  if(b.startsWith('## ')){result.push('<h2>'+escapeText(b.slice(3))+'</h2>');headings++;i++;continue;}
  if(!b.startsWith('— ')){result.push('<p'+(b==='Par Thierry Chmonfils'?' class="interview-byline"':'')+'>'+escapeText(b)+'</p>');i++;continue;}
  const spec=shortGroups[i];if(!spec)throw new Error('Gérard Messie / Thierry V1.0 courte : groupe sans attribution');
  result.push('<div class="fiction-dialogue" data-dialogue-verified="gerard-messie-v1-0" role="group" aria-label="Dialogue">');seen++;
  for(const voice of spec){
   const line=blocks[i++];if(!line?.startsWith('— '))throw new Error('Gérard Messie / Thierry V1.0 courte : réplique non concordante');
   result.push('<div class="fiction-dialogue-turn"><span class="fiction-dialogue-speaker">'+escapeText(voice)+'</span><p class="fiction-dialogue-line">'+escapeText(line)+'</p></div>');turns++;
  }
  if(blocks[i]?.startsWith('— '))throw new Error('Gérard Messie / Thierry V1.0 courte : groupe incomplet');
  result.push('</div>');
 }
 if(turns!==20||headings!==5||seen!==10)throw new Error('Gérard Messie / Thierry V1.0 courte : structure non conforme');
 return result.join('\n');
}
