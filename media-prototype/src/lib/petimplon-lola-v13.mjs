// Attribution publique des répliques validées E07.6 ; aucun dossier d'audit embarqué.
export const petimplonSpeakers=Object.freeze({"2":"Lola Genzed","3":"Étienne Petimplon","4":"Lola Genzed","5":"Étienne Petimplon","7":"Lola Genzed","9":"Étienne Petimplon","12":"Étienne Petimplon","16":"Lola Genzed","18":"Étienne Petimplon","21":"Étienne Petimplon","22":"Lola Genzed","23":"Étienne Petimplon","25":"Étienne Petimplon","29":"Étienne Petimplon","30":"Lola Genzed","31":"Étienne Petimplon","33":"Étienne Petimplon","36":"Lola Genzed","37":"Étienne Petimplon","39":"Étienne Petimplon","40":"Lola Genzed","44":"Étienne Petimplon","45":"Nadia Angaj","46":"Étienne Petimplon","47":"Nadia Angaj","49":"Lola Genzed","50":"Étienne Petimplon","53":"Lola Genzed","55":"Étienne Petimplon","61":"Julien Fricomlère","63":"Lola Genzed","64":"Étienne Petimplon","72":"Lola Genzed","73":"Étienne Petimplon","77":"Lola Genzed","78":"Étienne Petimplon","81":"Nicolas Planningue","82":"Nadia Angaj","83":"Nicolas Planningue","84":"Nadia Angaj","86":"Étienne Petimplon","88":"Lola Genzed","89":"Étienne Petimplon","90":"Lola Genzed","91":"Étienne Petimplon","93":"Étienne Petimplon","96":"Lola Genzed","98":"Étienne Petimplon","102":"Étienne Petimplon","103":"Nicolas Planningue","105":"Étienne Petimplon","107":"Nicolas Planningue","109":"Étienne Petimplon","112":"Lola Genzed","113":"Étienne Petimplon","115":"Lola Genzed","116":"Étienne Petimplon","117":"Lola Genzed","118":"Étienne Petimplon","122":"Lola Genzed","123":"Étienne Petimplon","124":"Lola Genzed","125":"Étienne Petimplon","128":"Étienne Petimplon","130":"Lola Genzed","133":"Lola Genzed","135":"Lola Genzed"});
export const petimplonDocumentaryIntro="Cadre réel ; visa D2 réservé. Données du récit fictives.";
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
export function renderPetimplonV13(body,headings){
 const blocks=(body??'').replace(/\r\n/g,'\n').trim().split(/\n\n+/),h2=headings.filter(h=>h.depth===2);
 if(blocks.length!==140||h2.length!==6)throw Error('Structure Petimplon V1.3 divergente');
 let h=0,n=0,t=0;
 const html=blocks.map((text,i)=>{
  if(text.startsWith('## ')){const heading=h2[h++];if(!heading?.slug||petimplonSpeakers[i])throw Error('Intertitre divergent');return '<h2 id="'+esc(heading.slug)+'">'+esc(text.slice(3))+'</h2>';}
  const who=petimplonSpeakers[i];
  if(!who){if(text.startsWith('— '))throw Error('Locuteur absent');n++;return '<p>'+esc(text)+'</p>';}
  if(!text.startsWith('— '))throw Error('Préfixe source divergent');
  t++;return '<div class="interview-turn interview-'+(who==='Lola Genzed'?'question':'answer')+'" data-explicit-turn="'+i+'" data-explicit-speaker="'+esc(who)+'"><span class="interview-speaker">'+esc(who)+'</span><div class="interview-words"><p><span hidden aria-hidden="true">— </span>'+esc(text.slice(2))+'</p></div></div>';
 });
 if(t!==67||n!==67||h!==6)throw Error('Attributions Petimplon V1.3 divergentes');
 return html.join('\n');
}
