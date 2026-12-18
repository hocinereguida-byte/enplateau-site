// Attribution publique des répliques validées E07.6 ; aucun dossier d'audit embarqué.
export const petimplonSpeakers=Object.freeze({"1":"Lola Genzed","2":"Étienne Petimplon","3":"Lola Genzed","4":"Étienne Petimplon","5":"Lola Genzed","7":"Étienne Petimplon","12":"Lola Genzed","13":"Étienne Petimplon","16":"Étienne Petimplon","17":"Lola Genzed","18":"Étienne Petimplon","20":"Étienne Petimplon","23":"Étienne Petimplon","24":"Lola Genzed","25":"Étienne Petimplon","30":"Étienne Petimplon","31":"Nadia Angaj","32":"Étienne Petimplon","33":"Nadia Angaj","34":"Lola Genzed","36":"Lola Genzed","40":"Julien Fricomlère","42":"Lola Genzed","43":"Étienne Petimplon","48":"Lola Genzed","49":"Étienne Petimplon","54":"Nicolas Planningue","55":"Nadia Angaj","56":"Nicolas Planningue","57":"Nadia Angaj","58":"Étienne Petimplon","61":"Lola Genzed","63":"Étienne Petimplon","66":"Étienne Petimplon","67":"Nicolas Planningue","68":"Étienne Petimplon","69":"Nicolas Planningue","72":"Lola Genzed","73":"Étienne Petimplon","75":"Lola Genzed","76":"Étienne Petimplon","77":"Lola Genzed","78":"Étienne Petimplon","81":"Lola Genzed","82":"Étienne Petimplon","85":"Étienne Petimplon","87":"Lola Genzed","90":"Lola Genzed","92":"Lola Genzed"});
export const petimplonDocumentaryIntro="Cadre réel ; visa D2 réservé. Données du récit fictives.";
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
export function renderPetimplonV13(body,headings){
 const blocks=(body??'').replace(/\r\n/g,'\n').trim().split(/\n\n+/),h2=headings.filter(h=>h.depth===2);
 if(blocks.length!==97||h2.length!==6)throw Error('Structure Petimplon court V1.1 divergente');
 let h=0,n=0,t=0;
 const html=blocks.map((text,i)=>{
  if(text.startsWith('## ')){const heading=h2[h++];if(!heading?.slug||petimplonSpeakers[i])throw Error('Intertitre divergent');return '<h2 id="'+esc(heading.slug)+'">'+esc(text.slice(3))+'</h2>';}
  const who=petimplonSpeakers[i];
  if(!who){if(text.startsWith('— '))throw Error('Locuteur absent');n++;return '<p>'+esc(text)+'</p>';}
  if(!text.startsWith('— '))throw Error('Préfixe source divergent');
  t++;return '<div class="interview-turn interview-'+(who==='Lola Genzed'?'question':'answer')+'" data-explicit-turn="'+i+'" data-explicit-speaker="'+esc(who)+'"><span class="interview-speaker">'+esc(who)+'</span><div class="interview-words"><p><span hidden aria-hidden="true">— </span>'+esc(text.slice(2))+'</p></div></div>';
 });
 if(t!==49||n!==42||h!==6)throw Error('Attributions Petimplon court V1.1 divergentes');
 return html.join('\n');
}
