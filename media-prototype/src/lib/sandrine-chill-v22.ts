// V2.2 — texte intégral et attribution des répliques explicites.
const groups: Record<number,string[]> = {
  "3": [
    "Sandrine Chill"
  ],
  "8": [
    "Sandrine Chill"
  ],
  "10": [
    "Sandrine Chill"
  ],
  "18": [
    "Julien Kili",
    "Sandrine Chill",
    "Julien Kili"
  ],
  "33": [
    "Lola Genzed"
  ],
  "37": [
    "Sandrine Chill",
    "Julien Kili",
    "Sandrine Chill"
  ],
  "45": [
    "Julien Kili"
  ],
  "65": [
    "Sandrine Chill"
  ]
};
const escapeText=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
export function renderSandrineChillV22(body:string):string {
 const blocks=body.replace(/\r\n/g,'\n').trim().split(/\n[ \t]*\n+/).map(s=>s.trim()).filter(Boolean);
 const exact=blocks.join('\n\n');let h=2166136261>>>0;
 for(let i=0;i<exact.length;i++)h=Math.imul(h^exact.charCodeAt(i),16777619)>>>0;
 if(h.toString(16).padStart(8,'0')!=='c0e513ae')throw new Error('Sandrine Chill / Lola V2.2 : empreinte différente de Drive');
 const result:string[]=[];let headings=0,turns=0,seen=0;
 for(let i=0;i<blocks.length;){
  const b=blocks[i];
  if(b.startsWith('## ')){result.push('<h2>'+escapeText(b.slice(3))+'</h2>');headings++;i++;continue;}
  if(!b.startsWith('— ')){result.push('<p'+(b==='Par Lola Genzed'?' class="interview-byline"':'')+'>'+escapeText(b)+'</p>');i++;continue;}
  const spec=groups[i];if(!spec)throw new Error('Sandrine Chill / Lola V2.2 : groupe sans attribution');
  result.push('<div class="fiction-dialogue" data-dialogue-verified="sandrine-chill-v2-2" role="group" aria-label="Dialogue">');seen++;
  for(const voice of spec){
   const line=blocks[i++];if(!line?.startsWith('— '))throw new Error('Sandrine Chill / Lola V2.2 : réplique non concordante');
   result.push('<div class="fiction-dialogue-turn"><span class="fiction-dialogue-speaker">'+escapeText(voice)+'</span><p class="fiction-dialogue-line">'+escapeText(line)+'</p></div>');turns++;
  }
  if(blocks[i]?.startsWith('— '))throw new Error('Sandrine Chill / Lola V2.2 : groupe incomplet');
  result.push('</div>');
 }
 if(turns!==12||headings!==5||seen!==8)throw new Error('Sandrine Chill / Lola V2.2 : structure non conforme');
 return result.join('\n');
}

// V1.0 courte — texte intégral et attribution des répliques explicites.
const shortGroups: Record<number,string[]> = {
  "1": [
    "Véronique Alachaine",
    "Sandrine Chill"
  ],
  "5": [
    "Sandrine Chill"
  ],
  "7": [
    "Sandrine Chill"
  ],
  "13": [
    "Sandrine Chill",
    "Julien Kili",
    "Sandrine Chill",
    "Julien Kili"
  ],
  "26": [
    "Lola Genzed"
  ],
  "30": [
    "Sandrine Chill",
    "Julien Kili",
    "Sandrine Chill"
  ],
  "37": [
    "Véronique Alachaine",
    "Julien Kili"
  ],
  "54": [
    "Sandrine Chill"
  ]
};
export function renderSandrineChillV22Short(body:string):string {
 const blocks=body.replace(/\r\n/g,'\n').trim().split(/\n[ \t]*\n+/).map(s=>s.trim()).filter(Boolean);
 const exact=blocks.join('\n\n');let h=2166136261>>>0;
 for(let i=0;i<exact.length;i++)h=Math.imul(h^exact.charCodeAt(i),16777619)>>>0;
 if(h.toString(16).padStart(8,'0')!=='775cf285')throw new Error('Sandrine Chill / Lola V1.0 courte : empreinte différente de Drive');
 const result:string[]=[];let headings=0,turns=0,seen=0;
 for(let i=0;i<blocks.length;){
  const b=blocks[i];
  if(b.startsWith('## ')){result.push('<h2>'+escapeText(b.slice(3))+'</h2>');headings++;i++;continue;}
  if(!b.startsWith('— ')){result.push('<p'+(b==='Par Lola Genzed'?' class="interview-byline"':'')+'>'+escapeText(b)+'</p>');i++;continue;}
  const spec=shortGroups[i];if(!spec)throw new Error('Sandrine Chill / Lola V1.0 courte : groupe sans attribution');
  result.push('<div class="fiction-dialogue" data-dialogue-verified="sandrine-chill-v1-0" role="group" aria-label="Dialogue">');seen++;
  for(const voice of spec){
   const line=blocks[i++];if(!line?.startsWith('— '))throw new Error('Sandrine Chill / Lola V1.0 courte : réplique non concordante');
   result.push('<div class="fiction-dialogue-turn"><span class="fiction-dialogue-speaker">'+escapeText(voice)+'</span><p class="fiction-dialogue-line">'+escapeText(line)+'</p></div>');turns++;
  }
  if(blocks[i]?.startsWith('— '))throw new Error('Sandrine Chill / Lola V1.0 courte : groupe incomplet');
  result.push('</div>');
 }
 if(turns!==15||headings!==5||seen!==8)throw new Error('Sandrine Chill / Lola V1.0 courte : structure non conforme');
 return result.join('\n');
}
