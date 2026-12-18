// V2.1 — texte intégral et attribution des répliques explicites.
const groups: Record<number,string[]> = {
  "1": [
    "Stéphane Bledur"
  ],
  "3": [
    "Stéphane Bledur",
    "Thierry Chmonfils",
    "Stéphane Bledur"
  ],
  "8": [
    "Thierry Chmonfils",
    "Manon"
  ],
  "15": [
    "Thierry Chmonfils"
  ],
  "19": [
    "Thierry Chmonfils"
  ],
  "23": [
    "Stéphane Bledur",
    "Arthur Recelle",
    "Stéphane Bledur",
    "Arthur Recelle"
  ],
  "29": [
    "Stéphane Bledur",
    "Arthur Recelle",
    "Stéphane Bledur",
    "Arthur Recelle"
  ],
  "36": [
    "Manon"
  ],
  "42": [
    "Thierry Chmonfils"
  ],
  "45": [
    "Stéphane Bledur",
    "Manon"
  ],
  "49": [
    "Thierry Chmonfils",
    "Manon"
  ],
  "55": [
    "Manon"
  ],
  "58": [
    "Nathalie"
  ],
  "65": [
    "Stéphane Bledur"
  ],
  "67": [
    "Michel"
  ],
  "70": [
    "Michel"
  ]
};
const escapeText=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
export function renderBledurV21(body:string):string {
 const blocks=body.replace(/\r\n/g,'\n').trim().split(/\n[ \t]*\n+/).map(s=>s.trim()).filter(Boolean);
 const exact=blocks.join('\n\n');let h=2166136261>>>0;
 for(let i=0;i<exact.length;i++)h=Math.imul(h^exact.charCodeAt(i),16777619)>>>0;
 if(h.toString(16).padStart(8,'0')!=='7ab45770')throw new Error('Stéphane Bledur / Thierry V2.1 : empreinte différente de Drive');
 const result:string[]=[];let headings=0,turns=0,seen=0;
 for(let i=0;i<blocks.length;){
  const b=blocks[i];
  if(b.startsWith('## ')){result.push('<h2>'+escapeText(b.slice(3))+'</h2>');headings++;i++;continue;}
  if(!b.startsWith('— ')){result.push('<p'+(b==='Par Thierry Chmonfils'?' class="interview-byline"':'')+'>'+escapeText(b)+'</p>');i++;continue;}
  const spec=groups[i];if(!spec)throw new Error('Stéphane Bledur / Thierry V2.1 : groupe sans attribution');
  result.push('<div class="fiction-dialogue" data-dialogue-verified="bledur-thierry-v2-1" role="group" aria-label="Dialogue">');seen++;
  for(const voice of spec){
   const line=blocks[i++];if(!line?.startsWith('— '))throw new Error('Stéphane Bledur / Thierry V2.1 : réplique non concordante');
   result.push('<div class="fiction-dialogue-turn"><span class="fiction-dialogue-speaker">'+escapeText(voice)+'</span><p class="fiction-dialogue-line">'+escapeText(line)+'</p></div>');turns++;
  }
  if(blocks[i]?.startsWith('— '))throw new Error('Stéphane Bledur / Thierry V2.1 : groupe incomplet');
  result.push('</div>');
 }
 if(turns!==27||headings!==5||seen!==16)throw new Error('Stéphane Bledur / Thierry V2.1 : structure non conforme');
 return result.join('\n');
}

// V1.0 courte — texte intégral et attribution des répliques explicites.
const shortGroups: Record<number,string[]> = {
  "1": [
    "Stéphane Bledur",
    "Thierry Chmonfils",
    "Stéphane Bledur"
  ],
  "6": [
    "Thierry Chmonfils",
    "Manon"
  ],
  "13": [
    "Thierry Chmonfils"
  ],
  "17": [
    "Thierry Chmonfils"
  ],
  "20": [
    "Stéphane Bledur",
    "Arthur Recelle",
    "Stéphane Bledur",
    "Arthur Recelle"
  ],
  "25": [
    "Stéphane Bledur",
    "Arthur Recelle",
    "Stéphane Bledur",
    "Arthur Recelle"
  ],
  "31": [
    "Stéphane Bledur",
    "Manon"
  ],
  "37": [
    "Thierry Chmonfils"
  ],
  "40": [
    "Stéphane Bledur",
    "Manon"
  ],
  "44": [
    "Thierry Chmonfils",
    "Manon"
  ],
  "52": [
    "Nathalie"
  ],
  "58": [
    "Thierry Chmonfils"
  ],
  "61": [
    "Stéphane Bledur"
  ],
  "63": [
    "Michel"
  ],
  "66": [
    "Michel"
  ]
};
export function renderBledurV21Short(body:string):string {
 const blocks=body.replace(/\r\n/g,'\n').trim().split(/\n[ \t]*\n+/).map(s=>s.trim()).filter(Boolean);
 const exact=blocks.join('\n\n');let h=2166136261>>>0;
 for(let i=0;i<exact.length;i++)h=Math.imul(h^exact.charCodeAt(i),16777619)>>>0;
 if(h.toString(16).padStart(8,'0')!=='4aa94bc9')throw new Error('Stéphane Bledur / Thierry V1.0 courte : empreinte différente de Drive');
 const result:string[]=[];let headings=0,turns=0,seen=0;
 for(let i=0;i<blocks.length;){
  const b=blocks[i];
  if(b.startsWith('## ')){result.push('<h2>'+escapeText(b.slice(3))+'</h2>');headings++;i++;continue;}
  if(!b.startsWith('— ')){result.push('<p'+(b==='Par Thierry Chmonfils'?' class="interview-byline"':'')+'>'+escapeText(b)+'</p>');i++;continue;}
  const spec=shortGroups[i];if(!spec)throw new Error('Stéphane Bledur / Thierry V1.0 courte : groupe sans attribution');
  result.push('<div class="fiction-dialogue" data-dialogue-verified="bledur-thierry-v1-0" role="group" aria-label="Dialogue">');seen++;
  for(const voice of spec){
   const line=blocks[i++];if(!line?.startsWith('— '))throw new Error('Stéphane Bledur / Thierry V1.0 courte : réplique non concordante');
   result.push('<div class="fiction-dialogue-turn"><span class="fiction-dialogue-speaker">'+escapeText(voice)+'</span><p class="fiction-dialogue-line">'+escapeText(line)+'</p></div>');turns++;
  }
  if(blocks[i]?.startsWith('— '))throw new Error('Stéphane Bledur / Thierry V1.0 courte : groupe incomplet');
  result.push('</div>');
 }
 if(turns!==27||headings!==4||seen!==15)throw new Error('Stéphane Bledur / Thierry V1.0 courte : structure non conforme');
 return result.join('\n');
}
