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
// Décryptage V1.3 : attribution explicite issue des 817 lignes E07.6 vérifiées.
const vincentV13 = {
  "version": "V1.3",
  "fingerprint": "d616366d",
  "paragraphs": 818,
  "turns": 490,
  "continuations": 224,
  "names": {
    "O": "Oscar Sansfroid",
    "V": "Vincent Roulemapoule"
  },
  "journalist": "O",
  "groups": {
    "1": "OVOVCCCCOVOV",
    "14": "OVOV",
    "19": "OVOVOV",
    "26": "VCCOVCCOVCCCOVOVOVOVCCCOVOV",
    "54": "VCCOVCCC",
    "64": "OVOVOVOVOV",
    "75": "OV",
    "78": "VC",
    "81": "VOVCCCCOVCOVOV",
    "97": "OVCCOVOVOV",
    "108": "VCCOVCCCOVCOVOVCCOVOV",
    "130": "VCCCOVCCCCOV",
    "143": "O",
    "145": "VCCOVOV",
    "153": "OVOVCOVOVOVOVOVOV",
    "171": "VCCCOVCOVCOVCCOVOV",
    "190": "V",
    "192": "OVOVOVOV",
    "201": "VOVOVCOVOV",
    "212": "OVOVOV",
    "219": "VOV",
    "227": "O",
    "229": "VOCVCOVCCCCOVCCOVOVOV",
    "251": "VCCCOVCCCCCOVOVCCO",
    "270": "VCC",
    "274": "VO",
    "277": "VOVOVCCOVOV",
    "289": "VOV",
    "294": "OVCCCOVCCOVCOVCCCOVCCOVCOVOVCCOVCCOV",
    "331": "V",
    "335": "VOVOV",
    "341": "OVOVOVOVOV",
    "352": "VOVCCCCOVCCOVOVOVCCOVOV",
    "376": "VCCCOVCCOVCCC",
    "390": "VOVOVOVOVOVOV",
    "404": "OVCCCCCCOVCCCCOVOV",
    "423": "VCOVOV",
    "430": "OVOVOVOV",
    "440": "VOVCCCCOVCCCOVOVOVCCCOVCCOV",
    "468": "VOV",
    "472": "OVOV",
    "477": "VOVCCOVCCOVCCCCCOVOVOVOVOVOVOVCOVCOVCCCC",
    "519": "V",
    "521": "VOVOVCOVOVCCCOVCCOVCOVCC",
    "546": "V",
    "549": "OV",
    "552": "V",
    "554": "VCOVO",
    "562": "OVOVOVOVOVOV",
    "575": "OVOVCCOVOVCCCOVCOVCCOVCOV",
    "603": "VOVCOVCCOVC",
    "615": "VCOVCCOVCCCOVCCCCOVCOV",
    "638": "VCCC",
    "643": "V",
    "646": "VOVOV",
    "652": "O",
    "654": "VCOV",
    "660": "VOVOV",
    "666": "V",
    "669": "VOV",
    "673": "VCCOV",
    "681": "OVOVOVOVOV",
    "692": "VCCCOVOV",
    "701": "VCCOVOV",
    "710": "VCCOVC",
    "717": "VCCCOVCOVOV",
    "729": "VCCOVCOVCCCOV",
    "743": "VCOVCCOVCCOVOVOV",
    "760": "OVOV",
    "765": "VCCCOVCCCCOVCOVCCCOVOV",
    "788": "OVCCCOVCCOVOV",
    "805": "OV",
    "808": "OV",
    "812": "VO"
  }
};
export const reviewedGrandInterviewDialogues={
  "mobilites/mob-c2-u3-tec-02-vincent-roulemapoule":vincentV13,
  'industrie/ind-c4-rss-04-philippe-lardelaguere':philippeV25,
  'culture-medias/cul-c5-u2-fin-01-caroline-guicheton':carolineV25,
  'tourisme/tou-c3-u1-tec-01-gwenaelle-libertec':gwenaelleV23
};

