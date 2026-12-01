// Les attributions sont relues à partir de la version figée, jamais inférées par alternance.
// Les C sont les paragraphes de continuation du même locuteur, sans nouvelle prise de parole.
// Aucun changement du manuscrit Markdown ni des empreintes éditoriales.
const philippeV25 = {
  version:'V2.5', fingerprint:'78b805a9', paragraphs:299, turns:258, continuations:12,
  names:{L:'Lola Genzed',P:'Philippe Lardelaguère'}, journalist:'L',
  groups:{
    2:'LPL',
    7:'LPCCLPLLPLPLPLPLPL',
    26:'LPLPLPLPLPLPCLPLPL',
    45:'PLP',
    49:'L',
    51:'LPLPLPLPLPLPLPCLPLPLP',
    73:'LPLPLPCLPLPLP',
    87:'LPLPL',
    93:'LPLPLPLPLPLPLPLPLPLPLPLPL',
    119:'PLPLPLPLP',
    129:'LPCLPLPLPLPLPLPL',
    146:'PLPCLPLPLPLP',
    159:'LPLPLPLPLPLPLPLPLPLPLPLPLPLPL',
    189:'LP',
    192:'LPLP',
    197:'LPLPLPLPLPCLPLPLPLPLPLPLPLPLP',
    228:'LPLPLPLPC',
    238:'LPCLPLPLPLPLPLP',
    254:'LPLPLPLPCLPLPCLPLPLPLPLPLPLPLPLPL',
    289:'PLPL',
    294:'L'
  }
};
// Source : annexe E07.6 validée, 1qnNnCArCF51DcHRQSiDdWrED8hSgAHk7549R7VHROLY
const carolineV25 = {
  "version": "V2.5",
  "fingerprint": "236829f6",
  "paragraphs": 279,
  "turns": 242,
  "continuations": 3,
  "names": {
    "L": "Lola Genzed",
    "G": "Caroline Guicheton"
  },
  "journalist": "L",
  "groups": {
    "1": "LG",
    "5": "G",
    "8": "LGCCLGLGL",
    "18": "LGLGLG",
    "26": "LGCLGLGLGL",
    "37": "GLGLGLGLGL",
    "48": "LGLGLGLGLG",
    "59": "LGLGLGL",
    "67": "GLGLG",
    "73": "LGLGLGLGLGLG",
    "86": "LGLGLGL",
    "94": "GGLGLGLG",
    "103": "GLLGLGLGLGLG",
    "116": "LGLGLGLG",
    "125": "LGLGLGLGLGLGLGLGLG",
    "145": "LGLGLGL",
    "153": "LGLGLGLGLGLGLG",
    "168": "LGL",
    "172": "GLGLGLG",
    "180": "LGLGLGLGLGLGLG",
    "195": "LGLGLGLGLGGLGLGLGLG",
    "215": "LGLGLGLGLGLGLGLGLGL",
    "235": "GGLGLG",
    "242": "LGLGLGLGLGLGLGLGLGLGLGLGLGLG",
    "272": "GLG"
  }
};
// Source : annexe E07.6 validée, 1_AbciJtIS_WOIOlMMf5WMhOen9fr6oZztUUN5a5X-X4
const gwenaelleV23 = {
  "version": "V2.3",
  "fingerprint": "c25a9103",
  "paragraphs": 244,
  "turns": 210,
  "continuations": 6,
  "names": {
    "L": "Lola Genzed",
    "G": "Gwenaelle Libertec"
  },
  "journalist": "L",
  "groups": {
    "1": "LGLG",
    "6": "L",
    "9": "LGCLG",
    "15": "LGLGLGLGLGLGCLGLG",
    "33": "LG",
    "36": "LGLGLGLG",
    "45": "GLGLGLGLGLGLGLGLGLG",
    "65": "LG",
    "68": "LGLGLGLGLGLGLGLGLGCLGLGLGLGLGLG",
    "100": "LGCLGLGLGLGL",
    "113": "GLG",
    "117": "LGLGLGLGLGLG",
    "130": "LG",
    "133": "GLGLGLGL",
    "142": "GLGLGLGLGLGLG",
    "157": "LGLGLG",
    "164": "LGL",
    "168": "LGLGLGLGLGC",
    "180": "L",
    "182": "LGLG",
    "188": "LGLGLGLGLGLGLGLGLG",
    "207": "LGLGLGCLGLGLGLGLGLGLGLGLGLGL",
    "236": "GLGLGL"
  }
};
export const reviewedGrandInterviewDialogues={
  'industrie/ind-c4-rss-04-philippe-lardelaguere':philippeV25,
  'culture-medias/cul-c5-u2-fin-01-caroline-guicheton':carolineV25,
  'tourisme/tou-c3-u1-tec-01-gwenaelle-libertec':gwenaelleV23
};

const fingerprint=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return h.toString(16).padStart(8,'0')};
const escapeText=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const getPrefix=(text,spec)=>text.startsWith('— ')?'— ':Object.values(spec.names).map(name=>name+' — ').find(prefix=>text.startsWith(prefix))??'';

export function renderGrandInterviewDialogue(id,version,blocks,headings){
 const spec=reviewedGrandInterviewDialogues[id];
 if(!spec)return null;
 if(version!==spec.version||blocks.length!==spec.paragraphs||fingerprint(blocks.join('\n\n'))!==spec.fingerprint)throw Error('Grand Entretien : attribution à revalider pour '+id);
 const html=[];let turns=0,continuations=0,groups=0,headingIndex=0;
 for(let i=0;i<blocks.length;){
  const block=blocks[i],sequence=spec.groups[i];
  if(sequence){
   groups++;
   html.push('<div class="interview-dialogue" data-grand-dialogue="reviewed" role="group" aria-label="Dialogue">');
   let voice=null;
   for(const symbol of sequence){
    const text=blocks[i],prefix=getPrefix(text,spec);
    if(symbol==='C'){
     if(!voice||prefix||text.startsWith('## '))throw Error('Continuation non concordante : '+i);
     continuations++;
     html.push('<p class="grand-dialogue-continuation" data-grand-continuation="'+i+'">'+escapeText(text)+'</p>');
    }else{
     if(!prefix||!spec.names[symbol]||(prefix!=='— '&&prefix!==spec.names[symbol]+' — '))throw Error('Réplique ou attribution non concordante : '+i);
     if(voice)html.push('</div></div>');
     voice=symbol;turns++;
     html.push('<div class="interview-turn interview-'+(voice===spec.journalist?'question':'answer')+'" data-grand-turn="'+i+'"><span class="interview-speaker">'+escapeText(spec.names[voice])+'</span><div class="interview-words"><p class="grand-dialogue-line"><span hidden aria-hidden="true" class="grand-dialogue-source-prefix">'+escapeText(prefix)+'</span>'+escapeText(text.slice(prefix.length))+'</p>');
    }
    i++;
   }
   if(!voice)throw Error('Groupe vide');
   html.push('</div></div></div>');
   continue;
  }
  if(getPrefix(block,spec))throw Error('Réplique non attribuée : '+i);
  if(block.startsWith('## ')){
   const h=headings[headingIndex++];
   if(!h?.slug)throw Error('Intertitre sans ancre');
   html.push('<h2 id="'+escapeText(h.slug)+'">'+escapeText(block.slice(3))+'</h2>');
  }else html.push('<p>'+escapeText(block)+'</p>');
  i++;
 }
 if(turns!==spec.turns||continuations!==spec.continuations||groups!==Object.keys(spec.groups).length||headingIndex!==headings.length)throw Error('Structure des dialogues non conforme');
 return html.join('\n');
}
