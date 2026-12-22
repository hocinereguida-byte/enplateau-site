/**
 * Composition TYPOGRAPHIQUE des dialogues, sans modification du manuscrit.
 *
 * Les locuteurs sont relus pour chaque version : aucune attribution par alternance
 * automatique. Une modification du texte qui rompt la concordance fait échouer
 * la compilation, plutôt que d'afficher de fausses attributions.
 *
 * À chaque nouvelle version d'une chronique dialoguée : établir une distribution
 * vérifiée, contrôler tous les groupes et inspecter le HTML compilé sur mobile.
 */
type DialogueGroup = {
  opening: string;
  speakers: readonly string[];
};

/** Sophie M. V8.8, 17 novembre 2026. 17 groupes / 54 répliques contrôlées. */
const sophieV88: readonly DialogueGroup[] = [
  {opening:"Vous pouvez réparer la machine sans l'arrêter", speakers:["Philippe","Malik","Philippe","Malik"]},
  {opening:"Il faut trente-six heures d'arrêt", speakers:["Malik","Philippe","Malik","Philippe"]},
  {opening:"Vous voyez, Sophie, quand on cherche", speakers:["Philippe","Sophie","Philippe"]},
  {opening:"Malgré les difficultés, l'outil industriel", speakers:["Philippe"]},
  {opening:"Oui, mais il ne faudrait pas non plus", speakers:["Philippe"]},
  {opening:"Dès que nous aurons évalué les conséquences", speakers:["Philippe","Malik","Philippe"]},
  {opening:"Tu peux toujours la réparer", speakers:["Sophie","Malik","Sophie"]},
  {opening:"Maintenant ?", speakers:["Malik","Sophie"]},
  {opening:"Sophie, juste pour être sûr", speakers:["Malik","Sophie"]},
  {opening:"Qui a décidé ça ?", speakers:["Philippe","Sophie","Philippe","Sophie"]},
  {opening:"J'avais coupé la sonnerie", speakers:["Philippe","Sophie","Philippe","Sophie","Philippe","Sophie","Philippe"]},
  {opening:"Vous savez pourquoi je vous appelais", speakers:["Sophie","Philippe","Sophie","Philippe","Philippe","Sophie","Philippe"]},
  {opening:"Il est en train de régler le premier", speakers:["Sophie"]},
  {opening:"Vous livrez jeudi ?", speakers:["Le client","Le commercial","Le client","Le commercial"]},
  {opening:"Nous travaillons à fiabiliser le calendrier", speakers:["Le commercial","Le client"]},
  {opening:"C'est bon ?", speakers:["Sophie","Malik","Sophie","Malik","Sophie"]},
  {opening:"Et vous avez eu raison d'insister", speakers:["Philippe"]}
];

const escapeHtml=(s: string):string=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');

/**
 * Rendu statique du corps de Sophie V8.8 avec la même composition des répliques
 * que Claire/Kevin : liseré à gauche, petit nom bleu, texte en Literata.
 * Les 147 paragraphes narratifs et cinq pauses conservent leur contenu.
 */