Object.assign(reviewedGrandInterviewDialogues,{
  "sante/san-c5-u1-str-01-helene-hefecilos": {
    "version": "V1.1",
    "fingerprint": "3b5efac6",
    "paragraphs": 274,
    "turns": 247,
    "continuations": 0,
    "names": {
      "J": "Thierry Chmonfils",
      "E": "Hélène Héfécilos"
    },
    "journalist": "J",
    "groups": {
      "1": "JEJEJEJEJEJ",
      "13": "EJE",
      "17": "JEJEJEJEJEJ",
      "29": "JEJEJEJEJEJEJE",
      "44": "JEJEJEJEJEJEJEJEJEJEJEJE",
      "69": "EJEJE",
      "76": "EJEJEJE",
      "84": "JEJ",
      "88": "EJEJEJ",
      "95": "JEJEJEJEJE",
      "107": "JEJEJEJEJEJE",
      "120": "JEJEJEJEJEJEJEJEJE",
      "140": "JEJEJEJEJEJEJEJEJE",
      "159": "JEJE",
      "164": "JEJEJEJEJEJE",
      "177": "JEJEJE",
      "184": "JEJE",
      "189": "JEJEJEJE",
      "198": "JEJEJEJEJEJE",
      "211": "JEJEJEJEJEJEJEJEJE",
      "230": "JEJEJEJEJEJEJEJEJE",
      "250": "JEJEJEJEJ",
      "260": "JEJEJEJEJEJEJE"
    },
    "continuationOwners": {},
    "nativeReviewed": true
  },
  "industrie/ind-c1-cst-tec-02-benoit-cadenciel": {
    "version": "V1.2",
    "fingerprint": "c7df5b5f",
    "paragraphs": 250,
    "turns": 195,
    "continuations": 5,
    "names": {
      "J": "Lola Genzed",
      "E": "Benoît Cadenciel"
    },
    "journalist": "J",
    "groups": {
      "2": "JEJE",
      "7": "EJEJ",
      "12": "E",
      "14": "J",
      "17": "EJE",
      "21": "CJEJE",
      "27": "CJEJE",
      "33": "EJEJEJ",
      "40": "E",
      "44": "EJE",
      "48": "JEJE",
      "53": "JEJEJE",
      "60": "EJEJEJEJEJECC",
      "74": "J",
      "76": "E",
      "78": "EJEJEJEJ",
      "87": "EJE",
      "91": "EJEJEJE",
      "99": "JEJEJE",
      "106": "JE",
      "109": "J",
      "111": "EJEJE",
      "117": "CJEJEJE",
      "125": "EJEJE",
      "131": "JEJEJE",
      "138": "JEJEJE",
      "145": "JEJEJE",
      "153": "EJEJEJEJE",
      "163": "JEJEJEJE",
      "172": "JE",
      "176": "JEJEJE",
      "183": "EJEJEJE",
      "191": "JEJEJE",
      "199": "EJE",
      "205": "J",
      "207": "EJEJEJE",
      "215": "JEJEJEJE",
      "224": "EJE",
      "228": "JEJEJEJEJEJEJEJE",
      "245": "EJ",
      "248": "JE"
    },
    "continuationOwners": {
      "21": 19,
      "27": 25,
      "71": 70,
      "72": 70,
      "117": 115
    },
    "nativeReviewed": true
  },
  "industrie/ind-c1-cst-fin-02-mathieu-fondroulant": {
    "version": "V1.3",
    "fingerprint": "7204e35c",
    "paragraphs": 351,
    "turns": 306,
    "continuations": 1,
    "names": {
      "J": "Emma Santhune",
      "E": "Mathieu Fondroulant"
    },
    "journalist": "J",
    "groups": {
      "1": "JEJEJEJE",
      "10": "JEJEJE",
      "19": "EJEJEJEJEJECJE",
      "34": "EJEJE",
      "40": "EJEJEJEJEJE",
      "52": "EJEJE",
      "58": "JEJE",
      "63": "JEJEJEJE",
      "72": "JEJEJEJE",
      "81": "EJEJEJEJEJE",
      "93": "JEJEJEJEJEJEJEJEJEJE",
      "114": "JEJE",
      "120": "JEJEJEJE",
      "129": "JEJEJE",
      "136": "EJEJEJ",
      "143": "JEJEJE",
      "150": "JEJEJEJEJEJEJE",
      "165": "JEJEJEJEJE",
      "176": "JEJE",
      "182": "JEJEJEJEJEJE",
      "195": "JEJEJEJEJEJE",
      "208": "JEJE",
      "213": "E",
      "215": "JEJEJE",
      "222": "JEJEJEJEJE",
      "233": "JEJEJEJEJEJEJEJEJE",
      "252": "JEJEJE",
      "259": "JEJEJEJEJ",
      "269": "JEJE",
      "274": "JE",
      "277": "JEJEJEJEJE",
      "289": "JEJE",
      "294": "JE",
      "297": "JE",
      "300": "JEJE",
      "305": "E",
      "308": "JEJEJEJEJEJEJEJEJEJEJEJEJEJE",
      "337": "JEJEJEJEJEJEJE"
    },
    "continuationOwners": {
      "30": 29
    },
    "nativeReviewed": true
  }
});
const fingerprint=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return h.toString(16).padStart(8,'0')};
const escapeText=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const getPrefix=(text,spec)=>text.startsWith('— ')?'— ':Object.values(spec.names).map(name=>name+' — ').find(prefix=>text.startsWith(prefix))??'';

