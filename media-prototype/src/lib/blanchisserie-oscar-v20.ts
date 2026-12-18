// V2.0 — texte intégral et attribution des répliques explicites.
const groups: Record<number,string[]> = {
  "3": [
    "Myriam Rattrape",
    "Cédric Plidrap"
  ],
  "11": [
    "Oscar Sansfroid"
  ],
  "23": [
    "Oscar Sansfroid"
  ],
  "27": [
    "Élodie Ventile"
  ],
  "29": [
    "Oscar Sansfroid"
  ],
  "38": [
    "Pascal Coupecourt",
    "Le responsable de la recyclerie"
  ],
  "42": [
    "Le responsable du conditionnement"
  ],
  "45": [
    "Sylvie Tientbon"
  ],
  "47": [
    "Pascal Coupecourt"
  ],
  "52": [
    "Sylvie Tientbon",
    "Cédric Plidrap"
  ],
  "62": [
    "Sylvie Tientbon",
    "Élodie Ventile"
  ],
  "65": [
    "Oscar Sansfroid",
    "Élodie Ventile"
  ],
  "82": [
    "Sylvie Tientbon",
    "Oscar Sansfroid",
    "Sylvie Tientbon"
  ]
};
const escapeText=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
export function renderBlanchisserieV20(body:string):string {
 const blocks=body.replace(/\r\n/g,'\n').trim().split(/\n[ \t]*\n+/).map(s=>s.trim()).filter(Boolean);
 const exact=blocks.join('\n\n');let h=2166136261>>>0;
 for(let i=0;i<exact.length;i++)h=Math.imul(h^exact.charCodeAt(i),16777619)>>>0;
 if(h.toString(16).padStart(8,'0')!=='d85dfabd')throw new Error('Blanchisserie / Oscar V2.0 : empreinte différente de Drive');
 const result:string[]=[];let headings=0,turns=0,seen=0;
 for(let i=0;i<blocks.length;){
  const b=blocks[i];
  if(b.startsWith('## ')){result.push('<h2>'+escapeText(b.slice(3))+'</h2>');headings++;i++;continue;}
  if(!b.startsWith('— ')){result.push('<p'+(b==='Par Oscar Sansfroid'?' class="interview-byline"':'')+'>'+escapeText(b)+'</p>');i++;continue;}
  const spec=groups[i];if(!spec)throw new Error('Blanchisserie / Oscar V2.0 : groupe sans attribution');
  result.push('<div class="fiction-dialogue" data-dialogue-verified="blanchisserie-oscar-v2-0" role="group" aria-label="Dialogue">');seen++;
  for(const voice of spec){
   const line=blocks[i++];if(!line?.startsWith('— '))throw new Error('Blanchisserie / Oscar V2.0 : réplique non concordante');
   result.push('<div class="fiction-dialogue-turn"><span class="fiction-dialogue-speaker">'+escapeText(voice)+'</span><p class="fiction-dialogue-line">'+escapeText(line)+'</p></div>');turns++;
  }
  if(blocks[i]?.startsWith('— '))throw new Error('Blanchisserie / Oscar V2.0 : groupe incomplet');
  result.push('</div>');
 }
 if(turns!==20||headings!==5||seen!==13)throw new Error('Blanchisserie / Oscar V2.0 : structure non conforme');
 return result.join('\n');
}

// V1.0 courte — texte intégral et attribution des répliques explicites.
const shortGroups: Record<number,string[]> = {
  "2": [
    "Myriam Rattrape",
    "Cédric Plidrap"
  ],
  "6": [
    "Oscar Sansfroid"
  ],
  "14": [
    "Oscar Sansfroid"
  ],
  "17": [
    "Élodie Ventile"
  ],
  "19": [
    "Oscar Sansfroid"
  ],
  "27": [
    "Pascal Coupecourt",
    "Le responsable de la recyclerie"
  ],
  "30": [
    "Pascal Coupecourt",
    "Le responsable du conditionnement"
  ],
  "34": [
    "Pascal Coupecourt"
  ],
  "42": [
    "Sylvie Tientbon",
    "Élodie Ventile"
  ],
  "54": [
    "Oscar Sansfroid",
    "Sylvie Tientbon",
    "Oscar Sansfroid",
    "Sylvie Tientbon"
  ]
};
export function renderBlanchisserieV20Short(body:string):string {
 const blocks=body.replace(/\r\n/g,'\n').trim().split(/\n[ \t]*\n+/).map(s=>s.trim()).filter(Boolean);
 const exact=blocks.join('\n\n');let h=2166136261>>>0;
 for(let i=0;i<exact.length;i++)h=Math.imul(h^exact.charCodeAt(i),16777619)>>>0;
 if(h.toString(16).padStart(8,'0')!=='af350cd1')throw new Error('Blanchisserie / Oscar V1.0 courte : empreinte différente de Drive');
 const result:string[]=[];let headings=0,turns=0,seen=0;
 for(let i=0;i<blocks.length;){
  const b=blocks[i];
  if(b.startsWith('## ')){result.push('<h2>'+escapeText(b.slice(3))+'</h2>');headings++;i++;continue;}
  if(!b.startsWith('— ')){result.push('<p'+(b==='Par Oscar Sansfroid'?' class="interview-byline"':'')+'>'+escapeText(b)+'</p>');i++;continue;}
  const spec=shortGroups[i];if(!spec)throw new Error('Blanchisserie / Oscar V1.0 courte : groupe sans attribution');
  result.push('<div class="fiction-dialogue" data-dialogue-verified="blanchisserie-oscar-v1-0" role="group" aria-label="Dialogue">');seen++;
  for(const voice of spec){
   const line=blocks[i++];if(!line?.startsWith('— '))throw new Error('Blanchisserie / Oscar V1.0 courte : réplique non concordante');
   result.push('<div class="fiction-dialogue-turn"><span class="fiction-dialogue-speaker">'+escapeText(voice)+'</span><p class="fiction-dialogue-line">'+escapeText(line)+'</p></div>');turns++;
  }
  if(blocks[i]?.startsWith('— '))throw new Error('Blanchisserie / Oscar V1.0 courte : groupe incomplet');
  result.push('</div>');
 }
 if(turns!==17||headings!==5||seen!==10)throw new Error('Blanchisserie / Oscar V1.0 courte : structure non conforme');
 return result.join('\n');
}