export function renderSophieV88Dialogue(markdownBody: string): string {
 if(typeof markdownBody!=='string'||!markdownBody.includes("Vous pouvez réparer la machine")) {
  throw new Error('Sophie V8.8 : corps Markdown introuvable ; contrôle des dialogues impossible.');
 }
 const blocks=markdownBody.replace(/\r\n/g,'\n').trim().split(/\n[ \t]*\n+/).map(b=>b.trim()).filter(Boolean);
 const dialogueStart=(s:string)=>/^—[ \t]+/.test(s);
 const used=new Set<string>();
 const output:string[]=[];
 let dialogueTurns=0, narrativeCount=0, separators=0;
 for(let i=0;i<blocks.length;){
  const b=blocks[i];
  if(b==='---'){output.push('<hr aria-hidden="true"/>');separators++;i++;continue;}
  if(/^#{1,6} /.test(b)){throw new Error('Sophie V8.8 : intertitre nouveau, vérifier le gabarit de lecture.');}
  if(!dialogueStart(b)){output.push('<p>'+escapeHtml(b)+'</p>');narrativeCount++;i++;continue;}
  const group:string[]=[];
  while(i<blocks.length&&dialogueStart(blocks[i])){group.push(blocks[i]);i++;}
  const opening=group[0].replace(/^—[ \t]*/,'');
  const matching=sophieV88.filter(spec=>opening.startsWith(spec.opening));
  if(matching.length!==1||used.has(matching[0]?.opening)){
   throw new Error('Sophie V8.8 : attribution non vérifiée pour « '+opening.slice(0,60)+' ».');
  }
  const spec=matching[0];
  if(group.length!==spec.speakers.length){
   throw new Error('Sophie V8.8 : nombre de répliques différent pour « '+spec.opening+' » : '+group.length+'/'+spec.speakers.length);
  }
  used.add(spec.opening);
  output.push('<div class="fiction-dialogue" role="group" aria-label="Dialogue" data-dialogue-verified="sophie-v8-8">');
  group.forEach((line,j)=>{
   // Seul le tiret typographique initial devient un bloc de prise de parole.
   // Les mots, la ponctuation et les incises originales restent intégralement présents.
   const words=line.replace(/^—[ \t]*/,'');
   output.push('<div class="fiction-dialogue-turn"><span class="fiction-dialogue-speaker">'+escapeHtml(spec.speakers[j])+'</span><p class="fiction-dialogue-line">'+escapeHtml(words)+'</p></div>');
   dialogueTurns++;
  });
  output.push('</div>');
 }
 if(used.size!==sophieV88.length||dialogueTurns!==54||narrativeCount+dialogueTurns!==147||separators!==5){
  throw new Error('Sophie V8.8 : structure différente : '+used.size+' dialogues, '+dialogueTurns+' répliques, '+(narrativeCount+dialogueTurns)+' paragraphes et '+separators+' pauses.');
 }
 return output.join('\n');
}

/** Nathalie B., manuscrit expérimental du 18 novembre 2026 : 16 groupes, 46 prises de parole. */
const nathalieNov18: readonly DialogueGroup[] = [
 {opening:'Combien de commandes en plus',speakers:['Vincent','Nathalie','Vincent','Nathalie']},
 {opening:'Elle attend quoi',speakers:['Vincent','Nathalie','Vincent','Nathalie']},
 {opening:'Qui organise les passages au contrôle',speakers:['Vincent','Nathalie']},
 {opening:'Montrez-lui tout',speakers:['Nathalie']},
 {opening:'Et quand le robot saura faire ça',speakers:['Mina','Nathalie','Mina','Nathalie','Mina']},
 {opening:'Ça dépend',speakers:['Nathalie','Le consultant','Nathalie','Le consultant','Nathalie']},
 {opening:'Nous allons essayer de les identifier',speakers:['Le consultant']},
 {opening:'Mina vous a détaillé son travail',speakers:['Vincent']},
 {opening:'Je veux que toutes les recommandations',speakers:['Nathalie']},
 {opening:'Pouvons-nous enfin rencontrer les équipes',speakers:['Le consultant','Nathalie','Le consultant','Nathalie']},
 {opening:'Qui a demandé ces changements',speakers:['Vincent','Nathalie','Vincent','Nathalie','Vincent','Nathalie']},
 {opening:'Cinq versions, et toujours aucune hypothèse',speakers:['Vincent','Nathalie']},
 {opening:'Nous avons au moins stabilisé quelque chose',speakers:['Vincent']},
 {opening:'Les grosses ne passent pas toujours au même poste',speakers:['Mina','Vincent','Mina']},
 {opening:"C'est dans votre rapport",speakers:['Vincent','Nathalie','Vincent','Nathalie']},
 {opening:'Ne tirons pas de conclusions',speakers:['Nathalie','Le consultant']}
];

/**
 * Composer le récit sans interprétation automatique des locuteurs.
 * Toute divergence entre une nouvelle version et la distribution approuvée
 * bloque le build et demande une nouvelle vérification humaine.
 */
export function renderNathalieNov18Dialogue(markdownBody:string):string {
 if(typeof markdownBody!=='string'||!markdownBody.includes('Nathalie B. avait vingt-sept ans')){
  throw new Error('Nathalie 18-11 : manuscrit inattendu, impossible de vérifier la présentation.');
 }
 const blocks=markdownBody.replace(/\r\n/g,'\n').trim().split(/\n[ \t]*\n+/).map(s=>s.trim()).filter(Boolean);
 const isTurn=(s:string)=>/^—[ \t]+/.test(s);
 const output:string[]=[],used=new Set<string>();
 let turns=0,paragraphs=0,headings=0;
 for(let i=0;i<blocks.length;){
  const line=blocks[i];
  if(/^## /.test(line)){
   output.push('<h2>'+escapeHtml(line.slice(3))+'</h2>');
   headings++;i++;continue;
  }
  if(/^#{1,6} /.test(line)||line==='---')throw new Error('Nathalie 18-11 : structure modifiée, à vérifier.');
  if(!isTurn(line)){
   output.push('<p>'+escapeHtml(line)+'</p>');
   paragraphs++;i++;continue;
  }
  const group:string[]=[];
  while(i<blocks.length&&isTurn(blocks[i])){group.push(blocks[i]);i++;}
  const opening=group[0].replace(/^—[ \t]*/,'');
  const candidates=nathalieNov18.filter(x=>opening.startsWith(x.opening));
  if(candidates.length!==1||used.has(candidates[0]?.opening))throw new Error('Nathalie 18-11 : locuteur inconnu « '+opening.slice(0,70)+' ».');
  const spec=candidates[0];
  if(group.length!==spec.speakers.length)throw new Error('Nathalie 18-11 : nombre de répliques modifié pour « '+spec.opening+' ».');
  used.add(spec.opening);
  output.push('<div class="fiction-dialogue" role="group" aria-label="Dialogue" data-dialogue-verified="nathalie-2026-11-18">');
  group.forEach((p,j)=>{
   const words=p.replace(/^—[ \t]*/,'');
   output.push('<div class="fiction-dialogue-turn"><span class="fiction-dialogue-speaker">'+escapeHtml(spec.speakers[j])+'</span><p class="fiction-dialogue-line">'+escapeHtml(words)+'</p></div>');
   turns++;
  });
  output.push('</div>');
 }
 if(used.size!==16||turns!==46||paragraphs!==45||headings!==4){
  throw new Error('Nathalie 18-11 : structure non conforme ('+used.size+' groupes, '+turns+' répliques, '+paragraphs+' paragraphes, '+headings+' intertitres).');
 }
 return output.join('\n');
}

/**
 * Claire M. / Kevin R., V7.5 validée éditorialement le 20 novembre 2026.
 * Attribution relue sur le manuscrit intégral : 27 échanges, 74 répliques.
 * Quand la source ne permet pas de savoir laquelle des deux recrues parle,
 * l'étiquette reste volontairement « Une recrue » (aucune attribution inventée).
 */
const claireKevinV75: readonly DialogueGroup[] = [
  {
    "opening": "Celle-là est bonne. L'autre a un défaut. Vous voyez la différence ?",
    "speakers": [
      "Kevin"
    ]
  },
  {
    "opening": "Je reviens dans cinq minutes.",
    "speakers": [
      "Kevin"
    ]
  },
  {
    "opening": "C'est exactement pour ça que je vous ai réunis, lui expliqua Claire.",
    "speakers": [
      "Claire"
    ]
  },
  {
    "opening": "Il faut absolument qu'on vous laisse tranquilles pendant les formations.",
    "speakers": [
      "Claire",
      "Kevin",
      "Claire",
      "Kevin"
    ]
  },
  {
    "opening": "Elles peuvent attendre encore un peu ? Ce que vous nous racontez est vraiment important.",
    "speakers": [
      "Claire"
    ]
  },
  {
    "opening": "Bien sûr ! Merci, Kevin. Franchement, on a bien avancé grâce à vous.",
    "speakers": [
      "Claire"
    ]
  },
  {
    "opening": "Alors, qu'est-ce que vous savez faire maintenant ? demanda le directeur.",
    "speakers": [
      "Le directeur",
      "La première recrue"
    ]
  },
  {
    "opening": "Très bien ! Et comment vous le voyez ?",
    "speakers": [
      "Le directeur",
      "La première recrue"
    ]
  },
  {
    "opening": "Elles exagèrent.",
    "speakers": [
      "Kevin",
      "La seconde recrue"
    ]
  },
  {
    "opening": "Et si une pièce sort avec un défaut ?",
    "speakers": [
      "Le directeur",
      "Une recrue",
      "Le directeur",
      "Une recrue",
      "Le directeur",
      "Une recrue"
    ]
  },
  {
    "opening": "Ça, c'est bien. Surtout, elles ne touchent pas aux réglages si elles ne savent pas faire.",
    "speakers": [
      "Kevin"
    ]
  },
  {
    "opening": "Vous arrivez à reconnaître les défauts toutes seules ?",
    "speakers": [
      "Le directeur"
    ]
  },
  {
    "opening": "Il devait nous montrer, dit la première.",
    "speakers": [
      "La première recrue",
      "La seconde recrue"
    ]
  },
  {
    "opening": "Vous leur avez montré des dépannages ?",
    "speakers": [
      "Le directeur",
      "Kevin",
      "Le directeur",
      "Kevin"
    ]
  },
  {
    "opening": "Et quand les autres recrues vont arriver, on fait comment ?",
    "speakers": [
      "Le directeur"
    ]
  },
  {
    "opening": "Juste deux heures.",
    "speakers": [
      "Le chef d’atelier"
    ]
  },
  {
    "opening": "Je vous le rends après, promit le chef.",
    "speakers": [
      "Le chef d’atelier"
    ]
  },
  {
    "opening": "Bon. Si Kevin reste avec les deux nouvelles, qui termine la commande de ce soir ?",
    "speakers": [
      "Le directeur",
      "Le responsable de production",
      "Le directeur",
      "Le responsable de production",
      "Le directeur"
    ]
  },
  {
    "opening": "Ça va coincer pour les prochaines livraisons.",
    "speakers": [
      "Le chef d’atelier"
    ]
  },
  {
    "opening": "Sinon, j'y vais. Franchement, en deux heures, c'est réglé.",
    "speakers": [
      "Kevin",
      "Claire",
      "Kevin",
      "Claire"
    ]
  },
  {
    "opening": "On peut faire fabriquer certaines pièces ailleurs ?",
    "speakers": [
      "Le directeur",
      "Le responsable de production",
      "Le directeur",
      "Le responsable de production",
      "Le directeur",
      "Le responsable de production",
      "Le directeur",
      "Le responsable de production"
    ]
  },
  {
    "opening": "Vous êtes sûre que c'est bon ?",
    "speakers": [
      "Le directeur",
      "Claire",
      "Le directeur"
    ]
  },
  {
    "opening": "Je vais faire un tour.",
    "speakers": [
      "Kevin",
      "Une recrue",
      "Kevin",
      "Une recrue",
      "Kevin"
    ]
  },
  {
    "opening": "Ça va ?",
    "speakers": [
      "Kevin",
      "Un collègue",
      "Kevin",
      "Un collègue",
      "Kevin",
      "Un collègue"
    ]
  },
  {
    "opening": "Tu sais que tu peux m'appeler si t'as un doute ?",
    "speakers": [
      "Kevin",
      "Un collègue",
      "Kevin",
      "Un collègue"
    ]
  },
  {
    "opening": "Oui ?",
    "speakers": [
      "Kevin"
    ]
  },
  {
    "opening": "Kevin ? Vous êtes où ?",
    "speakers": [
      "Une recrue",
      "Kevin",
      "Une recrue",
      "Kevin",
      "Une recrue"
    ]
  }
];

/**
 * Composer statiquement les prises de parole selon le même contrat visuel que
 * Sophie et Nathalie. Le texte littéraire (y compris les incises) reste intact,
 * seul le tiret de réplique devient une indication de mise en page.
 * Toute modification de la distribution ou du nombre de dialogues bloque le build.
 */
export function renderClaireKevinV75Dialogue(markdownBody: string):string {
 if(typeof markdownBody!=='string'||!markdownBody.includes("Kevin R. avait huit heures dans sa journée."))throw new Error('Claire/Kevin V7.5 : source inattendue');
 const blocks=markdownBody.replace(/\r\n/g,'\n').trim().split(/\n[ \t]*\n+/).map(s=>s.trim()).filter(Boolean);
 const isTurn=(s:string)=>/^—[ \t]+/.test(s);
 const output:string[]=[],used=new Set<string>();
 let turns=0,paragraphs=0,headings=0;
 for(let i=0;i<blocks.length;){
  const b=blocks[i];
  if(/^## /.test(b)){output.push('<h2>'+escapeHtml(b.slice(3))+'</h2>');headings++;i++;continue;}
  if(/^#{1,6} /.test(b)||b==='---')throw new Error('Claire/Kevin V7.5 : structure non reconnue');
  if(!isTurn(b)){output.push('<p>'+escapeHtml(b)+'</p>');paragraphs++;i++;continue;}
  const group:string[]=[];
  while(i<blocks.length&&isTurn(blocks[i]))group.push(blocks[i++]);
  const opening=group[0].replace(/^—[ \t]*/,'');
  const candidates=claireKevinV75.filter(x=>opening===x.opening);
  if(candidates.length!==1||used.has(candidates[0]?.opening))throw new Error('Claire/Kevin V7.5 : dialogue non attribué « '+opening.slice(0,80)+' ».');
  const spec=candidates[0];
  if(group.length!==spec.speakers.length)throw new Error('Claire/Kevin V7.5 : nombre de répliques modifié pour « '+spec.opening+' »');
  used.add(spec.opening);
  output.push('<div class="fiction-dialogue" role="group" aria-label="Dialogue" data-dialogue-verified="claire-kevin-v7-5">');
  group.forEach((line,j)=>{
   const words=line.replace(/^—[ \t]*/,'');
   output.push('<div class="fiction-dialogue-turn"><span class="fiction-dialogue-speaker">'+escapeHtml(spec.speakers[j])+'</span><p class="fiction-dialogue-line">'+escapeHtml(words)+'</p></div>');
   turns++;
  });
  output.push('</div>');
 }
 if(used.size!==27||turns!==74||paragraphs!==141||headings!==4){
  throw new Error('Claire/Kevin V7.5 : récit modifié ('+used.size+' groupes, '+turns+' répliques, '+paragraphs+' paragraphes, '+headings+' intertitres).');
 }
 return output.join('\n');
}

/**
 * Sophie M., V9.1a validée le 25 novembre 2026.
 * Attribution manuelle de 136 répliques en 46 groupes. Aucun automatisme
 * d'alternance : chacun conserve son personnage même après une incise.
 * Empreinte calculée sur les 277 paragraphes/séparateurs exacts du manuscrit.
 */
const sophieV91a: readonly DialogueGroup[] = [
  {
    "opening": "Malik, vous pouvez réparer la machine sans l'arrêter ?",
    "speakers": [
      "Philippe",
      "Malik",
      "Philippe",
      "Malik"
    ]
  },
  {
    "opening": "Il vous faut combien de temps, exactement ?",
    "speakers": [
      "Philippe",
      "Malik",
      "Philippe",
      "Malik"
    ]
  },
  {
    "opening": "Six interventions de six heures, ça ferait trente-six heures.",
    "speakers": [
      "Philippe",
      "Malik",
      "Philippe",
      "Malik"
    ]
  },
  {
    "opening": "Et trois fois douze heures ?",
    "speakers": [
      "Philippe"
    ]
  },
  {
    "opening": "Il va tous nous les faire ?",
    "speakers": [
      "Malik"
    ]
  },
  {
    "opening": "Si on démarre la réparation jeudi après le départ du camion ?",
    "speakers": [
      "Sophie",
      "Malik",
      "Sophie"
    ]
  },
  {
    "opening": "Prévenez-moi quand vous aurez choisi votre jeudi.",
    "speakers": [
      "Malik"
    ]
  },
  {
    "opening": "Pourquoi vous en faites moins ?",
    "speakers": [
      "Sophie",
      "Un ouvrier",
      "Sophie",
      "Un ouvrier",
      "Sophie"
    ]
  },
  {
    "opening": "Vous en êtes à combien ?",
    "speakers": [
      "Sophie"
    ]
  },
  {
    "opening": "Celles-là, elles sont bonnes ?",
    "speakers": [
      "Sophie",
      "Un ouvrier",
      "Sophie",
      "Un ouvrier",
      "Sophie"
    ]
  },
  {
    "opening": "Vous avez gagné du temps ?",
    "speakers": [
      "Philippe",
      "Sophie",
      "Philippe",
      "Sophie",
      "Philippe"
    ]
  },
  {
    "opening": "Attendez, on voit toutes les pièces ratées.",
    "speakers": [
      "Philippe",
      "Sophie",
      "Philippe"
    ]
  },
  {
    "opening": "Vous voulez que je vous installe une deuxième benne ? On pourrait doubler les résultats.",
    "speakers": [
      "Malik",
      "Sophie"
    ]
  },
  {
    "opening": "T'en as combien de bonnes ?",
    "speakers": [
      "Sophie",
      "Un ouvrier",
      "Sophie",
      "Un ouvrier",
      "Sophie"
    ]
  },
  {
    "opening": "Tu veux que je réponde ?",
    "speakers": [
      "Un ouvrier",
      "Sophie"
    ]
  },
  {
    "opening": "Il ne faudrait pas que les problèmes de qualité nous empêchent de voir les résultats de production, explique Philippe.",
    "speakers": [
      "Philippe",
      "Sophie",
      "Philippe",
      "Sophie"
    ]
  },
  {
    "opening": "Il faut d'abord qu'on mesure les conséquences de l'arrêt, répond Philippe.",
    "speakers": [
      "Philippe",
      "Malik",
      "Philippe"
    ]
  },
  {
    "opening": "Attendez jeudi. Après, je vous la laisse.",
    "speakers": [
      "Sophie"
    ]
  },
  {
    "opening": "Tu me la laisses dans quel état ?",
    "speakers": [
      "Malik"
    ]
  },
  {
    "opening": "C'est pas possible. Refaites les contrôles.",
    "speakers": [
      "Sophie"
    ]
  },
  {
    "opening": "Vous avez utilisé le même appareil ?",
    "speakers": [
      "Sophie",
      "Un ouvrier",
      "Sophie",
      "Un ouvrier"
    ]
  },
  {
    "opening": "Vous pensez pouvoir en sortir combien d'ici jeudi ?",
    "speakers": [
      "Sophie"
    ]
  },
  {
    "opening": "Même en tournant sans arrêt ?",
    "speakers": [
      "Sophie",
      "Un ouvrier",
      "Sophie",
      "Un ouvrier"
    ]
  },
  {
    "opening": "Tu veux qu'on continue ?",
    "speakers": [
      "Un ouvrier"
    ]
  },
  {
    "opening": "Attends.",
    "speakers": [
      "Sophie"
    ]
  },
  {
    "opening": "Tu peux toujours la réparer en trente-six heures ?",
    "speakers": [
      "Sophie",
      "Malik",
      "Sophie"
    ]
  },
  {
    "opening": "Maintenant ?",
    "speakers": [
      "Malik",
      "Sophie",
      "Malik",
      "Sophie",
      "Malik",
      "Sophie",
      "Malik",
      "Sophie",
      "Malik"
    ]
  },
  {
    "opening": "Ça fait trois semaines que tu me casses les couilles pour réparer cette machine.",
    "speakers": [
      "Sophie",
      "Malik"
    ]
  },
  {
    "opening": "C'est bon ? demande Sophie.",
    "speakers": [
      "Sophie",
      "Malik",
      "Sophie",
      "Malik"
    ]
  },
  {
    "opening": "Qui a décidé ça ?",
    "speakers": [
      "Philippe",
      "Sophie",
      "Philippe",
      "Sophie"
    ]
  },
  {
    "opening": "J'avais coupé la sonnerie.",
    "speakers": [
      "Philippe",
      "Sophie",
      "Philippe"
    ]
  },
  {
    "opening": "Philippe, ça va me prendre un temps fou de ressortir tout ça.",
    "speakers": [
      "La comptable",
      "Philippe",
      "La comptable",
      "Philippe"
    ]
  },
  {
    "opening": "Vous avez récupéré combien ? demande Sophie.",
    "speakers": [
      "Sophie",
      "Philippe",
      "Sophie"
    ]
  },
  {
    "opening": "Vous savez ce que représente ce client pour nous ?",
    "speakers": [
      "Philippe",
      "Sophie",
      "Philippe",
      "Sophie",
      "Philippe"
    ]
  },
  {
    "opening": "On ne pourra pas livrer jeudi ?",
    "speakers": [
      "Philippe",
      "Sophie",
      "Philippe",
      "Sophie"
    ]
  },
  {
    "opening": "Putain...",
    "speakers": [
      "Philippe"
    ]
  },
  {
    "opening": "Sur le fond, je comprends votre décision.",
    "speakers": [
      "Philippe",
      "Sophie",
      "Philippe"
    ]
  },
  {
    "opening": "Lui aussi. Il est en train de le régler.",
    "speakers": [
      "Sophie"
    ]
  },
  {
    "opening": "Nous avons décidé de prendre des mesures exceptionnelles pour sécuriser la qualité de votre commande.",
    "speakers": [
      "Le commercial",
      "Le client",
      "Le commercial",
      "Le client",
      "Le commercial",
      "Le client"
    ]
  },
  {
    "opening": "Ce que je peux vous assurer, c'est que nos équipes sont pleinement mobilisées.",
    "speakers": [
      "Le commercial",
      "Le client"
    ]
  },
  {
    "opening": "Je pourrai avoir le reste de ma commande quand ?",
    "speakers": [
      "Le client",
      "Le commercial",
      "Le client",
      "Le commercial",
      "Le client"
    ]
  },
  {
    "opening": "C'est bon ?",
    "speakers": [
      "Sophie",
      "Malik",
      "Sophie"
    ]
  },
  {
    "opening": "Attends, je vais refaire les contrôles.",
    "speakers": [
      "Malik",
      "Sophie"
    ]
  },
  {
    "opening": "Je crois qu'on a tous démontré notre capacité à prendre des décisions difficiles.",
    "speakers": [
      "Philippe"
    ]
  },
  {
    "opening": "Moi, ça fait trois semaines que je demandais qu'on l'arrête.",
    "speakers": [
      "Malik",
      "Philippe"
    ]
  },
  {
    "opening": "Qu'est-ce qu'il y a ? lui demande Philippe.",
    "speakers": [
      "Philippe",
      "Sophie"
    ]
  }
];
function sophieV91aFingerprint(s:string):string {
 let h=2166136261>>>0;
 for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;
 return h.toString(16).padStart(8,'0');
}
const SOPHIE_V91A_FINGERPRINT="97f70b30";
export function renderSophieV91aDialogue(markdownBody:string):string {
 if(typeof markdownBody!=='string'||!markdownBody.includes('Lundi matin, Philippe D.')||!markdownBody.includes("Puis tend le document à Sophie pour qu'elle signe."))throw new Error('Sophie V9.1a : manuscrit inattendu');
 const blocks=markdownBody.replace(/\r\n/g,'\n').trim().split(/\n[ \t]*\n+/).map(x=>x.trim()).filter(Boolean);
 if(sophieV91aFingerprint(blocks.join('\n\n'))!==SOPHIE_V91A_FINGERPRINT)throw new Error('Sophie V9.1a : intégrité du manuscrit non concordante avec Drive — contrôle manuel requis');
 const isTurn=(x:string)=>/^—[ \t]+/.test(x);
 const result:string[]=[],used=new Set<string>();
 let turns=0,narrative=0,dividers=0;
 for(let i=0;i<blocks.length;){
  const line=blocks[i];
  if(line==='***'){result.push('<hr aria-hidden="true"/>');dividers++;i++;continue;}
  if(/^#{1,6} /.test(line)||line==='---')throw new Error('Sophie V9.1a : séparateur inattendu');
  if(!isTurn(line)){result.push('<p>'+escapeHtml(line)+'</p>');narrative++;i++;continue;}
  const group:string[]=[];
  while(i<blocks.length&&isTurn(blocks[i]))group.push(blocks[i++]);
  const first=group[0].replace(/^—[ \t]*/,'');
  const candidates=sophieV91a.filter(x=>x.opening===first);
  if(candidates.length!==1||used.has(candidates[0]?.opening))throw new Error('Sophie V9.1a : groupe non attribué « '+first.slice(0,72)+' »');
  const spec=candidates[0];
  if(group.length!==spec.speakers.length)throw new Error('Sophie V9.1a : taille de groupe modifiée « '+first.slice(0,72)+' »');
  used.add(spec.opening);
  result.push('<div class="fiction-dialogue" role="group" aria-label="Dialogue" data-dialogue-verified="sophie-v9-1a">');
  group.forEach((p,j)=>{
   const words=p.replace(/^—[ \t]*/,'');
   result.push('<div class="fiction-dialogue-turn"><span class="fiction-dialogue-speaker">'+escapeHtml(spec.speakers[j])+'</span><p class="fiction-dialogue-line">'+escapeHtml(words)+'</p></div>');
   turns++;
  });
  result.push('</div>');
 }
 if(used.size!==46||turns!==136||narrative!==133||dividers!==8)throw new Error('Sophie V9.1a : structure modifiée ('+used.size+' groupes, '+turns+' répliques, '+narrative+' narratifs, '+dividers+' séparateurs)');
 return result.join('\n');
}

/**
 * Claire M. et Kevin R. V8.1, manuscrit corrigé et validé le 25-11-2026.
 * Source unique : Google Drive 111zUwMrwFEbKW-RqA3sEKxa88Uj77U9W5RCJ7RO6284.
 * 47 groupes, 105 répliques attribuées en contexte. Étiquette générique
 * « Une recrue » uniquement quand l'ouvrière n'est pas identifiable.
 * Aucun automatisme d'alternance ; l'empreinte contrôle tout le récit.
 */
const claireKevinV81:readonly DialogueGroup[]=[
  {
    "opening": "Bon, les filles. Aujourd'hui, je vais vous apprendre à reconnaître une bonne pièce.",
    "speakers": [
      "Kevin"
    ]
  },
  {
    "opening": "Celle-là est bonne. L'autre a un défaut. Vous voyez la différence ?",
    "speakers": [
      "Kevin"
    ]
  },
  {
    "opening": "Ouais ?... Quoi ?... Encore ?... Putain, bouge pas, j'arrive.",
    "speakers": [
      "Kevin"
    ]
  },
  {
    "opening": "Je reviens dans cinq minutes.",
    "speakers": [
      "Kevin"
    ]
  },
  {
    "opening": "Vous savez quoi ? Venez avec moi, ça va vous intéresser.",
    "speakers": [
      "Kevin"
    ]
  },
  {
    "opening": "Alors, cette première matinée ?",
    "speakers": [
      "Claire",
      "Kevin",
      "Claire"
    ]
  },
  {
    "opening": "C'est exactement pour ça que je vous ai réunis, lui expliqua Claire.",
    "speakers": [
      "Claire"
    ]
  },
  {
    "opening": "Le problème, c'est qu'au moindre truc, on m'appelle. Un réglage, on m'appelle. Une pièce qui déconne, on m'appelle. Même quand je suis aux chiottes, on m'appelle.",
    "speakers": [
      "Kevin"
    ]
  },
  {
    "opening": "Et vous êtes obligé d'intervenir à chaque fois ?",
    "speakers": [
      "Claire",
      "Kevin"
    ]
  },
  {
    "opening": "Mais les collègues vous avaient demandé quelque chose ? demanda Claire.",
    "speakers": [
      "Claire",
      "Kevin"
    ]
  },
  {
    "opening": "Il faut absolument qu'on vous laisse tranquilles pendant les formations.",
    "speakers": [
      "Claire",
      "Kevin",
      "Claire",
      "Kevin"
    ]
  },
  {
    "opening": "Vous pouvez rester encore un peu ? Ce que vous nous racontez est vraiment intéressant.",
    "speakers": [
      "Claire"
    ]
  },
  {
    "opening": "Bon, je peux retourner voir mes nouvelles ? demanda Kevin.",
    "speakers": [
      "Kevin",
      "Claire"
    ]
  },
  {
    "opening": "Onze interventions ? demanda le directeur.",
    "speakers": [
      "Le directeur",
      "Kevin"
    ]
  },
  {
    "opening": "Et les deux nouvelles, elles ont appris quoi ?",
    "speakers": [
      "Le directeur"
    ]
  },
  {
    "opening": "Alors, qu'est-ce que vous savez faire maintenant ? demanda le directeur.",
    "speakers": [
      "Le directeur",
      "La première recrue"
    ]
  },
  {
    "opening": "Très bien ! Et comment vous le voyez ?",
    "speakers": [
      "Claire",
      "La première recrue"
    ]
  },
  {
    "opening": "Elles exagèrent.",
    "speakers": [
      "Kevin",
      "La seconde recrue"
    ]
  },
  {
    "opening": "Et si une pièce sort avec un défaut ?",
    "speakers": [
      "Le directeur",
      "Une recrue",
      "Le directeur",
      "Une recrue",
      "Le directeur",
      "Une recrue"
    ]
  },
  {
    "opening": "Ça, c'est bien. Surtout, elles ne touchent pas aux réglages si elles ne savent pas faire.",
    "speakers": [
      "Kevin"
    ]
  },
  {
    "opening": "Mais vous savez reconnaître les défauts toutes seules ?",
    "speakers": [
      "Le directeur"
    ]
  },
  {
    "opening": "Il devait nous montrer, répondit la première.",
    "speakers": [
      "La première recrue",
      "La seconde recrue"
    ]
  },
  {
    "opening": "Vous avez quand même vu plusieurs dépannages !",
    "speakers": [
      "Kevin",
      "Une recrue",
      "Kevin",
      "Une recrue"
    ]
  },
  {
    "opening": "Elles sauraient les refaire ?",
    "speakers": [
      "Le directeur"
    ]
  },
  {
    "opening": "Non. Elles savent que je sais.",
    "speakers": [
      "Kevin"
    ]
  },
  {
    "opening": "Vous avez passé combien d'heures avec elles, réellement ?",
    "speakers": [
      "Le directeur",
      "Claire"
    ]
  },
  {
    "opening": "On garde quand même les dépannages dans le bilan ? demanda-t-il.",
    "speakers": [
      "Kevin",
      "Claire"
    ]
  },
  {
    "opening": "Je peux organiser une petite réunion avec les autres formateurs pour leur expliquer les problèmes que j'ai rencontrés.",
    "speakers": [
      "Kevin"
    ]
  },
  {
    "opening": "Non, Kevin.",
    "speakers": [
      "Claire"
    ]
  },
  {
    "opening": "J'ai besoin de toi. Deux heures, maximum.",
    "speakers": [
      "Le chef d'atelier"
    ]
  },
  {
    "opening": "Kevin doit former les deux nouvelles.",
    "speakers": [
      "Claire",
      "Le chef d'atelier"
    ]
  },
  {
    "opening": "Mais je sais ce qu'elle a, sa machine !",
    "speakers": [
      "Kevin",
      "Claire"
    ]
  },
  {
    "opening": "On fait comment pour la commande de ce soir ?",
    "speakers": [
      "Le chef d'atelier"
    ]
  },
  {
    "opening": "Et les quatre autres formateurs ? demanda-t-il.",
    "speakers": [
      "Le directeur",
      "Claire",
      "Le directeur",
      "Le responsable de production",
      "Le directeur",
      "Le responsable de production",
      "Le directeur"
    ]
  },
  {
    "opening": "On va avoir du retard.",
    "speakers": [
      "Le responsable de production"
    ]
  },
  {
    "opening": "Franchement, je peux vous régler ça en deux heures.",
    "speakers": [
      "Kevin"
    ]
  },
  {
    "opening": "Et tes deux nouvelles ?",
    "speakers": [
      "Claire",
      "Kevin",
      "Claire"
    ]
  },
  {
    "opening": "On peut faire fabriquer certaines pièces ailleurs ?",
    "speakers": [
      "Le directeur",
      "Le responsable de production",
      "Le directeur",
      "Le responsable de production",
      "Le directeur",
      "Le responsable de production",
      "Le directeur",
      "Le responsable de production"
    ]
  },
  {
    "opening": "Bon. Kevin reste avec les deux nouvelles.",
    "speakers": [
      "Le directeur"
    ]
  },
  {
    "opening": "Vous êtes sûre que c'est bon ?",
    "speakers": [
      "Le directeur",
      "Claire",
      "Le directeur"
    ]
  },
  {
    "opening": "Hier, on comptait ce qu'on devait faire. Là, on compte ce qu'on a fait.",
    "speakers": [
      "Claire"
    ]
  },
  {
    "opening": "Ah ouais. C'est bien.",
    "speakers": [
      "Kevin"
    ]
  },
  {
    "opening": "Je vais faire un tour.",
    "speakers": [
      "Kevin",
      "Une recrue",
      "Kevin",
      "Une recrue",
      "Kevin"
    ]
  },
  {
    "opening": "Ça va ?",
    "speakers": [
      "Kevin",
      "Un collègue",
      "Kevin",
      "Un collègue",
      "Kevin",
      "Un collègue"
    ]
  },
  {
    "opening": "Tu sais que tu peux m'appeler si t'as un doute ?",
    "speakers": [
      "Kevin",
      "Un collègue",
      "Kevin",
      "Un collègue"
    ]
  },
  {
    "opening": "Oui ?",
    "speakers": [
      "Kevin"
    ]
  },
  {
    "opening": "Kevin ? Vous êtes où ?",
    "speakers": [
      "Une recrue",
      "Kevin",
      "Une recrue",
      "Kevin",
      "Une recrue"
    ]
  }
];
function claireKevinV81Fingerprint(s:string):string {
 let h=2166136261>>>0;
 for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;
 return h.toString(16).padStart(8,'0');
}
const CLAIRE_KEVIN_V81_MANUSCRIPT_FINGERPRINT="376506e6";
export function renderClaireKevinV81Dialogue(markdownBody:string):string {
 if(typeof markdownBody!=='string'||!markdownBody.includes("Kevin R. avait huit heures dans sa journée.")||
 !markdownBody.includes("Dans cinq minutes ?"))throw new Error('Claire/Kevin V8.1 : manuscrit inconnu');
 const blocks=markdownBody.replace(/\r\n/g,'\n').trim().split(/\n[ \t]*\n+/).map(x=>x.trim()).filter(Boolean);
 if(claireKevinV81Fingerprint(blocks.join('\n\n'))!==CLAIRE_KEVIN_V81_MANUSCRIPT_FINGERPRINT)
  throw new Error('Claire/Kevin V8.1 : empreinte intégrale non concordante avec le manuscrit validé — relecture obligatoire');
 const result:string[]=[],seen=new Set<string>(),isTurn=(s:string)=>/^—[ \t]+/.test(s);
 let headings=0,breaks=0,narrative=0,turns=0;
 for(let i=0;i<blocks.length;){
  const b=blocks[i];
  if(/^## /.test(b)){result.push('<h2>'+escapeHtml(b.slice(3))+'</h2>');headings++;i++;continue;}
  if(b==='***'){result.push('<hr aria-hidden="true"/>');breaks++;i++;continue;}
  if(/^#{1,6} /.test(b)||b==='---')throw new Error('Claire/Kevin V8.1 : structure inattendue');
  if(!isTurn(b)){result.push('<p>'+escapeHtml(b)+'</p>');narrative++;i++;continue;}
  const lines:string[]=[];
  while(i<blocks.length&&isTurn(blocks[i]))lines.push(blocks[i++]);
  const first=lines[0].replace(/^—[ \t]*/,'');
  const candidates=claireKevinV81.filter(x=>x.opening===first);
  if(candidates.length!==1||seen.has(first))throw new Error('Claire/Kevin V8.1 : groupe sans attribution unique « '+first.slice(0,70)+' »');
  const spec=candidates[0];
  if(lines.length!==spec.speakers.length)throw new Error('Claire/Kevin V8.1 : nombre de répliques non concordant « '+first.slice(0,70)+' »');
  seen.add(first);
  result.push('<div class="fiction-dialogue" role="group" aria-label="Dialogue" data-dialogue-verified="claire-kevin-v8-1">');
  lines.forEach((line,j)=>{
   const words=line.replace(/^—[ \t]*/,'');
   result.push('<div class="fiction-dialogue-turn"><span class="fiction-dialogue-speaker">'+escapeHtml(spec.speakers[j])+'</span><p class="fiction-dialogue-line">'+escapeHtml(words)+'</p></div>');
   turns++;
  });
  result.push('</div>');
 }
 if(seen.size!==47||turns!==105||narrative!==153||headings!==5||breaks!==5)
  throw new Error('Claire/Kevin V8.1 : structure non conforme ('+seen.size+' groupes, '+turns+' répliques, '+narrative+' narratifs, '+headings+' intertitres, '+breaks+' scènes)');
 return result.join('\n');
}

/**
 * Nathalie B. — manuscrit populaire corrigé validé le 25 novembre 2026.
 * Source exclusive : Google Drive 1RSd9Wyfm16g7u1LakU0wYuv7tX6L7_n-YcAcD1ml_Zc.
 * 118 prises de parole dans 41 groupes, attribution relue sur le récit ;
 * aucune alternance automatique. Si les locuteurs ne sont pas identifiables,
 * conserver l'étiquette collective indiquée dans la fiction.
 */
const nathalieNov25:readonly DialogueGroup[]=[
  {
    "opening": "Il faut réduire notre dépendance aux facteurs humains, explique-t-elle régulièrement.",
    "speakers": [
      "Nathalie",
      "Une ouvrière",
      "Nathalie",
      "Une ouvrière"
    ]
  },
  {
    "opening": "On économise combien ?",
    "speakers": [
      "Vincent",
      "Nathalie"
    ]
  },
  {
    "opening": "Et on pourra livrer combien de commandes en plus ?",
    "speakers": [
      "Vincent",
      "Nathalie"
    ]
  },
  {
    "opening": "Mais les trois millions, c'est sûr ?",
    "speakers": [
      "Vincent",
      "Nathalie",
      "Vincent"
    ]
  },
  {
    "opening": "Pourquoi il la pose là ?",
    "speakers": [
      "Vincent",
      "Nathalie",
      "Vincent",
      "Nathalie"
    ]
  },
  {
    "opening": "Ça fait combien de temps qu'elles sont là ?",
    "speakers": [
      "Vincent",
      "Nathalie",
      "Vincent",
      "Nathalie",
      "Vincent",
      "Nathalie",
      "Vincent",
      "Nathalie"
    ]
  },
  {
    "opening": "Donc on va payer trois millions pour qu'elles arrivent vingt secondes plus tôt dans la queue ?",
    "speakers": [
      "Vincent",
      "Nathalie",
      "Vincent"
    ]
  },
  {
    "opening": "Il faudrait aussi moins de monde pour faire certaines opérations. Et on éviterait des gestes pénibles aux ouvriers.",
    "speakers": [
      "Nathalie",
      "Vincent",
      "Nathalie",
      "Vincent"
    ]
  },
  {
    "opening": "Et le robot, il va faire tout ça ?",
    "speakers": [
      "Mina",
      "Nathalie",
      "Mina",
      "Nathalie"
    ]
  },
  {
    "opening": "Et vous avez besoin que je lui apprenne autre chose ou je peux commencer à chercher du boulot ?",
    "speakers": [
      "Mina",
      "Nathalie",
      "Mina",
      "Nathalie",
      "Mina",
      "Nathalie",
      "Mina"
    ]
  },
  {
    "opening": "Ça, par contre, si votre robot peut le faire à ma place, je veux bien.",
    "speakers": [
      "Mina",
      "L'ingénieur",
      "Mina"
    ]
  },
  {
    "opening": "Aucun problème, répond Nathalie.",
    "speakers": [
      "Nathalie",
      "Mina",
      "Nathalie",
      "Mina"
    ]
  },
  {
    "opening": "Comment vous décidez quelle commande doit passer en premier ?",
    "speakers": [
      "Le consultant",
      "Nathalie",
      "Le consultant"
    ]
  },
  {
    "opening": "Sauf quand on a un client important qui nous demande de faire passer une autre commande.",
    "speakers": [
      "Nathalie"
    ]
  },
  {
    "opening": "Mais attention, tous les clients importants ne sont pas prioritaires en permanence.",
    "speakers": [
      "Nathalie"
    ]
  },
  {
    "opening": "Vous avez une liste de ces clients ?",
    "speakers": [
      "Le consultant",
      "Nathalie"
    ]
  },
  {
    "opening": "Et quand vous avez deux commandes urgentes de deux clients importants ?",
    "speakers": [
      "Le consultant",
      "Nathalie",
      "Le consultant",
      "Nathalie",
      "Le consultant"
    ]
  },
  {
    "opening": "Vous savez, vingt-sept ans d'expérience, ça ne se résume pas à quelques lignes dans un ordinateur.",
    "speakers": [
      "Nathalie",
      "Le consultant"
    ]
  },
  {
    "opening": "Mina a bien expliqué son travail à l'ingénieur.",
    "speakers": [
      "Vincent",
      "Nathalie",
      "Vincent",
      "Nathalie",
      "Vincent",
      "Nathalie",
      "Vincent"
    ]
  },
  {
    "opening": "On peut continuer ? J'ai encore du boulot, moi.",
    "speakers": [
      "Nathalie"
    ]
  },
  {
    "opening": "Vous verrez, avec l'expérience, ça devient assez naturel.",
    "speakers": [
      "Nathalie"
    ]
  },
  {
    "opening": "Je veux que toutes les propositions de l'intelligence artificielle soient vérifiées par un humain.",
    "speakers": [
      "Nathalie",
      "Le consultant",
      "Nathalie",
      "Le consultant",
      "Nathalie"
    ]
  },
  {
    "opening": "On y est presque, répond Nathalie.",
    "speakers": [
      "Nathalie"
    ]
  },
  {
    "opening": "On peut aller voir les ouvriers, maintenant ?",
    "speakers": [
      "Le consultant",
      "Nathalie",
      "Le consultant",
      "Nathalie"
    ]
  },
  {
    "opening": "Nathalie ?",
    "speakers": [
      "Vincent",
      "Nathalie",
      "Vincent",
      "Nathalie",
      "Vincent"
    ]
  },
  {
    "opening": "Vous avez été payé pour faire les cinq ?",
    "speakers": [
      "Vincent"
    ]
  },
  {
    "opening": "Vincent, il y a plein d'autres améliorations.",
    "speakers": [
      "Nathalie",
      "Vincent",
      "Nathalie",
      "Vincent",
      "Nathalie",
      "Vincent",
      "Nathalie"
    ]
  },
  {
    "opening": "Bon. Si personne n'a d'objection, j'aimerais bien qu'on aille voir les putains de pièces.",
    "speakers": [
      "Vincent"
    ]
  },
  {
    "opening": "C'est quoi ?",
    "speakers": [
      "Mina",
      "Le consultant"
    ]
  },
  {
    "opening": "Elles passent pas toutes par là.",
    "speakers": [
      "Mina"
    ]
  },
  {
    "opening": "Lesquelles ?",
    "speakers": [
      "Le consultant",
      "Mina"
    ]
  },
  {
    "opening": "Celles-là, par exemple, elles devaient passer après, explique Mina.",
    "speakers": [
      "Mina",
      "Le consultant",
      "Mina",
      "Le consultant"
    ]
  },
  {
    "opening": "Et celles-là ?",
    "speakers": [
      "Le consultant"
    ]
  },
  {
    "opening": "Lui aussi, il voulait passer avant.",
    "speakers": [
      "Mina"
    ]
  },
  {
    "opening": "Vous vous êtes parlé ?",
    "speakers": [
      "Vincent",
      "Un responsable",
      "Vincent"
    ]
  },
  {
    "opening": "Moi, du moment que vous me dites dans quel ordre je dois bosser...",
    "speakers": [
      "Mina"
    ]
  },
  {
    "opening": "Et si on fabrique les pièces vingt secondes plus vite, ça change quoi ?",
    "speakers": [
      "Vincent",
      "Mina"
    ]
  },
  {
    "opening": "Attention, Vincent. On ne peut pas prendre une décision à trois millions d'euros sur le témoignage d'une seule opératrice.",
    "speakers": [
      "Nathalie",
      "Le consultant"
    ]
  },
  {
    "opening": "C'est pour ça que je demande depuis cinq versions qu'on rencontre les autres.",
    "speakers": [
      "Le consultant"
    ]
  },
  {
    "opening": "Vous pourriez nous aider ?",
    "speakers": [
      "Le consultant",
      "Mina"
    ]
  },
  {
    "opening": "Faudra juste quelqu'un pour me remplacer.",
    "speakers": [
      "Mina"
    ]
  }
];
function nathalieNov25Fingerprint(s:string):string {
 let h=2166136261>>>0;
 for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;
 return h.toString(16).padStart(8,'0');
}
const NATHALIE_NOV25_FINGERPRINT="b6d2db6f";
export function renderNathalieNov25Dialogue(markdownBody:string):string {
 if(typeof markdownBody!=='string'||!markdownBody.includes("Nathalie B. travaille dans l'industrie depuis vingt-sept ans.")||
 !markdownBody.includes("Nathalie lui demande laquelle elle doit signer."))throw new Error('Nathalie 25-11 : manuscrit inconnu');
 const blocks=markdownBody.replace(/\r\n/g,'\n').trim().split(/\n[ \t]*\n+/).map(x=>x.trim()).filter(Boolean);
 if(nathalieNov25Fingerprint(blocks.join('\n\n'))!==NATHALIE_NOV25_FINGERPRINT)
  throw new Error('Nathalie 25-11 : empreinte intégrale du manuscrit Drive divergente ; relire et revalider les voix');
 const result:string[]=[],seen=new Set<string>(),isTurn=(s:string)=>/^—[ \t]+/.test(s);
 let headings=0,breaks=0,narrative=0,turns=0;
 for(let i=0;i<blocks.length;){
  const b=blocks[i];
  if(/^## /.test(b)){result.push('<h2>'+escapeHtml(b.slice(3))+'</h2>');headings++;i++;continue;}
  if(b==='***'){result.push('<hr aria-hidden="true"/>');breaks++;i++;continue;}
  if(/^#{1,6} /.test(b)||b==='---')throw new Error('Nathalie 25-11 : séparateur inattendu');
  if(!isTurn(b)){result.push('<p>'+escapeHtml(b)+'</p>');narrative++;i++;continue;}
  const lines:string[]=[];
  while(i<blocks.length&&isTurn(blocks[i]))lines.push(blocks[i++]);
  const first=lines[0].replace(/^—[ \t]*/,'');
  const matches=nathalieNov25.filter(x=>x.opening===first);
  if(matches.length!==1||seen.has(first))throw new Error('Nathalie 25-11 : groupe non attribué « '+first.slice(0,70)+' »');
  const spec=matches[0];
  if(lines.length!==spec.speakers.length)throw new Error('Nathalie 25-11 : nombre de répliques modifié dans « '+first.slice(0,70)+' »');
  seen.add(first);
  result.push('<div class="fiction-dialogue" role="group" aria-label="Dialogue" data-dialogue-verified="nathalie-2026-11-25">');
  lines.forEach((line,j)=>{
   const words=line.replace(/^—[ \t]*/,'');
   result.push('<div class="fiction-dialogue-turn"><span class="fiction-dialogue-speaker">'+escapeHtml(spec.speakers[j])+'</span><p class="fiction-dialogue-line">'+escapeHtml(words)+'</p></div>');
   turns++;
  });
  result.push('</div>');
 }
 if(seen.size!==41||turns!==118||narrative!==128||headings!==6||breaks!==6)
  throw new Error('Nathalie 25-11 : structure non conforme ('+seen.size+' groupes, '+turns+' répliques, '+narrative+' narratifs, '+headings+' intertitres, '+breaks+' séparateurs)');
 return result.join('\n');
}


/** Sophie Bornée V1.2 — E07.6, 22 décembre 2026. */
const sophieV12Speakers: Record<number,string> = {"0":"Philippe Lâche","2":"Malik Agasse","3":"Philippe Lâche","4":"Malik Agasse","9":"Sophie Bornée","10":"Malik Agasse","11":"Sophie Bornée","17":"Philippe Lâche","18":"Sophie Bornée","19":"Philippe Lâche","30":"Sophie Bornée","31":"Malik Agasse","32":"Sophie Bornée","33":"Malik Agasse","39":"Sophie Bornée","40":"Philippe Lâche","41":"Sophie Bornée","43":"Philippe Lâche","44":"Sophie Bornée","45":"Philippe Lâche","47":"Philippe Lâche","49":"Sophie Bornée","54":"Le client","55":"Le commercial","56":"Le client","58":"Le client","64":"Philippe Lâche"};
export function renderSophieV12Dialogue(markdownBody:string):string {
 const blocks=markdownBody.replace(/\r\n/g,'\n').trim().split(/\n[ \t]*\n+/).map(s=>s.trim()).filter(Boolean);
 const out:string[]=[];
 if(blocks[0]==='Par Oscar Sansfroid') out.push('<p class="interview-byline">Par Oscar Sansfroid</p>'),blocks.shift();
 if(blocks.length!==70) throw new Error('Sophie V1.2 : structure inattendue');
 let previous='',open=false,turns=0;
 blocks.forEach((p,i)=>{
 const speaker=sophieV12Speakers[i];
 if(speaker){
 if(!/^—[ \t]+/.test(p))throw new Error('Sophie V1.2 : réplique manquante');
 if(!open){out.push('<div class="fiction-dialogue" role="group" aria-label="Dialogue" data-dialogue-verified="sophie-v1-2">');open=true;}
 out.push('<div class="fiction-dialogue-turn">'+(previous===speaker?'':'<span class="fiction-dialogue-speaker">'+escapeHtml(speaker)+'</span>')+'<p class="fiction-dialogue-line">'+escapeHtml(p.replace(/^—[ \t]*/,''))+'</p></div>');previous=speaker;turns++;
 }else{
 if(open){out.push('</div>');open=false;previous='';}
 if(/^—[ \t]+/.test(p))throw new Error('Sophie V1.2 : réplique non attribuée');
 out.push(p.startsWith('## ')?'<h2>'+escapeHtml(p.slice(3))+'</h2>':'<p>'+escapeHtml(p)+'</p>');
 }
 });
 if(open)out.push('</div>');
 if(turns!==27)throw new Error('Sophie V1.2 : nombre de répliques incorrect');
 return out.join('\n');
}