export function renderGrandInterviewDialogue(id,version,blocks,headings){
 const spec=reviewedGrandInterviewDialogues[id];
 if(!spec)return null;
 if(version!==spec.version||blocks.length!==spec.paragraphs||fingerprint(blocks.join('\n\n'))!==spec.fingerprint)throw Error('Grand Entretien : attribution à revalider pour '+id);
 if(spec.nativeReviewed)return renderNativeReviewed(spec,blocks,headings);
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

// Relevés E07.6 : la continuation peut reprendre après une narration, sans nouvelle prise de parole.
function renderNativeReviewed(spec,blocks,headings){
 const html=[];let turns=0,continuations=0,h=0,groups=0;const actual=new Map();
 for(let i=0;i<blocks.length;){
  const seq=spec.groups[i],text=blocks[i];
  if(seq){groups++;html.push('<div class="interview-dialogue" data-grand-dialogue="reviewed" role="group" aria-label="Dialogue">');
   let voice=null;
   for(const sym of seq){const t=blocks[i],prefix=spec.mixedSourcePrefixes?getPrefix(t,spec):(t.startsWith('— ')?'— ':'');if(sym!=='C'&&!prefix||sym==='C'&&!spec.mixedSourcePrefixes&&!prefix)throw Error('Préfixe source manquant '+i);if(sym==='C'&&prefix&&prefix!=='— ')throw Error('Continuation avec nom explicite '+i);
    if(sym==='C'){const owner=actual.get(spec.continuationOwners[i]);if(!owner)throw Error('Continuation orpheline '+i);
     if(voice!==owner){if(voice)html.push('</div></div>');voice=owner;html.push('<div class="interview-turn interview-'+(voice===spec.journalist?'question':'answer')+'"><span class="interview-speaker">'+escapeText(spec.names[voice])+'</span><div class="interview-words">');}
     continuations++;html.push('<p class="grand-dialogue-continuation" data-grand-continuation="'+i+'">'+escapeText(t)+'</p>');
    }else{if(!spec.names[sym]||(prefix!=='— '&&prefix!==spec.names[sym]+' — '))throw Error('Locuteur inconnu ou préfixe divergent');if(voice)html.push('</div></div>');voice=sym;actual.set(i,sym);turns++;html.push('<div class="interview-turn interview-'+(voice===spec.journalist?'question':'answer')+'" data-grand-turn="'+i+'"><span class="interview-speaker">'+escapeText(spec.names[voice])+'</span><div class="interview-words"><p class="grand-dialogue-line"><span hidden aria-hidden="true" class="grand-dialogue-source-prefix">'+escapeText(prefix)+'</span>'+escapeText(t.slice(prefix.length))+'</p>');}
    i++;
   }if(voice)html.push('</div></div>');html.push('</div>');continue;
  }
  if(getPrefix(text,spec))throw Error('Réplique sans attribution '+i);
  if(text.startsWith('## ')){const heading=headings[h++];if(!heading?.slug)throw Error('Ancre absente');html.push('<h2 id="'+escapeText(heading.slug)+'">'+escapeText(text.slice(3))+'</h2>');}else html.push('<p>'+escapeText(text)+'</p>');
  i++;
 }
 if(turns!==spec.turns||continuations!==spec.continuations||h!==headings.length||groups!==Object.keys(spec.groups).length)throw Error('Structure E07.6 divergente');
 return html.join('\n');
}

Object.assign(reviewedGrandInterviewDialogues, {
  "sante/san-c5-u1-tec-eric-sanschaine-decryptage": {
    "version": "V2.0",
    "fingerprint": "4c6cfbe2",
    "paragraphs": 280,
    "turns": 259,
    "continuations": 0,
    "names": {
      "W": "Winnie Bouba",
      "E": "Éric Sanschaîne"
    },
    "journalist": "W",
    "groups": {
      "2": "WEWEWEWE",
      "11": "EWEWE",
      "17": "WEWEWEWEWEWEWEWE",
      "34": "WEWEWEWEW",
      "44": "EWEWEWEWEWEWEWEWEWEWEWEWEW",
      "71": "WEWEWEWEWEWEWEWEWEWEWEWEWEWEWEWEW",
      "105": "WEWEWEWEWEWEWEWEWEWEWEWEWE",
      "132": "WEWEWEWEWEWEW",
      "146": "WEWEWEWEWEWEWEWEWEWEWE",
      "169": "WEWE",
      "174": "WEWEWEWE",
      "183": "EWEWEWEWEWEW",
      "196": "WEWEWEWEW",
      "206": "WEWEW",
      "212": "WEWEWEWEWEWEWEWEWEWEWEWEWEWE",
      "241": "WEWEWEWEWEWEWE",
      "256": "WEWEWEWEW",
      "266": "WEWEWEW",
      "274": "WEWE",
      "279": "W"
    },
    "continuationOwners": {},
    "nativeReviewed": true
  },
  "sante/san-c5-u1-tec-eric-sanschaine-benchmark": {
    "version": "V2.0",
    "fingerprint": "0106e208",
    "paragraphs": 74,
    "turns": 65,
    "continuations": 0,
    "names": {
      "W": "Winnie Bouba",
      "E": "Éric Sanschaîne"
    },
    "journalist": "W",
    "groups": {
      "1": "WEWEW",
      "7": "WEWEWEWEWE",
      "18": "EWEWEWE",
      "26": "WEWEWE",
      "34": "WEWEWEWEWEWEWE",
      "49": "WEWEWEWEWEWEWE",
      "64": "WEWEWE",
      "71": "WEW"
    },
    "continuationOwners": {},
    "nativeReviewed": true
  }
});

Object.assign(reviewedGrandInterviewDialogues, {
  "sante/san-c5-u1-tec-eric-sanschaine-perspective": {
    "version": "V2.0",
    "fingerprint": "c5058c1f",
    "paragraphs": 63,
    "turns": 56,
    "continuations": 0,
    "names": {
      "W": "Winnie Bouba",
      "E": "Éric Sanschaîne"
    },
    "journalist": "W",
    "groups": {
      "1": "WEW",
      "6": "WEWEWEWEWEWEWEWEWEWEWE",
      "29": "WEWEWEWEWEW",
      "42": "WEWEWEWEWEWEWEWEWEWE"
    },
    "continuationOwners": {},
    "nativeReviewed": true
  },
  "mobilites/mob-c2-u3-tec-02-vincent-roulemapoule": {
    "version": "V1.1",
    "fingerprint": "69f394ea",
    "paragraphs": 320,
    "turns": 245,
    "continuations": 1,
    "names": {
      "O": "Oscar Sansfroid",
      "V": "Vincent Roulemapoule"
    },
    "journalist": "O",
    "groups": {
      "1": "OVOV",
      "6": "VOVOV",
      "12": "OVOV",
      "17": "OVOVOV",
      "24": "V",
      "26": "OVOV",
      "31": "OVOV",
      "36": "V",
      "39": "OVOVOVOVOVOV",
      "52": "OVOVOVOV",
      "62": "OVOVOV",
      "70": "OVOVOOVV",
      "79": "OV",
      "82": "OV",
      "85": "O",
      "87": "VOVOV",
      "93": "OVOVOVOV",
      "102": "VOV",
      "107": "OV",
      "110": "OV",
      "113": "V",
      "115": "OVOVOV",
      "122": "VOV",
      "126": "OVOV",
      "131": "OVOVOV",
      "138": "OV",
      "142": "OVC",
      "146": "OVOV",
      "151": "OVOVOV",
      "159": "VOVOV",
      "165": "OVOVOVOVOV",
      "176": "V",
      "178": "OVOVOV",
      "185": "V",
      "187": "VOVOVOVOVOV",
      "200": "VOV",
      "204": "OVOV",
      "209": "OVOVOV",
      "216": "V",
      "218": "VOVOV",
      "224": "OVOV",
      "229": "OVOVOV",
      "236": "VOVOVOVOVO",
      "247": "V",
      "250": "VOVOV",
      "256": "OV",
      "259": "V",
      "261": "VOV",
      "266": "OVOVOVOV",
      "275": "OVOVOV",
      "284": "VOVOV",
      "290": "O",
      "292": "VOV",
      "296": "V",
      "298": "VOVOV",
      "304": "VOV",
      "310": "OVOV",
      "315": "VO"
    },
    "continuationOwners": {
      "144": 143
    },
    "nativeReviewed": true
  },
  "mobilites/mob-c2-u3-tec-vincent-roulemapoule-benchmark": {
    "version": "V1.0",
    "fingerprint": "5d0ea22e",
    "paragraphs": 83,
    "turns": 53,
    "continuations": 0,
    "names": {
      "O": "Oscar Sansfroid",
      "V": "Vincent Roulemapoule"
    },
    "journalist": "O",
    "groups": {
      "1": "VOVO",
      "6": "V",
      "9": "OV",
      "12": "VOVOV",
      "19": "V",
      "21": "OV",
      "24": "OVOV",
      "30": "OV",
      "33": "OVOV",
      "39": "OV",
      "42": "OVOV",
      "48": "OV",
      "52": "OV",
      "55": "OV",
      "58": "VOV",
      "62": "OV",
      "65": "OV",
      "70": "OVOV",
      "75": "OVOV",
      "81": "V"
    },
    "continuationOwners": {},
    "nativeReviewed": true
  },
  "mobilites/mob-c2-u3-tec-vincent-roulemapoule-perspective": {
    "version": "V1.1",
    "fingerprint": "7e635a6d",
    "paragraphs": 82,
    "turns": 53,
    "continuations": 0,
    "names": {
      "O": "Oscar Sansfroid",
      "V": "Vincent Roulemapoule"
    },
    "journalist": "O",
    "groups": {
      "1": "OVOVVOV",
      "10": "VOV",
      "14": "OV",
      "17": "VOV",
      "22": "O",
      "25": "OV",
      "28": "OV",
      "32": "OV",
      "36": "OV",
      "40": "VOV",
      "44": "OV",
      "47": "OVOV",
      "52": "OVOV",
      "58": "O",
      "61": "OVOVOVOV",
      "71": "OVO",
      "75": "V",
      "77": "VOV"
    },
    "continuationOwners": {},
    "nativeReviewed": true
  },
  "industrie/ind-c1-cst-fin-02-mathieu-fondroulant": {
    "version": "V1.1",
    "fingerprint": "590d9ad6",
    "paragraphs": 229,
    "turns": 198,
    "continuations": 0,
    "names": {
      "E": "Emma Santhune",
      "M": "Mathieu Fondroulant"
    },
    "journalist": "E",
    "groups": {
      "1": "EMEMEMEM",
      "10": "EMEMEM",
      "19": "EMEMEMEMMEM",
      "31": "MEM",
      "35": "MEMEMEMEM",
      "45": "EM",
      "48": "EM",
      "51": "EMEMEM",
      "58": "MEMEMEMEM",
      "68": "EMEMMEMEMEM",
      "80": "EMEM",
      "86": "EMEMEMEMEM",
      "97": "MEMEME",
      "104": "EMEMEM",
      "111": "EMEMEMEMEMEM",
      "124": "EMEMEMEMEM",
      "135": "EMEM",
      "141": "EMEMEMEMEMEM",
      "154": "EMEMEMEMEMEM",
      "167": "EMEM",
      "172": "M",
      "174": "EMEMEM",
      "181": "EMEMEMEMEM",
      "192": "EMEMEMEM",
      "201": "EMEMEM",
      "208": "EMEMEMEME",
      "218": "MEMEMEMEMEM"
    },
    "continuationOwners": {},
    "nativeReviewed": true
  }
});

Object.assign(reviewedGrandInterviewDialogues, {
  "industrie/ind-c1-cst-fin-mathieu-fondroulant-benchmark": {
    "version": "V1.0",
    "fingerprint": "b339a2fc",
    "paragraphs": 72,
    "turns": 51,
    "continuations": 0,
    "names": {
      "E": "Emma Santhune",
      "M": "Mathieu Fondroulant"
    },
    "journalist": "E",
    "groups": {
      "1": "MEM",
      "6": "EME",
      "10": "EMEM",
      "15": "EMEM",
      "22": "EMEMEMEMEM",
      "35": "EMEM",
      "40": "MEMEM",
      "46": "EM",
      "50": "EMEMEM",
      "57": "EM",
      "60": "EMEMEM",
      "67": "M",
      "69": "M"
    },
    "continuationOwners": {},
    "nativeReviewed": true
  },
  "industrie/ind-c1-cst-fin-mathieu-fondroulant-perspective": {
    "version": "V1.0",
    "fingerprint": "bc36a85a",
    "paragraphs": 63,
    "turns": 45,
    "continuations": 0,
    "names": {
      "E": "Emma Santhune",
      "M": "Mathieu Fondroulant"
    },
    "journalist": "E",
    "groups": {
      "1": "M",
      "3": "M",
      "5": "EMEMEMEMEM",
      "17": "EMEM",
      "22": "EMEMEM",
      "32": "EMEMEM",
      "39": "EMEM",
      "46": "EMEMEM",
      "54": "EMEMEM",
      "61": "M"
    },
    "continuationOwners": {},
    "nativeReviewed": true
  },
  "industrie/ind-c1-cst-tec-02-benoit-cadenciel": {
    "version": "V1.0",
    "fingerprint": "d2f1cb74",
    "paragraphs": 204,
    "turns": 156,
    "continuations": 5,
    "names": {
      "L": "Lola Genzed",
      "B": "Benoît Cadenciel"
    },
    "journalist": "L",
    "groups": {
      "2": "LBLB",
      "7": "BLBL",
      "12": "B",
      "14": "L",
      "17": "BLB",
      "21": "CLBLB",
      "27": "CLBLB",
      "33": "BLBLBL",
      "40": "B",
      "44": "BLB",
      "48": "LBLB",
      "53": "LBLBLB",
      "60": "BLBLBLBLBLBCC",
      "74": "L",
      "76": "B",
      "78": "BLBLBLBL",
      "87": "BLB",
      "91": "BLBLBLB",
      "99": "LBLBLB",
      "106": "LB",
      "109": "L",
      "111": "BLBLB",
      "117": "CLBLBLB",
      "125": "BLBLB",
      "131": "LBLBLB",
      "138": "LBLBLB",
      "145": "LBLBLB",
      "153": "BLBLBLBLB",
      "163": "LBLBLBLB",
      "172": "LB",
      "176": "LBLBLB",
      "183": "BLBLBLB",
      "191": "LBLBLB",
      "199": "BLB"
    },
    "continuationOwners": {
      "21": 19,
      "27": 25,
      "71": 70,
      "72": 70,
      "117": 115
    },
    "nativeReviewed": true
  },
  "industrie/ind-c1-cst-tec-benoit-cadenciel-benchmark": {
    "version": "V1.1",
    "fingerprint": "76f0b563",
    "paragraphs": 41,
    "turns": 32,
    "continuations": 0,
    "names": {
      "L": "Lola Genzed",
      "B": "Benoît Cadenciel"
    },
    "journalist": "L",
    "groups": {
      "1": "BLB",
      "6": "LBLBLBLB",
      "15": "BLBLBL",
      "22": "LBLBLBLB",
      "31": "BLB",
      "35": "LB",
      "38": "LB"
    },
    "continuationOwners": {},
    "nativeReviewed": true
  },
  "industrie/ind-c1-cst-tec-benoit-cadenciel-perspective": {
    "version": "V1.1",
    "fingerprint": "c4e9c0c7",
    "paragraphs": 44,
    "turns": 34,
    "continuations": 0,
    "names": {
      "L": "Lola Genzed",
      "B": "Benoît Cadenciel"
    },
    "journalist": "L",
    "groups": {
      "1": "BLL",
      "5": "B",
      "7": "LBLBLBLBLB",
      "18": "LBLBLB",
      "26": "LBLBLB",
      "33": "B",
      "35": "LBLB",
      "40": "BLB"
    },
    "continuationOwners": {},
    "nativeReviewed": true
  }
});

Object.assign(reviewedGrandInterviewDialogues, {
  "sante/san-c5-u1-str-01-helene-hefecilos": {
    "version": "V1.1",
    "fingerprint": "4796ba64",
    "paragraphs": 213,
    "turns": 191,
    "continuations": 0,
    "names": {
      "T": "Thierry Chmonfils",
      "H": "Hélène Héfécilos"
    },
    "journalist": "T",
    "groups": {
      "1": "THTHTHTHTHT",
      "13": "HTH",
      "17": "THTHTHTHTHTTHHTHTHTHTH",
      "40": "THTHTHTHTHTHTHTHTHTHTHTH",
      "65": "HTHTH",
      "72": "HTHTHTH",
      "80": "THT",
      "84": "HTHTHT",
      "91": "THTHTHTHTH",
      "103": "THTHTHTHTHTH",
      "116": "THTHTHTHTHTHTHTHTH",
      "136": "THTHTHTHTHTH",
      "149": "THTH",
      "154": "THTHTH",
      "161": "THTHTH",
      "168": "THTH",
      "173": "THTHTHTH",
      "182": "THTHTHTHTHTH",
      "195": "THTHTHTHTHTHTHTHTH"
    },
    "continuationOwners": {},
    "nativeReviewed": true
  },
  "sante/san-c5-u1-str-helene-hefecilos-benchmark": {
    "version": "V1.0",
    "fingerprint": "bcdccb7f",
    "paragraphs": 66,
    "turns": 55,
    "continuations": 0,
    "names": {
      "T": "Thierry Chmonfils",
      "H": "Hélène Héfécilos"
    },
    "journalist": "T",
    "groups": {
      "1": "HTH",
      "6": "THTHTHTHT",
      "16": "TTHTH",
      "22": "THTHTHTHTHTHTHH",
      "38": "THTHTH",
      "45": "HTHTHTH",
      "53": "TH",
      "56": "HTHTH",
      "62": "HTH"
    },
    "continuationOwners": {},
    "nativeReviewed": true
  },
  "sante/san-c5-u1-str-helene-hefecilos-perspective": {
    "version": "V1.1",
    "fingerprint": "47f05c02",
    "paragraphs": 59,
    "turns": 49,
    "continuations": 0,
    "names": {
      "T": "Thierry Chmonfils",
      "H": "Hélène Héfécilos"
    },
    "journalist": "T",
    "groups": {
      "1": "TH",
      "5": "THTHTHTHTHTHTHTHTHHTHTHTH",
      "32": "THTHTH",
      "39": "TH",
      "43": "THTHTHTH",
      "52": "THTHTH"
    },
    "continuationOwners": {},
    "nativeReviewed": true
  },
  "industrie/ind-c4-rss-04-philippe-lardelaguere": {
    "version": "V1.1",
    "fingerprint": "ace5ceae",
    "paragraphs": 242,
    "turns": 208,
    "continuations": 8,
    "names": {
      "L": "Lola Genzed",
      "P": "Philippe Lardelaguère"
    },
    "journalist": "L",
    "groups": {
      "2": "LPL",
      "7": "LPCCLPLLPLPLPLPLPL",
      "26": "LPLPLPLPLPLPCLPLPL",
      "45": "PLP",
      "49": "L",
      "51": "LPLPLPLPLPLPLPCLPLPLP",
      "73": "LPLPLPCLPLPLP",
      "87": "LPLPL",
      "93": "LPLPLPLPLPLPLPLPLPLPLPLPL",
      "119": "PLPLPLPLP",
      "129": "LPLPLPLPLPLPLPLPLPLPLPLPLPLPL",
      "159": "LP",
      "162": "LPLP",
      "167": "LPLPLPLPLPCLPLPLPLPLPLPLPLPLP",
      "198": "LPLPLPLPC",
      "208": "LPCLPLPLPLPLPLPLPLPLPL",
      "232": "PLPL",
      "237": "L"
    },
    "continuationOwners": {
      "9": 8,
      "10": 8,
      "38": 37,
      "65": 64,
      "79": 78,
      "177": 176,
      "206": 205,
      "210": 209
    },
    "nativeReviewed": true,
    "mixedSourcePrefixes": true
  },
  "industrie/ind-c4-rss-ter-philippe-lardelaguere-benchmark": {
    "version": "V1.1",
    "fingerprint": "087c90fe",
    "paragraphs": 63,
    "turns": 54,
    "continuations": 2,
    "names": {
      "L": "Lola Genzed",
      "P": "Philippe Lardelaguère"
    },
    "journalist": "L",
    "groups": {
      "1": "PLPL",
      "7": "LPCLPLPLPLPLPLPL",
      "24": "PLPCLPLPLPLPLPLPLP",
      "43": "LPLPLPL",
      "51": "LPLPLPLP",
      "60": "LPL"
    },
    "continuationOwners": {
      "9": 8,
      "27": 26
    },
    "nativeReviewed": true,
    "mixedSourcePrefixes": true
  }
});

Object.assign(reviewedGrandInterviewDialogues, {
  "industrie/ind-c4-rss-ter-philippe-lardelaguere-perspective": {
    "version": "V1.1",
    "fingerprint": "7f58c671",
    "paragraphs": 68,
    "turns": 56,
    "continuations": 1,
    "names": {
      "L": "Lola Genzed",
      "P": "Philippe Lardelaguère"
    },
    "journalist": "L",
    "groups": {
      "1": "PLP",
      "6": "LPLPLPLP",
      "15": "LPLP",
      "20": "LPLPLPLPLPLP",
      "33": "P",
      "35": "LPLPLPLPLPLPL",
      "50": "LPCLPLPLPLPLP",
      "64": "LPL"
    },
    "continuationOwners": {
      "52": 51
    },
    "nativeReviewed": true,
    "mixedSourcePrefixes": true
  },
  "culture-medias/cul-c5-u2-fin-01-caroline-guicheton": {
    "version": "V1.1",
    "fingerprint": "d587a589",
    "paragraphs": 237,
    "turns": 202,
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
      "180": "LGLGLGLG",
      "189": "LGLGLGLGLGGLGLGLGLG",
      "209": "LGLGLGLGLGGLGLGLGLG",
      "230": "GLG"
    },
    "continuationOwners": {
      "10": 9,
      "11": 9,
      "28": 27
    },
    "nativeReviewed": true,
    "mixedSourcePrefixes": true
  },
  "culture-medias/cul-c5-u2-fin-caroline-guicheton-benchmark": {
    "version": "V1.1",
    "fingerprint": "763adb2d",
    "paragraphs": 70,
    "turns": 64,
    "continuations": 0,
    "names": {
      "L": "Lola Genzed",
      "G": "Caroline Guicheton"
    },
    "journalist": "L",
    "groups": {
      "1": "LGL",
      "5": "LGLGLGLGLGGGGLGLGLGLGLG",
      "29": "LGLGLGLGLGLGLGGLG",
      "47": "LGLGLGLGLGLGLGLG",
      "64": "LGL",
      "68": "GL"
    },
    "continuationOwners": {},
    "nativeReviewed": true
  },
  "culture-medias/cul-c5-u2-fin-caroline-guicheton-perspective": {
    "version": "V1.1",
    "fingerprint": "a0c0fa09",
    "paragraphs": 62,
    "turns": 53,
    "continuations": 0,
    "names": {
      "L": "Lola Genzed",
      "G": "Caroline Guicheton"
    },
    "journalist": "L",
    "groups": {
      "1": "GLG",
      "5": "LGLGLGLGLGL",
      "17": "LG",
      "20": "LGLGLGLGLGLGL",
      "35": "LGLGLG",
      "42": "LG",
      "45": "LGLGLGLGLGLGLGLG"
    },
    "continuationOwners": {},
    "nativeReviewed": true
  }
});
