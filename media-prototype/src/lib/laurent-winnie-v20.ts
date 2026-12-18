// V1.0 — attribution revue des 232 répliques ; pas d'alternance automatique.
const groups: Record<number,string> = {
  "1": "WLW",
  "5": "L",
  "7": "W",
  "9": "WLWLWLWLWLWLWLWLWL",
  "28": "WLWLWL",
  "35": "WLW",
  "39": "WLWLWLWLWLDWDWLWLWLWLWLWLWLWL",
  "69": "LWLWLW",
  "76": "WLWLWLWLWLWLW",
  "90": "WLWLWLWLWLWLWL",
  "105": "WL",
  "108": "WL",
  "111": "WL",
  "114": "WLWLWL",
  "121": "WLWLDWDWDWLW",
  "134": "W",
  "136": "WLWLWLWLWLWLWLWLWLW",
  "156": "W",
  "158": "D",
  "160": "WDWLWLWLWLW",
  "172": "WDW",
  "176": "LWLWL",
  "182": "W"
};
const names: Record<string,string> = {W:'Winnie Bouba',L:'Laurent Dafdaf',D:'Dylan Raccord'};
const escapeText=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
export function renderLaurentWinnieV20(body:string):string {
 const blocks=body.replace(/\r\n/g,'\n').trim().split(/\n[ \t]*\n+/).map(s=>s.trim()).filter(Boolean);
 const exact=blocks.join('\n\n');let h=2166136261>>>0;
 for(let i=0;i<exact.length;i++)h=Math.imul(h^exact.charCodeAt(i),16777619)>>>0;
 if(h.toString(16).padStart(8,'0')!=='e72bafb1')throw new Error('Laurent Winnie V1.0 : empreinte différente de Drive');
 const result:string[]=[];let headings=0,turns=0,stages=0,seen=0;
 for(let i=0;i<blocks.length;){
  const b=blocks[i];
  if(b.startsWith('## ')){result.push('<h2>'+escapeText(b.slice(3))+'</h2>');headings++;i++;continue;}
  if(/^\(.*\)$/.test(b)){result.push('<p class="winnie-stage"><em>'+escapeText(b)+'</em></p>');stages++;i++;continue;}
  if(!/^(— |(?:Winnie|Dylan|Laurent) — )/.test(b)){result.push('<p'+(b==='Par Winnie Bouba'?' class="interview-byline"':'')+'>'+escapeText(b)+'</p>');i++;continue;}
  const spec=groups[i];if(!spec)throw new Error('Laurent Winnie V1.0 : groupe sans attribution');
  result.push('<div class="interview-dialogue" data-interview-verified="laurent-winnie-v2-0">');seen++;
  for(const voice of spec){
   const line=blocks[i++];const prefix=line?.match(/^(— |(?:Winnie|Dylan|Laurent) — )/)?.[0];if(!prefix||!names[voice])throw new Error('Laurent Winnie V1.0 : réplique non concordante');
   result.push('<div class="interview-turn interview-'+(voice==='W'?'question':'answer')+'"><span class="interview-speaker">'+names[voice]+'</span><div class="interview-words"><p class="winnie-dialogue-line" data-source-prefix="'+escapeText(prefix)+'">'+escapeText(line.slice(prefix.length))+'</p></div></div>');turns++;
  }
  if(/^(— |(?:Winnie|Dylan|Laurent) — )/.test(blocks[i]??''))throw new Error('Laurent Winnie V1.0 : groupe incomplet');
  result.push('</div>');
 }
 if(turns!==160||headings!==6||stages!==16||seen!==23)throw new Error('Laurent Winnie V1.0 : structure non conforme');
 return result.join('\n');
}
