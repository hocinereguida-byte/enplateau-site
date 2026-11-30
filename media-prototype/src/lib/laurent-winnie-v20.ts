// V2.0 — attribution revue des 232 répliques ; pas d'alternance automatique.
const groups: Record<number,string> = {
  "1": "WLW",
  "5": "L",
  "7": "W",
  "9": "WLWLWLWLWL",
  "20": "W",
  "22": "WLWLWLWLW",
  "32": "WLWLWLWLWLWLWLWLWLWLWLWL",
  "57": "WLWLWLWL",
  "66": "WLWLW",
  "72": "WLWLWLWLWLWLWLWLWLDWDWDWDW",
  "99": "LWLWLWLWLWLWLWLWLWL",
  "119": "LWLWLWLW",
  "128": "W",
  "130": "WLWLWLWLWLWLWLW",
  "146": "WLWLWLWLWLWLWLWLWLWL",
  "167": "W",
  "169": "WL",
  "172": "WL",
  "175": "WL",
  "178": "W",
  "180": "WLWLWL",
  "187": "WLWL",
  "192": "DWDWD",
  "198": "WLW",
  "202": "W",
  "204": "WLWLWLWLWLWLWLWLWLWLWLWLWLW",
  "232": "W",
  "234": "D",
  "236": "W",
  "238": "WDWLWLWLWLWLW",
  "252": "WDWD",
  "257": "W",
  "259": "L",
  "261": "WLWL",
  "266": "W"
};
const names: Record<string,string> = {W:'Winnie Bouba',L:'Laurent Dafdaf',D:'Dylan Raccord'};
const escapeText=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
export function renderLaurentWinnieV20(body:string):string {
 const blocks=body.replace(/\r\n/g,'\n').trim().split(/\n[ \t]*\n+/).map(s=>s.trim()).filter(Boolean);
 const exact=blocks.join('\n\n');let h=2166136261>>>0;
 for(let i=0;i<exact.length;i++)h=Math.imul(h^exact.charCodeAt(i),16777619)>>>0;
 if(h.toString(16).padStart(8,'0')!=='50ff61d9')throw new Error('Laurent Winnie V2.0 : empreinte différente de Drive');
 const result:string[]=[];let headings=0,turns=0,stages=0,seen=0;
 for(let i=0;i<blocks.length;){
  const b=blocks[i];
  if(b.startsWith('## ')){result.push('<h2>'+escapeText(b.slice(3))+'</h2>');headings++;i++;continue;}
  if(/^\(.*\)$/.test(b)){result.push('<p class="winnie-stage"><em>'+escapeText(b)+'</em></p>');stages++;i++;continue;}
  if(!/^(— |(?:Winnie|Dylan|Laurent) — )/.test(b)){result.push('<p'+(b==='Par Winnie Bouba'?' class="interview-byline"':'')+'>'+escapeText(b)+'</p>');i++;continue;}
  const spec=groups[i];if(!spec)throw new Error('Laurent Winnie V2.0 : groupe sans attribution');
  result.push('<div class="interview-dialogue" data-interview-verified="laurent-winnie-v2-0">');seen++;
  for(const voice of spec){
   const line=blocks[i++];const prefix=line?.match(/^(— |(?:Winnie|Dylan|Laurent) — )/)?.[0];if(!prefix||!names[voice])throw new Error('Laurent Winnie V2.0 : réplique non concordante');
   result.push('<div class="interview-turn interview-'+(voice==='W'?'question':'answer')+'"><span class="interview-speaker">'+names[voice]+'</span><div class="interview-words"><p class="winnie-dialogue-line" data-source-prefix="'+escapeText(prefix)+'">'+escapeText(line.slice(prefix.length))+'</p></div></div>');turns++;
  }
  if(/^(— |(?:Winnie|Dylan|Laurent) — )/.test(blocks[i]??''))throw new Error('Laurent Winnie V2.0 : groupe incomplet');
  result.push('</div>');
 }
 if(turns!==232||headings!==6||stages!==28||seen!==35)throw new Error('Laurent Winnie V2.0 : structure non conforme');
 return result.join('\n');
}
