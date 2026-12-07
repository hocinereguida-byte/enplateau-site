import fs from 'node:fs';
import path from 'node:path';

const root=path.resolve('dist');
const required=[
 'index.html',
 'media/index.html',
 'media/publications/index.html',
 'media/newsletter/index.html',
 'media/cycles/industrie/index.html',
 'media/cycles/immobilier/index.html',
 'media/lectures/strategie-gouvernance/index.html',
 'robots.txt'
];
const errors=[];
const read=(p)=>{const full=path.join(root,p);if(!fs.existsSync(full)){errors.push('Page absente: '+p);return '';}return fs.readFileSync(full,'utf8');};
for(const file of required)read(file);
const robots=read('robots.txt');
if(!robots.includes('Disallow: /'))errors.push('robots.txt préproduction ne bloque pas les robots.');
const pages=['media/index.html','media/publications/index.html','media/newsletter/index.html','media/cycles/industrie/index.html','media/cycles/immobilier/index.html'];
for(const page of pages){
 const content=read(page);
 if(!/name="robots"\s+content="noindex,nofollow"/.test(content))errors.push('Meta robots manquante: '+page);
}
const articlesRoot=path.join(root,'media/articles');
let articleCount=0;
const visit=(dir)=>{
 if(!fs.existsSync(dir))return;
 for(const file of fs.readdirSync(dir,{withFileTypes:true})){
  const full=path.join(dir,file.name);
  if(file.isDirectory())visit(full);
  else if(file.name==='index.html'){
   const html=fs.readFileSync(full,'utf8');articleCount++;
   const renamed={'sur-le-terrain':'Reportage','petit-entretien':'Interview','grand-entretien-approfondi':'Décryptage'}[html.match(/data-editorial-format="([^"]+)"/)?.[1]];
   if(renamed&&!html.includes('Fiction satirique · '+renamed))errors.push('Nom public de format incorrect: '+full);
   if(!/name="robots"\s+content="noindex,nofollow"/.test(html))errors.push('Article indexable en préproduction: '+full);
   if(!/rel="canonical"/.test(html))errors.push('Canonique manquant: '+full);
   if(!/application\/ld\+json/.test(html))errors.push('JSON-LD manquant: '+full);
  }
 }
};
visit(articlesRoot);

// Page d'essai indépendante : une seule version V8.7, sans création d'article CMS.
// Aucune référence depuis les catalogues ni les pages de navigation.
const trialRoute='media/essais/sophie-v8-7/index.html';
const trial=read(trialRoute);
if(trial){
 if(!/<meta name="robots" content="noindex,nofollow,noarchive,noimageindex"\s*\/?>/.test(trial))
  errors.push('Essai Sophie indexable : '+trialRoute);
 const narrative=trial.match(/<article\b[^>]*class="article article-literary"[^>]*>([\s\S]*?)<\/article>/i)?.[1]??'';
 const bodyCount=(narrative.match(/<p(?:\s|>)/g)||[]).length;
 const breaks=(narrative.match(/<hr\b/g)||[]).length;
 if(bodyCount!==155||breaks!==5)errors.push('Essai Sophie incomplet : '+bodyCount+' paragraphes, '+breaks+' séparateurs.');
 if(!trial.includes("Une usine autorise la réparation")
    ||!narrative.includes("Puis tend le document à Sophie"))
  errors.push('Titre ou chute du manuscrit Sophie V8.7 manquants.');
 if(trial.includes('Statut : Sophie M.')||trial.includes('V8.7 expérimentale'))
  errors.push('Mentions de fabrication visibles dans le manuscrit Sophie V8.7.');
 for(const rootPage of ['media/index.html','media/publications/index.html','media/conversations/index.html','media/cycles/index.html']){
  if(read(rootPage).includes('/media/essais/sophie-v8-7/'))
   errors.push('Lien non autorisé vers la page d’essai depuis '+rootPage);
 }
}

// Nathalie Solo / Lola Genzed V5.1 : comparaison intégrale du texte rendu.
{
 const slug='ind-c1-cst-03-brouillon',href='/media/articles/industrie/'+slug+'/';
 const html=read('media/articles/industrie/'+slug+'/index.html');
 const source=fs.readFileSync(path.resolve('../content/articles/industrie/'+slug+'.md'),'utf8');
 const front=source.match(/^---\n([\s\S]*?)\n---\n\n([\s\S]*)$/);
 const field=k=>JSON.parse(front[1].split('\n').find(l=>l.startsWith(k+': ')).slice(k.length+2));
 const decode=s=>s.replace(/&#(x[0-9a-f]+|\d+);/gi,(_,v)=>String.fromCodePoint(v[0].toLowerCase()==='x'?parseInt(v.slice(1),16):Number(v))).replace(/&apos;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 const story=html.match(/<article\b[^>]*data-article-id="industrie\/ind-c1-cst-03-brouillon"[^>]*>([\s\S]*?)<\/article>/i)?.[1]??'';
 const rendered=[...story.matchAll(/<(p|h2)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m=>(m[1]==='h2'?'## ':'')+decode(m[2].replace(/<[^>]*>/g,'')));
 const expected=front[2].trim().split(/\n\n/);
 const count=expected.filter(s=>s!=='Par Lola Genzed').map(s=>s.replace(/^## /,'')).join('').length;
 if(JSON.stringify(rendered)!==JSON.stringify(expected)||count!==9405||expected.length!==106||expected.filter(s=>s.startsWith('## ')).length!==5||expected.at(-1)!=='Nathalie lui demande laquelle elle doit signer.'||(story.match(/class="fiction-dialogue-turn"/g)||[]).length!==19)errors.push('Nathalie Lola V5.1 : texte, longueur, intertitres ou répliques non concordants.');
 const h1=html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]??'';
 const lead=html.match(/<p class="lead">([\s\S]*?)<\/p>/)?.[1]??'';
 if(decode(h1)!==field('title')||decode(lead)!==field('summary')||!decode(html).includes(field('source_notice'))||!html.includes('Fiction satirique · Reportage')||!html.includes('/media/lectures/technologie-innovation/')||!html.includes('/media/cycles/industrie/conversations/C1/')||!html.includes('/media/cycles/industrie/contextes/CST/')||!html.includes(field('hero_image'))||!decode(html).includes(field('image_alt'))||!story.includes('href="/media/auteurs/lola-genzed/"')||html.includes('aria-label="Signature de l’auteur"')||(story.match(/Par Lola Genzed/g)||[]).length!==1||!story.includes('Par Lola Genzed'))errors.push('Nathalie Lola V5.1 : titre, chapô, signature, fiction, illustration ou classement non conforme.');
 for(const name of ['Nathalie Solo','Sonia Praude','Vincent Tracker','Karim Samarche','Redha Kcheff','Hugo Matricks','Mina Mano','Samuel Killer','Laurent Champion','Bruno Toudou'])if(!decode(html).includes(name))errors.push('Nathalie Lola V5.1 : identité manquante '+name);
 for(const page of ['media/publications/index.html','media/cycles/industrie/index.html','media/cycles/industrie/conversations/C1/index.html','media/scenes/index.html','media/lectures/technologie-innovation/index.html','media/auteurs/lola-genzed/index.html'])if(!read(page).includes(href))errors.push('Nathalie Lola V5.1 : navigation incorrecte '+page);
 const speakers=[...story.matchAll(/class="fiction-dialogue-speaker">([^<]+)<\/span>/g)].map(m=>decode(m[1]));
 if(JSON.stringify(speakers)!=="[\"Nathalie\",\"Vincent Tracker\",\"Nathalie\",\"Vincent Tracker\",\"Vincent Tracker\",\"Nathalie\",\"Vincent Tracker\",\"Mina Mano\",\"Mina Mano\",\"Mina Mano\",\"Nathalie\",\"Nathalie\",\"Vincent Tracker\",\"Nathalie\",\"Vincent Tracker\",\"Mina Mano\",\"Samuel Killer\",\"Mina Mano\",\"Mina Mano\"]")errors.push('Nathalie Lola V5.1 : attribution des répliques incorrecte.');
 if(field('source_document_version')!=='V5.1'||field('validation_document_url')!=='https://docs.google.com/document/d/1u64NGrIDJKnWohvejXGNSnQQjPKbmLPSFNdM4Q8ZP90/edit'||field('autorisation_publication')!=='preproduction_uniquement'||field('statut_editorial')!=='prepublication'||!story.includes('Masterclass.')||!decode(story).includes('— Pour mon boulot, peut-être. Pour mon dos, on verra.')||/\bJPP\b/.test(story))errors.push('Nathalie Lola V5.1 : version, visas ou invariants incorrects.');
 if(!/name="robots"\s+content="noindex,nofollow"/.test(html))errors.push('Nathalie Lola V5.1 : article indexable en préproduction.');
 if(field('source_document_url')!=="https://docs.google.com/document/d/1Q7eG4Jx0SRNl3sn3AeQQvsLPnnzy3BqcAVP8_rFwPhY/edit"||field('validation_document_url')!=="https://docs.google.com/document/d/1u64NGrIDJKnWohvejXGNSnQQjPKbmLPSFNdM4Q8ZP90/edit"||field('autorisation_publication')!=='preproduction_uniquement'||field('statut_editorial')!=='prepublication'||!["Mon rédacteur en chef, Redha Kcheff, me demande régulièrement d'écrire plus vite. Ce même homme met trois jours à ouvrir mes articles."].every(p=>expected.includes(p)))errors.push('Harmonisation Lola V5.1 : microchangements ou reconduction documentaire non conformes.');
}

// Laurent Dafdaf / Winnie Bouba V2.0 : contrôle intégral de la version figée.
{
 const slug='ind-c1-cst-05-brouillon',href='/media/articles/industrie/'+slug+'/';
 const html=read('media/articles/industrie/'+slug+'/index.html');
 const source=fs.readFileSync(path.resolve('../content/articles/industrie/'+slug+'.md'),'utf8');
 const front=source.match(/^---\n([\s\S]*?)\n---\n\n([\s\S]*)$/);
 const field=k=>JSON.parse(front[1].split('\n').find(l=>l.startsWith(k+': ')).slice(k.length+2));
 const decode=s=>s.replace(/&#(x[0-9a-f]+|\d+);/gi,(_,v)=>String.fromCodePoint(v[0].toLowerCase()==='x'?parseInt(v.slice(1),16):Number(v))).replace(/&apos;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 const story=html.match(/<article\b[^>]*data-article-id="industrie\/ind-c1-cst-05-brouillon"[^>]*>([\s\S]*?)<\/article>/i)?.[1]??'';
 const rendered=[...story.matchAll(/<(p|h2)\b([^>]*)>([\s\S]*?)<\/\1>/g)].map(m=>(m[1]==='h2'?'## ':decode(m[2].match(/data-source-prefix="([^"]*)"/)?.[1]??''))+decode(m[3].replace(/<[^>]*>/g,'')));
 const expected=front[2].trim().split(/\n\n/);
 const sourceLength=[field('title'),field('summary'),'Par Winnie Bouba','Fiction satirique · Les interrogatoires',...expected.slice(1).map(s=>s.replace(/^## /,''))].join('\n\n').length+2;
 if(JSON.stringify(rendered)!==JSON.stringify(expected)||sourceLength!==14373||expected.length!==267||expected.slice(1).map(s=>s.replace(/^## /,'')).join('').length!==13412||expected.filter(s=>s.startsWith('## ')).length!==6||expected.at(-1)!=='— Oh Laurent... Ferme ta gueule, frère.'||(story.match(/class="winnie-dialogue-line"/g)||[]).length!==232||(story.match(/class="winnie-stage"><em>/g)||[]).length!==28)errors.push('Laurent Winnie V2.0 : texte intégral, longueur, intertitres, didascalies ou répliques non concordants.');
 const speakers=[...story.matchAll(/class="interview-speaker">([^<]+)<\/span>/g)].map(m=>decode(m[1]));
 if(JSON.stringify(speakers)!=="[\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Dylan Raccord\",\"Winnie Bouba\",\"Dylan Raccord\",\"Winnie Bouba\",\"Dylan Raccord\",\"Winnie Bouba\",\"Dylan Raccord\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Winnie Bouba\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Dylan Raccord\",\"Winnie Bouba\",\"Dylan Raccord\",\"Winnie Bouba\",\"Dylan Raccord\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Winnie Bouba\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Winnie Bouba\",\"Dylan Raccord\",\"Winnie Bouba\",\"Winnie Bouba\",\"Dylan Raccord\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Winnie Bouba\",\"Dylan Raccord\",\"Winnie Bouba\",\"Dylan Raccord\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\",\"Laurent Dafdaf\",\"Winnie Bouba\"]")errors.push('Laurent Winnie V2.0 : attribution des répliques incorrecte.');
 if(field('source_document_version')!=='V2.0'||field('validation_document_url')!=='https://docs.google.com/document/d/1dwupnfA3ttFSiz11YYBM3Oankvm3N-1mfXNinuWsvwM/edit'||field('autorisation_publication')!=='preproduction_uniquement'||field('statut_editorial')!=='prepublication')errors.push('Laurent Winnie V2.0 : visa ou statut non conforme.');
 const h1=html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]??'';
 const lead=html.match(/<p class="lead">([\s\S]*?)<\/p>/)?.[1]??'';
 if(decode(h1)!==field('title')||decode(lead)!==field('summary')||!decode(html).includes(field('source_notice'))||!html.includes('Fiction satirique · Interview')||!html.includes('/media/lectures/finance-investissement/')||!html.includes('/media/cycles/industrie/conversations/C1/')||!html.includes('/media/cycles/industrie/contextes/CST/')||!html.includes(field('hero_image'))||!decode(html).includes(field('image_alt'))||!html.includes('<h2>Winnie Bouba</h2>')||!story.includes('Par Winnie Bouba'))errors.push('Laurent Winnie V2.0 : titre, chapô, signature, fiction, image ou classement non conforme.');
 for(const who of ['Winnie Bouba','Laurent Dafdaf','Dylan Raccord'])if(!story.includes('interview-speaker">'+who))errors.push('Laurent Winnie V2.0 : attribution manquante '+who);
 if(/Jean Toksic|Laurent B\./.test(decode(story))||/GO préproduction|D2 favorable sous limites/.test(decode(story)))errors.push('Laurent Winnie V2.0 : ancien nom ou métadonnées visibles.');
 for(const page of ['media/publications/index.html','media/cycles/industrie/index.html','media/cycles/industrie/conversations/C1/index.html','media/scenes/index.html','media/lectures/finance-investissement/index.html'])if(!read(page).includes(href))errors.push('Laurent Winnie V2.0 : navigation incorrecte '+page);
 if(!/name="robots"\s+content="noindex,nofollow"/.test(html))errors.push('Laurent Winnie V2.0 : article indexable en préproduction.');
}

// Bernard Daiterre / Thierry Chmonfils V1.7 : remplacement de Thomas à l'adresse historique.
{
 const slug='imm-c1-rc-02-thomas',href='/media/articles/immobilier/'+slug+'/';
 const html=read('media/articles/immobilier/'+slug+'/index.html');
 const source=fs.readFileSync(path.resolve('../content/articles/immobilier/'+slug+'.md'),'utf8');
 const front=source.match(/^---\n([\s\S]*?)\n---\n\n([\s\S]*)$/);
 const field=k=>JSON.parse(front[1].split('\n').find(l=>l.startsWith(k+': ')).slice(k.length+2));
 const decode=s=>s.replace(/&#(x[0-9a-f]+|\d+);/gi,(_,v)=>String.fromCodePoint(v[0].toLowerCase()==='x'?parseInt(v.slice(1),16):Number(v))).replace(/&apos;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 const story=html.match(/<article\b[^>]*data-article-id="immobilier\/imm-c1-rc-02-thomas"[^>]*>([\s\S]*?)<\/article>/i)?.[1]??'';
 const rendered=[...story.matchAll(/<(p|h2)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m=>(m[1]==='h2'?'## ':'')+decode(m[2].replace(/<[^>]*>/g,'')));
 const expected=front[2].trim().split(/\n\n/);
 const count=[field('title'),field('summary'),'Fiction satirique · Raisons et déraisons',...expected.map(s=>s.replace(/^## /,'')),field('source_notice')].join('').length;
 if(JSON.stringify(rendered)!==JSON.stringify(expected)||count!==12776||expected.length!==134||expected.filter(s=>s.startsWith('## ')).length!==5||expected.at(-1)!=='Bernard leur a demandé de sortir de son bureau.'||(story.match(/class="fiction-dialogue-turn"/g)||[]).length!==7)errors.push('Bernard Thierry V1.7 : texte, longueur, intertitres ou répliques non concordants.');
 const h1=html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]??'';
 const lead=html.match(/<p class="lead">([\s\S]*?)<\/p>/)?.[1]??'';
 if(decode(h1)!==field('title')||decode(lead)!==field('summary')||!decode(html).includes(field('source_notice'))||!html.includes('Fiction satirique · Reportage')||!html.includes('/media/lectures/operations-organisation/')||!html.includes('/media/cycles/immobilier/conversations/C1/')||!html.includes('/media/cycles/immobilier/contextes/territoire-reconversion/')||!html.includes('<h2>Thierry Chmonfils</h2>')||!story.includes('Par Thierry Chmonfils'))errors.push('Bernard Thierry V1.7 : titre, chapô, fiction, signature ou classement non conforme.');
 if(html.includes('/images/imm-c1-rc-02-thomas-visuel-v3.webp')||decode(story).includes('Thomas L.')||decode(story).includes('Variante F'))errors.push('Bernard Thierry V1.7 : ancien contenu ou visuel de Thomas visible.');
 for(const name of ['Bernard Daiterre','Michel Negaut','Antoine Crevard'])if(!decode(story).includes(name))errors.push('Bernard Thierry V1.7 : personnage manquant '+name);
 for(const page of ['media/publications/index.html','media/cycles/immobilier/index.html','media/cycles/immobilier/conversations/C1/index.html','media/scenes/index.html','media/lectures/operations-organisation/index.html'])if(!read(page).includes(href))errors.push('Bernard Thierry V1.7 : navigation incorrecte '+page);
 if(!/name="robots"\s+content="noindex,nofollow"/.test(html))errors.push('Bernard Thierry V1.7 : article indexable en préproduction.');
}

// Non-régression des libellés visibles : aucun identifiant CMS ni consigne
// de classement ne doit être exposé dans les pages de navigation du média.
// Les attributs HTML, URLs, scripts et styles gardent leurs clés techniques.
const editorialPages=[
 'media/index.html',
 'media/cycles/index.html',
 'media/conversations/index.html',
 'media/cycles/industrie/index.html',
 'media/cycles/immobilier/index.html',
 'media/cycles/industrie/conversations/C1/index.html',
 'media/cycles/immobilier/conversations/C1/index.html',
 'media/cycles/industrie/contextes/CST/index.html',
];
for(const page of editorialPages){
 const html=read(page);
 if(!html)continue;
 const visibleText=html
  .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ')
  .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,' ')
  .replace(/<[^>]*>/g,' ')
  .replace(/\s+/g,' ');
 if(/\b(?:sujet|terrain|cycle|conversation)\s+(?:C[1-9]\d*|0\d+|\d{1,2})(?=\s|[·•.,:;]|$)/i.test(visibleText)
    ||/\b(?:contexte|cas de figure)\s+(?:C\d+(?:-U\d+)?|CST|ASC|RSS)\b/i.test(visibleText)
    ||/\b(?:du plus fourni au moins fourni|priorité à la publication la plus récente)\b/i.test(visibleText)){
  errors.push('Étiquette ou consigne interne visible : '+page);
 }
}
// Les brouillons restent volontairement absents des routes publiques.
// L'absence d'articles publiés est un état valide en préproduction.
if(!articleCount)console.log('Aucun article public : les six contenus C1 restent en fabrication.');
// Titres validés le 25 novembre : contrôler chaque H1, indépendamment des autres textes de la page.
const industrieTitres=[
  [
    "media/articles/industrie/ind-c1-cst-01-brouillon/index.html",
    "Une usine récompense son meilleur commercial. Puis découvre combien il lui a coûté."
  ],
  [
    "media/articles/industrie/ind-c1-cst-02-brouillon/index.html",
    "Le directeur accepte qu'on répare la machine. À condition de ne pas l'arrêter."
  ],
  [
    "media/articles/industrie/ind-c1-cst-03-brouillon/index.html",
    "Elle veut réduire les « facteurs humains » grâce aux robots. Puis l'IA débarque dans son bureau."
  ],
  [
    "media/articles/industrie/ind-c1-cst-04-brouillon/index.html",
    "Ils veulent embaucher trente ouvriers. Personne n'a le temps de les former."
  ],
  [
    "media/articles/industrie/ind-c1-cst-05-brouillon/index.html",
    "Ils ont signé le contrat du siècle. Reste à payer le métal."
  ],
  [
    "media/articles/industrie/ind-c1-cst-regard-croise-01-brouillon/index.html",
    "Une usine peut prendre cinq bonnes décisions et faire un mauvais choix."
  ]
];
const decTitre=s=>s.replace(/&#(x[0-9a-f]+|\d+);/gi,(_,v)=>String.fromCodePoint(v[0].toLowerCase()==='x'?parseInt(v.slice(1),16):Number(v))).replace(/&apos;/g,"'").replace(/&quot;/g,'"').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&');
for(const [route,title] of industrieTitres){
 const h1=read(route).match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]??'';
 if(decTitre(h1.replace(/<[^>]*>/g,'')).replace(/\s+/g,' ').trim()!==title)errors.push('Titre Industrie non conforme : '+route);
}

// Alain V4.7 : concordance intégrale du corps et retrait de l'ancien entretien.
{
 const slug='imm-c1-rc-06-alain', href='/media/articles/immobilier/'+slug+'/', oldHref='/media/articles/immobilier/imm-c1-rc-01-isabelle/';
 const html=read('media/articles/immobilier/'+slug+'/index.html');
 const source=fs.readFileSync(path.resolve('../content/articles/immobilier/'+slug+'.md'),'utf8');
 const front=source.match(/^---\n([\s\S]*?)\n---\n\n([\s\S]*)$/);
 const field=k=>JSON.parse(front[1].split('\n').find(l=>l.startsWith(k+': ')).slice(k.length+2));
 const decode=s=>s.replace(/&#(x[0-9a-f]+|\d+);/gi,(_,v)=>String.fromCodePoint(v[0].toLowerCase()==='x'?parseInt(v.slice(1),16):Number(v))).replace(/&apos;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 const story=html.match(/<article\b[^>]*data-article-id="immobilier\/imm-c1-rc-06-alain"[^>]*>([\s\S]*?)<\/article>/i)?.[1]??'';
 const rendered=[...story.matchAll(/<(p|h2)\b([^>]*)>([\s\S]*?)<\/\1>/g)].map(m=>(m[1]==='h2'?'## ':m[2].includes('alain-dialogue-line')?'— ':'')+decode(m[3].replace(/<[^>]*>/g,'')));
 const expected=front[2].trim().split(/\n\n/);
 if(JSON.stringify(rendered)!==JSON.stringify(expected)||!story.includes('Par Emma Santhune')||!story.includes('interview-speaker">Emma Santhune')||!story.includes('interview-speaker">Alain Ristourne')||!story.includes('interview-speaker">Le serveur')||/interview-speaker">Jean/.test(story)||!decode(story).includes('mon collègue Jean Toksik')||!decode(story).includes('Redha Kcheff, mon rédacteur en chef')||(decode(story).match(/\bJean\b/g)||[]).length!==1||!story.includes('href="/media/auteurs/emma-santhune/"')||html.includes('aria-label="Signature de l’auteur"')||(story.match(/Par Emma Santhune/g)||[]).length!==1||expected.length!==203||expected.slice(1).map(x=>x.replace(/^## /,'')).join('').length!==11715||expected.filter(x=>x.startsWith('## ')).length!==5||(story.match(/class="alain-dialogue-line"/g)||[]).length!==160||expected.at(-1)!=='— Attendez, Alain. Il en reste un peu sur mon couteau.')errors.push('Alain V4.7 Emma : texte intégral, signature ou attribution non concordants.');
 const speakers=[...story.matchAll(/class="interview-speaker">([^<]+)<\/span>/g)].map(m=>decode(m[1]));
 if(JSON.stringify(speakers)!==JSON.stringify(["Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Alain Ristourne","Emma Santhune","Alain Ristourne","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Alain Ristourne","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Alain Ristourne","Emma Santhune","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Emma Santhune","Alain Ristourne","Alain Ristourne","Le serveur","Alain Ristourne","Le serveur","Alain Ristourne","Emma Santhune","Alain Ristourne","Alain Ristourne","Emma Santhune"] )||field('source_document_version')!=='V4.7'||field('source_document_url')!=="https://docs.google.com/document/d/1pz8eR8tpFGw5Zw6tjow7QQ4Qq9jCOXulxWBS4zEMucU/edit"||field('validation_document_url')!=="https://docs.google.com/document/d/1Pn3ttjgW2YRp35NcHhjyctXRTKB-fFYKkAylNCSpANM/edit"||/<meta\b[^>]*name="sda-source-illustration"/.test(html))errors.push('Alain V4.7 : attributions, sources ou illustration incorrectes.');
 const h1=html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]??'';
 const lead=html.match(/<p class="lead">([\s\S]*?)<\/p>/)?.[1]??'';
 if(decode(h1)!==field('title')||decode(lead)!==field('summary')||!decode(html).includes(field('source_notice'))||!html.includes('Fiction satirique · Interview')||!html.includes('/media/lectures/finance-investissement/')||!html.includes('/media/cycles/immobilier/conversations/C1/')||!html.includes('/media/cycles/immobilier/contextes/territoire-reconversion/'))errors.push('Alain V4.7 : titre, chapô, mention de fiction ou classement non conforme.');
 for(const page of ['media/publications/index.html','media/cycles/immobilier/index.html','media/cycles/immobilier/conversations/C1/index.html','media/scenes/index.html','media/lectures/finance-investissement/index.html','media/auteurs/emma-santhune/index.html']){
  const pageHtml=read(page);if(!pageHtml.includes(href)||pageHtml.includes(oldHref))errors.push('Alain/Isabelle : navigation incorrecte : '+page);
 
 if(field('source_document_url')!=="https://docs.google.com/document/d/1pz8eR8tpFGw5Zw6tjow7QQ4Qq9jCOXulxWBS4zEMucU/edit"||field('validation_document_url')!=="https://docs.google.com/document/d/1Pn3ttjgW2YRp35NcHhjyctXRTKB-fFYKkAylNCSpANM/edit"||field('autorisation_publication')!=='preproduction_uniquement'||field('statut_editorial')!=='prepublication'||!["J'avais réussi à convaincre Redha Kcheff, mon rédacteur en chef, d'acheter deux imprimantes parce que la deuxième était à moitié prix."].every(p=>expected.includes(p))||/Benoît/.test(decode(story)))errors.push('Harmonisation alain-emma-v47 : microchangements ou références non conformes.');
}
 if(!fs.existsSync(path.resolve('../content/archives/immobilier/imm-c1-rc-01-isabelle.md')))errors.push('Archive Isabelle manquante.');
 if(fs.existsSync(path.join(root,'media/articles/immobilier/imm-c1-rc-01-isabelle/index.html')))errors.push('Isabelle : ancienne route encore générée.');
}

// Patrick Lola V10.0 : concordance intégrale et retrait de l'ancien article de stratégie.
{
 const slug='imm-c1-rc-07-patrick',href='/media/articles/immobilier/'+slug+'/',oldHref='/media/articles/immobilier/imm-c1-rc-03-nathalie/';
 const html=read('media/articles/immobilier/'+slug+'/index.html');
 const source=fs.readFileSync(path.resolve('../content/articles/immobilier/'+slug+'.md'),'utf8');
 const front=source.match(/^---\n([\s\S]*?)\n---\n\n([\s\S]*)$/);
 const field=k=>JSON.parse(front[1].split('\n').find(l=>l.startsWith(k+': ')).slice(k.length+2));
 const decode=s=>s.replace(/&#(x[0-9a-f]+|\d+);/gi,(_,v)=>String.fromCodePoint(v[0].toLowerCase()==='x'?parseInt(v.slice(1),16):Number(v))).replace(/&apos;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 const story=html.match(/<article\b[^>]*data-article-id="immobilier\/imm-c1-rc-07-patrick"[^>]*>([\s\S]*?)<\/article>/i)?.[1]??'';
 const rendered=[...story.matchAll(/<(p|h2)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m=>(m[1]==='h2'?'## ':'')+decode(m[2].replace(/<[^>]*>/g,'')));
 const expected=front[2].trim().split(/\n\n/);
 if(JSON.stringify(rendered)!==JSON.stringify(expected)||expected.filter(s=>s.startsWith('## ')).length!==4||(story.match(/class="fiction-dialogue-turn"/g)||[]).length!==12||expected.filter(s=>s!=='Par Lola Genzed').map(s=>s.replace(/^## /,'')).join('').length!==10048||expected.length!==95||expected.at(-1)!=='— Eh ben, Patrick. Vous avez réussi à les faire travailler ensemble.'||!story.includes('Par Lola Genzed')||!story.includes('href="/media/auteurs/lola-genzed/"')||html.includes('aria-label="Signature de l’auteur"')||(story.match(/Par Lola Genzed/g)||[]).length!==1)errors.push('Patrick Lola V10.0 : texte intégral ou dialogues non concordants.');
 const h1=html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]??'';
 const lead=html.match(/<p class="lead">([\s\S]*?)<\/p>/)?.[1]??'';
 if(decode(h1)!==field('title')||decode(lead)!==field('summary')||!decode(html).includes(field('source_notice'))||!html.includes('Fiction satirique · Reportage')||!html.includes('/media/lectures/strategie-gouvernance/')||!html.includes('/media/cycles/immobilier/conversations/C1/')||!html.includes('/media/cycles/immobilier/contextes/territoire-reconversion/'))errors.push('Patrick Lola V10.0 : titre, chapô, fiction ou classement non conforme.');
 for(const name of ["Patrick Delaplace","Céline Lafrite","François Chouze","Sandrine Belmèche","Rachid El Snoub","Émilie Carré"])if(!decode(html).includes(name))errors.push('Patrick Lola V10.0 : personnage manquant '+name);
 for(const page of ['media/publications/index.html','media/cycles/immobilier/index.html','media/cycles/immobilier/conversations/C1/index.html','media/scenes/index.html','media/lectures/strategie-gouvernance/index.html','media/auteurs/lola-genzed/index.html']){
  const pageHtml=read(page);if(!pageHtml.includes(href)||pageHtml.includes(oldHref))errors.push('Patrick/Audrey : navigation incorrecte : '+page);
 }
 const speakers=[...story.matchAll(/class="fiction-dialogue-speaker">([^<]+)<\/span>/g)].map(m=>decode(m[1]));
 if(JSON.stringify(speakers)!=="[\"Patrick\",\"Céline\",\"Céline\",\"François\",\"François\",\"Sandrine\",\"Sandrine\",\"Céline\",\"Patrick\",\"Émilie\",\"Céline\",\"Émilie\"]")errors.push('Patrick Lola V10.0 : attribution des répliques incorrecte.');
 if(field('source_document_version')!=='V10.0'||field('validation_document_url')!=='https://docs.google.com/document/d/17S2CSB2TYIutKF2z40GpwAmqXqgpgaP5kbo2cBsTSpc/edit'||field('autorisation_publication')!=='preproduction_uniquement'||field('statut_editorial')!=='prepublication'||!decode(story).includes('toujours avant la banque et les impôts')||/<meta\b[^>]*name="sda-source-illustration"/.test(html))errors.push('Patrick Lola V10.0 : version, visas, illustration ou invariants incorrects.');
 if(fs.existsSync(path.join(root,'media/articles/immobilier/imm-c1-rc-03-nathalie/index.html')))errors.push('Audrey : ancienne route encore générée.');
}

// Cinq sources finales : comparer tous les paragraphes et séparateurs rendus.
for(const spec of [{"route":"industrie/ind-c1-cst-01-brouillon","version":"V7.1","author":"Jean Toksik","bodyCount":12149,"total":190,"headings":6,"separators":0},{"route":"immobilier/imm-c1-rc-04-karim","version":"V1.3","author":"Jean Toksik","bodyCount":12080,"total":250,"headings":6,"separators":0},{"route":"industrie/ind-c1-cst-02-brouillon","version":"V10.0","author":"Oscar Sansfroid","bodyCount":9975,"total":60,"headings":5,"separators":0},{"route":"industrie/ind-c1-cst-04-brouillon","version":"V9.1","author":"Oscar Sansfroid","bodyCount":10530,"total":59,"headings":5,"separators":0},{"route":"immobilier/imm-c1-rc-05-caserne","version":"V6.6","author":"Oscar Sansfroid","bodyCount":8990,"total":60,"headings":5,"separators":0}]){
 const route=spec.route,href='/media/articles/'+route+'/';
 const html=read('media/articles/'+route+'/index.html');
 const source=fs.readFileSync(path.resolve('../content/articles/'+route+'.md'),'utf8');
 const front=source.match(/^---\n([\s\S]*?)\n---\n\n([\s\S]*)$/);
 const field=k=>JSON.parse(front[1].split('\n').find(l=>l.startsWith(k+': ')).slice(k.length+2));
 const decode=s=>s.replace(/&#(x[0-9a-f]+|\d+);/gi,(_,v)=>String.fromCodePoint(v[0].toLowerCase()==='x'?parseInt(v.slice(1),16):Number(v))).replace(/&apos;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 const story=html.match(/<article\b[^>]*data-article-id="[^"]+"[^>]*>([\s\S]*?)<\/article>/i)?.[1]??'';
 const expected=front[2].trim().split(/\n\n/);
 const rendered=[...story.matchAll(/<(p|h2)\b([^>]*)>([\s\S]*?)<\/\1>|<hr\b[^>]*data-source-separator="([^"]+)"[^>]*>/g)].map(m=>m[4]??((m[1]==='h2'?'## ':m[2].includes('final-dialogue-line')?'— ':'')+decode(m[3].replace(/<[^>]*>/g,''))));
 const count=expected.slice(1).filter(x=>x!=='*'&&x!=='---').map(x=>x.replace(/^## /,'')).join('').length;
 if(JSON.stringify(rendered)!==JSON.stringify(expected)||count!==spec.bodyCount||expected.filter(x=>x.startsWith('— ')).length!==spec.total||expected.filter(x=>x.startsWith('## ')).length!==spec.headings||expected.filter(x=>x==='*'||x==='---').length!==spec.separators||(story.match(/class="[^"]*final-dialogue-line"/g)||[]).length!==spec.total)errors.push('Manuscrit final non concordant : '+route);
 const h1=html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]??'',lead=html.match(/<p class="lead">([\s\S]*?)<\/p>/)?.[1]??'';
 const label=field('format')==='entretien'?'Fiction satirique · Interview':'Fiction satirique · Reportage';
 const slug=spec.author==='Jean Toksik'?'jean-toksik':'oscar-sansfroid';
 if(decode(h1)!==field('title')||decode(lead)!==field('summary')||!decode(html).includes(field('source_notice'))||!html.includes(label)||field('source_document_version')!==spec.version||field('signature_auteur')!==spec.author||!story.includes('href="/media/auteurs/'+slug+'/"')||!story.includes('Par '+spec.author)||html.includes('aria-label="Signature de l’auteur"'))errors.push('Signature, titre, chapô ou signalétique finale incorrecte : '+route);
 if(/Jean Toksic|Marc D\.|Sophie M\.|Philippe D\.|Malik B\.|Claire M\.|Kevin R\./.test(decode(story)))errors.push('Ancienne identité dans le manuscrit final : '+route);
 if(route==='industrie/ind-c1-cst-02-brouillon'){
  const speakers=[...story.matchAll(/class="fiction-dialogue-speaker">([^<]+)<\/span>/g)].map(m=>decode(m[1]));
  if(JSON.stringify(speakers)!=="[\"Philippe Lâche\",\"Malik Agasse\",\"Philippe Lâche\",\"Malik Agasse\",\"Philippe Lâche\",\"Malik Agasse\",\"Malik Agasse\",\"Sophie Bornée\",\"Malik Agasse\",\"Sophie Bornée\",\"Philippe Lâche\",\"Sophie Bornée\",\"Philippe Lâche\",\"Malik Agasse\",\"Un ouvrier\",\"Sophie Bornée\",\"Philippe Lâche\",\"Sophie Bornée\",\"Philippe Lâche\",\"Sophie Bornée\",\"Malik Agasse\",\"Malik Agasse\",\"Un ouvrier\",\"Un ouvrier\",\"Sophie Bornée\",\"Sophie Bornée\",\"Malik Agasse\",\"Sophie Bornée\",\"Malik Agasse\",\"Sophie Bornée\",\"Malik Agasse\",\"Sophie Bornée\",\"Malik Agasse\",\"Sophie Bornée\",\"Malik Agasse\",\"La comptable\",\"Philippe Lâche\",\"La comptable\",\"Philippe Lâche\",\"Sophie Bornée\",\"Philippe Lâche\",\"Sophie Bornée\",\"Philippe Lâche\",\"Sophie Bornée\",\"Philippe Lâche\",\"Sophie Bornée\",\"Philippe Lâche\",\"Philippe Lâche\",\"Philippe Lâche\",\"Sophie Bornée\",\"Le commercial\",\"Le client\",\"Le client\",\"Le client\",\"Malik Agasse\",\"Sophie Bornée\",\"Philippe Lâche\",\"Malik Agasse\",\"Philippe Lâche\",\"Sophie Bornée\"]"||expected.length!==153||!expected.includes('Un ouvrier lui montre une petite caisse.')||expected.at(-1)!=="Puis tend le document à Sophie pour qu'elle signe.")errors.push('Sophie V10.0 : attribution, microcorrection, structure ou chute non conforme.');
  if(field('validation_document_url')!=='https://docs.google.com/document/d/1dYnyLTw2IbekbhaRjdOVyQvk1t58g0lr7FhAEwpUIcc/edit'||field('autorisation_publication')!=='preproduction_uniquement'||field('statut_editorial')!=='prepublication')errors.push('Sophie V10.0 : visa ou statut non conforme.');
 }
 if(route==='industrie/ind-c1-cst-04-brouillon'){
  const speakers=[...story.matchAll(/class="fiction-dialogue-speaker">([^<]+)<\/span>/g)].map(m=>decode(m[1]));
  if(JSON.stringify(speakers)!=="[\"Kevin Sauveur\",\"Kevin Sauveur\",\"Kevin Sauveur\",\"Kevin Sauveur\",\"Claire Bordelle\",\"Kevin Sauveur\",\"Claire Bordelle\",\"Kevin Sauveur\",\"Kevin Sauveur\",\"Claire Bordelle\",\"Le directeur\",\"Kevin Sauveur\",\"Le directeur\",\"Le directeur\",\"La première recrue\",\"Claire Bordelle\",\"La première recrue\",\"Kevin Sauveur\",\"La seconde recrue\",\"Le directeur\",\"Une recrue\",\"Kevin Sauveur\",\"Le directeur\",\"La première recrue\",\"La seconde recrue\",\"Kevin Sauveur\",\"Kevin Sauveur\",\"Claire Bordelle\",\"Kevin Sauveur\",\"Claire Bordelle\",\"Le chef d'atelier\",\"Kevin Sauveur\",\"Claire Bordelle\",\"Le chef d'atelier\",\"Kevin Sauveur\",\"Claire Bordelle\",\"Kevin Sauveur\",\"Claire Bordelle\",\"Le responsable de production\",\"Le directeur\",\"Le responsable de production\",\"Le directeur\",\"Claire Bordelle\",\"Kevin Sauveur\",\"Kevin Sauveur\",\"Une recrue\",\"Kevin Sauveur\",\"Une recrue\",\"Kevin Sauveur\",\"Kevin Sauveur\",\"Un collègue\",\"Kevin Sauveur\",\"Un collègue\",\"Kevin Sauveur\",\"Une recrue\",\"Kevin Sauveur\",\"Une recrue\",\"Kevin Sauveur\",\"Une recrue\"]"||expected.length!==164||!expected.includes("La semaine suivante, les deux nouvelles ont enfin pu travailler avec Kevin sans qu'il disparaisse toutes les dix minutes.")||!expected.includes('La machine tournait très bien.')||expected.at(-1)!=='— Dans cinq minutes ?')errors.push('Claire et Kevin V9.1 : attribution, microcorrections, structure ou chute non conforme.');
  if(field('validation_document_url')!=='https://docs.google.com/document/d/1cXuQrbWcQuA9D4W6CU38J4-o6yeBijpH-BT7-y7JAvg/edit'||field('autorisation_publication')!=='preproduction_uniquement'||field('statut_editorial')!=='prepublication')errors.push('Claire et Kevin V9.1 : visa ou statut non conforme.');
 }
 if(route==='industrie/ind-c1-cst-01-brouillon'){
  const speakers=[...story.matchAll(/class="interview-speaker">([^<]+)<\/span>/g)].map(m=>decode(m[1]));
  if(JSON.stringify(speakers)!=="[\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Marc Voitou\",\"Jean Toksik\",\"Jean Toksik\",\"Marc Voitou\"]"||expected.length!==225||expected.at(-1)!=='— Il reste du café ?'||field('title')!=="Une usine récompense son meilleur commercial. Puis découvre combien il lui a coûté."||field('summary')!=="Marc Voitou, directeur d'une usine de deux cents salariés, avait remis un trophée à son meilleur commercial. Plus tard, il expliquait à ses équipes pourquoi la commande de ce même commercial leur avait fait perdre de l'argent. Jean Toksik a demandé à voir les photos de la cérémonie.")errors.push('Marc Voitou V7.1 : attribution, structure, chute ou double accroche non conforme.');
  if(field('validation_document_url')!=='https://docs.google.com/document/d/1orXQ55UNTOswZcMv92uNUDp1HjF5q0MR8rUwDWJkIFA/edit'||field('autorisation_publication')!=='preproduction_uniquement'||field('statut_editorial')!=='prepublication')errors.push('Marc Voitou V7.1 : visa ou statut non conforme.');
 }
 if(route==='industrie/ind-c1-cst-04-brouillon'&&(field('source_document_url')!=='https://docs.google.com/document/d/1GuXNHeOk68FVREqmqOSh627MQcdEfZJ0oi8-dckB7aM/edit'||!expected.includes("J'aurais bien aimé trouver ça ridicule.")||!expected.includes("Lundi dernier, Redha Kcheff, mon rédacteur en chef, avait organisé une réunion pour trouver comment réduire le nombre de réunions.")||/Benoît/.test(decode(story))))errors.push('Claire et Kevin V9.1 : harmonisation non conforme.');
 if(route==='immobilier/imm-c1-rc-05-caserne'&&(field('source_document_url')!=='https://docs.google.com/document/d/1ATDiWeBE1l1PrfGfjYA-sP3qHGRYJCL-jYnSHLjulaI/edit'||field('validation_document_url')!=='https://docs.google.com/document/d/1fPhOXEeT4M0if7BqsC5LkYNyKblSqqNsC8dqJ6FC-kc/edit'||!expected.includes('Pas de salle de spectacle accessible et équipée pour les professionnels. Et la caserne, elle, était toujours vide.')))errors.push('Caserne V6.6 : harmonisation non conforme.');
 if(route==='industrie/ind-c1-cst-01-brouillon'&&(field('source_document_url')!=='https://docs.google.com/document/d/1J7l_G223uKkqx6C5tBlAFP__CsAeMsZMsP1BgZtZZmQ/edit'||!expected.includes("— Faites comme si c'était moi. Mon collègue Winnie Bouba nous casse les couilles avec son trophée. J'aimerais bien voir ce que ça fait.")))errors.push('Marc Voitou V7.1 : harmonisation non conforme.');
 const cycle=route.split('/')[0],lecture=field('perspective_principale');
 for(const page of ['media/publications/index.html','media/cycles/'+cycle+'/index.html','media/cycles/'+cycle+'/conversations/C1/index.html','media/scenes/index.html','media/lectures/'+lecture+'/index.html','media/auteurs/'+slug+'/index.html'])if(!read(page).includes(href))errors.push('Navigation finale incorrecte : '+route+' / '+page);
 if(!/name="robots"\s+content="noindex,nofollow"/.test(html))errors.push('Article final indexable : '+route);
 if(front[1].includes('\nhero_image: ')){if(!html.includes(field('hero_image'))||!decode(html).includes(field('image_alt')))errors.push('Visuel final ou alt absent : '+route);}
}
if(!fs.existsSync(path.resolve('../content/archives/immobilier/imm-c1-rc-04-karim.md')))errors.push('Karim : archive historique manquante.');

// Signatures éditoriales validées, distinctes du corps des manuscrits.
for(const [route,author] of [["industrie/ind-c1-cst-05-brouillon","Winnie Bouba"]]){
 const html=read('media/articles/'+route+'/index.html');
 const signature=html.match(/<section\b[^>]*aria-label="Signature de l’auteur"[^>]*>([\s\S]*?)<\/section>/)?.[1]??'';
 if(!signature.includes('<h2>'+author+'</h2>'))errors.push('Signature éditoriale incorrecte : '+route);
}


// Luc Sapousse V2.4 : texte, distribution, signature et classement.
{
 const slug='agriculture/agr-c1-a02-chronique-vergers',href='/media/articles/'+slug+'/',html=read('media/articles/'+slug+'/index.html');
 const source=fs.readFileSync(path.resolve('../content/articles/'+slug+'.md'),'utf8');
 const front=source.match(/^---\n([\s\S]*?)\n---\n\n([\s\S]*)$/);
 const field=k=>JSON.parse(front[1].split('\n').find(l=>l.startsWith(k+': ')).slice(k.length+2));
 const decode=s=>s.replace(/&#(x[0-9a-f]+|\d+);/gi,(_,v)=>String.fromCodePoint(v[0].toLowerCase()==='x'?parseInt(v.slice(1),16):Number(v))).replace(/&apos;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 const story=html.match(/<article\b[^>]*data-article-id="agriculture\/agr-c1-a02-chronique-vergers"[^>]*>([\s\S]*?)<\/article>/i)?.[1]??'';
 const rendered=[...story.matchAll(/<(p|h2)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m=>(m[1]==='h2'?'## ':'')+decode(m[2].replace(/<[^>]*>/g,'')));
 const expected=front[2].trim().split(/\n\n/);
 const full=[field('title'),field('summary'),field('signature_auteur'),'Fiction satirique · Raisons et déraisons',...expected.map(x=>x.replace(/^## /,'')),field('source_notice')];
 if(JSON.stringify(rendered)!==JSON.stringify(expected)||full.length!==142||full.join('\n').length!==12156||expected.filter(x=>x.startsWith('## ')).length!==5||expected.filter(x=>x.startsWith('— ')).length!==45||(story.match(/class="fiction-dialogue-turn"/g)||[]).length!==45||expected.at(-1)!=="D'après lui, j'avais un potentiel de croissance considérable.")errors.push('Luc Sapousse V2.4 : texte ou structure non concordants.');
 const h1=html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]??'',lead=html.match(/<p class="lead">([\s\S]*?)<\/p>/)?.[1]??'';
 const signature=html.match(/<section\b[^>]*aria-label="Signature de l’auteur"[^>]*>([\s\S]*?)<\/section>/)?.[1]??'';
 if(decode(h1)!==field('title')||decode(lead)!==field('summary')||!decode(html).includes(field('source_notice'))||!html.includes('Fiction satirique · Reportage')||!signature.includes('<h2>Thierry Chmonfils</h2>')||!signature.includes('href="/media/auteurs/thierry-chmonfils/"')||field('source_document_version')!=='V2.4'||field('signature_auteur')!=='Thierry Chmonfils'||!html.includes(field('hero_image')))errors.push('Luc Sapousse V2.4 : titre, chapô, signature, notice ou visuel non conformes.');
 for(const name of ['Luc Sapousse','David Irma','Christophe Charbonnay','Jordan Bafont','Hubert Messous'])if(!decode(story).includes(name))errors.push('Luc Sapousse V2.4 : personnage manquant '+name);
 for(const page of ['media/publications/index.html','media/cycles/agriculture/index.html','media/cycles/agriculture/conversations/C1/index.html','media/scenes/index.html','media/lectures/strategie-gouvernance/index.html','media/auteurs/thierry-chmonfils/index.html'])if(!read(page).includes(href))errors.push('Luc Sapousse : navigation incorrecte '+page);
 if(!/name="robots"\s+content="noindex,nofollow"/.test(html)||/AGR-C1-A02|AR08|SD11|D06|119 C, 14 PC/.test(story))errors.push('Luc Sapousse : indexation ou métadonnées internes visibles.');
 if(field('source_document_url')!=="https://docs.google.com/document/d/1yIBM_R7K865X2UJ7R3JfiHYpkPZrnryo5O1q27bnki8/edit"||field('validation_document_url')!=="https://docs.google.com/document/d/1SjQmsHlUJ8ZUFlbykiq6P2rMotHBYuS-z09KuB9G3vo/edit"||field('autorisation_publication')!=='preproduction_uniquement'||field('statut_editorial')!=='prepublication'||/Benoît/.test(decode(story)))errors.push('Harmonisation agriculture/agr-c1-a02-chronique-vergers : références ou nom canonique non conformes.');
}

// Gérard Messie V2.1 : texte, distribution, signature et classement.
{
 const slug='eau-ressources/eau-c1-u1-str-01-chronique',href='/media/articles/'+slug+'/',html=read('media/articles/'+slug+'/index.html');
 const source=fs.readFileSync(path.resolve('../content/articles/'+slug+'.md'),'utf8');
 const front=source.match(/^---\n([\s\S]*?)\n---\n\n([\s\S]*)$/);
 const field=k=>JSON.parse(front[1].split('\n').find(l=>l.startsWith(k+': ')).slice(k.length+2));
 const decode=s=>s.replace(/&#(x[0-9a-f]+|\d+);/gi,(_,v)=>String.fromCodePoint(v[0].toLowerCase()==='x'?parseInt(v.slice(1),16):Number(v))).replace(/&apos;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 const story=html.match(/<article\b[^>]*data-article-id="eau-ressources\/eau-c1-u1-str-01-chronique"[^>]*>([\s\S]*?)<\/article>/i)?.[1]??'';
 const rendered=[...story.matchAll(/<(p|h2)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m=>(m[1]==='h2'?'## ':'')+decode(m[2].replace(/<[^>]*>/g,'')));
 const expected=front[2].trim().split(/\n\n/);
 const full=[field('title'),field('summary'),field('signature_auteur'),'Fiction satirique · Raisons et déraisons',...expected.map(x=>x.replace(/^## /,'')),field('source_notice')];
 if(JSON.stringify(rendered)!==JSON.stringify(expected)||full.length!==88||full.join('\n').length!==8523||expected.filter(x=>x.startsWith('## ')).length!==5||expected.filter(x=>x.startsWith('— ')).length!==19||(story.match(/class="fiction-dialogue-turn"/g)||[]).length!==19||expected.at(-1)!=="Bien sûr ! Gérard avait déjà fait imprimer les affiches.")errors.push('Gérard Messie V2.1 : texte ou structure non concordants.');
 const h1=html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]??'',lead=html.match(/<p class="lead">([\s\S]*?)<\/p>/)?.[1]??'';
 const signature=html.match(/<section\b[^>]*aria-label="Signature de l’auteur"[^>]*>([\s\S]*?)<\/section>/)?.[1]??'';
 if(decode(h1)!==field('title')||decode(lead)!==field('summary')||!decode(html).includes(field('source_notice'))||!html.includes('Fiction satirique · Reportage')||!signature.includes('<h2>Thierry Chmonfils</h2>')||!signature.includes('href="/media/auteurs/thierry-chmonfils/"')||field('source_document_version')!=='V2.1'||field('signature_auteur')!=='Thierry Chmonfils'||front[1].split('\n').some(l=>l.startsWith('hero_image: ')))errors.push('Gérard Messie V2.1 : titre, chapô, signature, notice ou visuel non conformes.');
 for(const name of ['Gérard Messie','Karine Cash','Patrick Lacourge','Alain Concret','Bruno Spiaggia','Éric Fovert'])if(!decode(story).includes(name))errors.push('Gérard Messie V2.1 : personnage manquant '+name);
 for(const page of ['media/publications/index.html','media/cycles/eau-ressources/index.html','media/cycles/eau-ressources/conversations/C1/index.html','media/scenes/index.html','media/lectures/strategie-gouvernance/index.html','media/auteurs/thierry-chmonfils/index.html'])if(!read(page).includes(href))errors.push('Gérard Messie : navigation incorrecte '+page);
 if(!/name="robots"\s+content="noindex,nofollow"/.test(html)||/EAU-C1-U1-STR-01|AR04|SD17|D12|121 C, 10 PC/.test(story))errors.push('Gérard Messie : indexation ou métadonnées internes visibles.');
 if(field('source_document_url')!=="https://docs.google.com/document/d/1leFC17oOSeRBPsKudsFCwwNiG9L-D-b9npJSLYrPe0Y/edit"||field('validation_document_url')!=="https://docs.google.com/document/d/1v2gE90sbFP2E38Skelj188DJV9SniLwg_PcoivI_fmM/edit"||field('autorisation_publication')!=='preproduction_uniquement'||field('statut_editorial')!=='prepublication')errors.push('Harmonisation eau-ressources/eau-c1-u1-str-01-chronique : références ou nom canonique non conformes.');
}

// Claire Pleinpot V2.0 : texte, distribution, signature et classement.
{
 const slug='commerce/com-c3-u2-fin-01-chronique',href='/media/articles/'+slug+'/',html=read('media/articles/'+slug+'/index.html');
 const source=fs.readFileSync(path.resolve('../content/articles/'+slug+'.md'),'utf8');
 const front=source.match(/^---\n([\s\S]*?)\n---\n\n([\s\S]*)$/);
 const field=k=>JSON.parse(front[1].split('\n').find(l=>l.startsWith(k+': ')).slice(k.length+2));
 const decode=s=>s.replace(/&#(x[0-9a-f]+|\d+);/gi,(_,v)=>String.fromCodePoint(v[0].toLowerCase()==='x'?parseInt(v.slice(1),16):Number(v))).replace(/&apos;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 const story=html.match(/<article\b[^>]*data-article-id="commerce\/com-c3-u2-fin-01-chronique"[^>]*>([\s\S]*?)<\/article>/i)?.[1]??'';
 const rendered=[...story.matchAll(/<(p|h2)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m=>(m[1]==='h2'?'## ':'')+decode(m[2].replace(/<[^>]*>/g,'')));
 const expected=front[2].trim().split(/\n\n/);
 const full=[field('title'),field('summary'),field('signature_auteur'),'Fiction satirique · Raisons et déraisons',...expected.map(x=>x.replace(/^## /,'')),field('source_notice')];
 if(JSON.stringify(rendered)!==JSON.stringify(expected)||full.length!==94||full.join('\n').length!==8714||expected.filter(x=>x.startsWith('## ')).length!==5||expected.filter(x=>x.startsWith('— ')).length!==17||(story.match(/class="fiction-dialogue-turn"/g)||[]).length!==17||expected.at(-1)!=="Je lui ai conseillé d'attendre mon prochain article.")errors.push('Claire Pleinpot V2.0 : texte ou structure non concordants.');
 const h1=html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]??'',lead=html.match(/<p class="lead">([\s\S]*?)<\/p>/)?.[1]??'';
 const signature=html.match(/<section\b[^>]*aria-label="Signature de l’auteur"[^>]*>([\s\S]*?)<\/section>/)?.[1]??'';
 if(decode(h1)!==field('title')||decode(lead)!==field('summary')||!decode(html).includes(field('source_notice'))||!html.includes('Fiction satirique · Reportage')||!signature.includes('<h2>Lola Genzed</h2>')||!signature.includes('href="/media/auteurs/lola-genzed/"')||field('source_document_version')!=='V2.0'||field('signature_auteur')!=='Lola Genzed'||front[1].split('\n').some(l=>l.startsWith('hero_image: ')))errors.push('Claire Pleinpot V2.0 : titre, chapô, signature, notice ou visuel non conformes.');
 for(const name of ['Claire Pleinpot','Léa Démarque','Alain Liquid','Jessica Bonplan'])if(!decode(story).includes(name))errors.push('Claire Pleinpot V2.0 : personnage manquant '+name);
 for(const page of ['media/publications/index.html','media/cycles/commerce/index.html','media/cycles/commerce/conversations/C3/index.html','media/scenes/index.html','media/lectures/finance-investissement/index.html','media/auteurs/lola-genzed/index.html'])if(!read(page).includes(href))errors.push('Claire Pleinpot : navigation incorrecte '+page);
 for(const page of ['media/index.html','media/publications/index.html','media/cycles/commerce/index.html','media/cycles/commerce/conversations/C3/index.html','media/scenes/index.html','media/lectures/finance-investissement/index.html','media/auteurs/lola-genzed/index.html']){
  const pageHtml=decode(read(page));if(pageHtml.includes("Elle avait réussi sa saison. Il ne lui restait plus qu'à vendre ce qu'elle n'avait pas vendu."))errors.push('Claire Pleinpot : ancien titre V5 encore présent '+page);
 }
 if(!/name="robots"\s+content="noindex,nofollow"/.test(html)||/COM-C3-U2-FIN-01|AR01|SD04|D04|119 C, 13 PC/.test(story))errors.push('Claire Pleinpot : indexation ou métadonnées internes visibles.');
}

// Sandrine Chill V2.2 : texte, distribution, signature et classement.
{
 const slug='education-formation/cmd-naf-12',href='/media/articles/'+slug+'/',html=read('media/articles/'+slug+'/index.html');
 const source=fs.readFileSync(path.resolve('../content/articles/'+slug+'.md'),'utf8');
 const front=source.match(/^---\n([\s\S]*?)\n---\n\n([\s\S]*)$/);
 const field=k=>JSON.parse(front[1].split('\n').find(l=>l.startsWith(k+': ')).slice(k.length+2));
 const decode=s=>s.replace(/&#(x[0-9a-f]+|\d+);/gi,(_,v)=>String.fromCodePoint(v[0].toLowerCase()==='x'?parseInt(v.slice(1),16):Number(v))).replace(/&apos;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 const story=html.match(/<article\b[^>]*data-article-id="education-formation\/cmd-naf-12"[^>]*>([\s\S]*?)<\/article>/i)?.[1]??'';
 const rendered=[...story.matchAll(/<(p|h2)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m=>(m[1]==='h2'?'## ':'')+decode(m[2].replace(/<[^>]*>/g,'')));
 const expected=front[2].trim().split(/\n\n/);
 const full=[field('title'),field('summary'),field('signature_auteur'),'Fiction satirique · Raisons et déraisons',...expected.map(x=>x.replace(/^## /,'')),field('source_notice')];
 if(JSON.stringify(rendered)!==JSON.stringify(expected)||full.length!==71||full.join('\n').length!==8255||expected.filter(x=>x.startsWith('## ')).length!==5||expected.filter(x=>x.startsWith('— ')).length!==12||(story.match(/class="fiction-dialogue-turn"/g)||[]).length!==12||expected.at(-1)!=="— Tiens, commence par celle-là.")errors.push('Sandrine Chill V2.2 : texte ou structure non concordants.');
 const h1=html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]??'',lead=html.match(/<p class="lead">([\s\S]*?)<\/p>/)?.[1]??'';
 const signature=html.match(/<section\b[^>]*aria-label="Signature de l’auteur"[^>]*>([\s\S]*?)<\/section>/)?.[1]??'';
 if(decode(h1)!==field('title')||decode(lead)!==field('summary')||!decode(html).includes(field('source_notice'))||!html.includes('Fiction satirique · Reportage')||!signature.includes('<h2>Lola Genzed</h2>')||!signature.includes('href="/media/auteurs/lola-genzed/"')||field('source_document_version')!=='V2.2'||field('signature_auteur')!=='Lola Genzed'||!html.includes(field('hero_image'))||!decode(html).includes(field('image_alt')))errors.push('Sandrine Chill V2.2 : titre, chapô, signature, notice ou visuel non conformes.');
 for(const name of ['Véronique Alachaine','Sandrine Chill','Julien Kili','Maxime Groguique'])if(!decode(story).includes(name))errors.push('Sandrine Chill V2.2 : personnage manquant '+name);
 for(const page of ['media/publications/index.html','media/cycles/education-formation/index.html','media/cycles/education-formation/conversations/C5/index.html','media/scenes/index.html','media/lectures/strategie-gouvernance/index.html','media/auteurs/lola-genzed/index.html'])if(!read(page).includes(href))errors.push('Sandrine Chill : navigation incorrecte '+page);
 for(const page of ['media/index.html','media/publications/index.html','media/cycles/education-formation/index.html','media/cycles/education-formation/conversations/C5/index.html','media/scenes/index.html','media/lectures/strategie-gouvernance/index.html','media/auteurs/lola-genzed/index.html']){
  const pageHtml=decode(read(page));if(pageHtml.includes("L'intelligence artificielle devait remplacer les tâches inutiles. Elle a commencé par créer un nouveau poste."))errors.push('Sandrine Chill : ancien titre V2 encore présent '+page);
 }
 if(!/name="robots"\s+content="noindex,nofollow"/.test(html)||/CMD-NAF-12|AR08|SD07|D10|118 C, 12 PC/.test(story))errors.push('Sandrine Chill : indexation ou métadonnées internes visibles.');
 if(field('source_document_url')!=="https://docs.google.com/document/d/10zwyzZJngRCYAaaPK_FBV_nTeA86JAVKRuQvXpsnwJY/edit"||field('validation_document_url')!=="https://docs.google.com/document/d/1Qnx5ws4GqjW4QmEOUvntS_Yrc03wE0ij0JMKJmtJcD0/edit"||field('autorisation_publication')!=='preproduction_uniquement'||field('statut_editorial')!=='prepublication'||!["Julien tenait à sa fiche. Chaque mois, il pouvait montrer à Véronique combien il en avait vérifié. La dinguerie.","J'avoue, j'avais rarement rencontré quelqu'un d'aussi motivé à l'idée de moins travailler. Sandrine était prête à passer deux heures à chercher comment éviter d'en bosser dix. Je lui ai demandé si sa méthode pouvait s'appliquer à mon métier. Elle a proposé de regarder ce que je faisais de mes journées.","La formation de Maxime, j'avais adoré. Celle de Sandrine commençait à me demander de bosser. J'étais pas venue pour ça."].every(p=>expected.includes(p)))errors.push('Harmonisation Lola V2.2 : microchangements ou reconduction documentaire non conformes.');
}

// Sophie Touclic V2.1 : texte, distribution, signature et classement.
{
 const slug='numerique-telecom/cmd-naf-16',href='/media/articles/'+slug+'/',html=read('media/articles/'+slug+'/index.html');
 const source=fs.readFileSync(path.resolve('../content/articles/'+slug+'.md'),'utf8');
 const front=source.match(/^---\n([\s\S]*?)\n---\n\n([\s\S]*)$/);
 const field=k=>JSON.parse(front[1].split('\n').find(l=>l.startsWith(k+': ')).slice(k.length+2));
 const decode=s=>s.replace(/&#(x[0-9a-f]+|\d+);/gi,(_,v)=>String.fromCodePoint(v[0].toLowerCase()==='x'?parseInt(v.slice(1),16):Number(v))).replace(/&apos;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 const story=html.match(/<article\b[^>]*data-article-id="numerique-telecom\/cmd-naf-16"[^>]*>([\s\S]*?)<\/article>/i)?.[1]??'';
 const rendered=[...story.matchAll(/<(p|h2)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m=>(m[1]==='h2'?'## ':'')+decode(m[2].replace(/<[^>]*>/g,'')));
 const expected=front[2].trim().split(/\n\n/);
 const full=[field('title'),field('summary'),field('signature_auteur'),'Fiction satirique · Raisons et déraisons',...expected.map(x=>x.replace(/^## /,'')),field('source_notice')];
 if(JSON.stringify(rendered)!==JSON.stringify(expected)||full.length!==73||full.join('\n').length!==8812||expected.filter(x=>x.startsWith('## ')).length!==5||expected.filter(x=>x.startsWith('— ')).length!==11||(story.match(/class="fiction-dialogue-turn"/g)||[]).length!==11||expected.at(-1)!=="Je lui ai demandé s'il en était bien certain.")errors.push('Sophie Touclic V2.1 : texte ou structure non concordants.');
 const h1=html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]??'',lead=html.match(/<p class="lead">([\s\S]*?)<\/p>/)?.[1]??'';
 const signature=html.match(/<section\b[^>]*aria-label="Signature de l’auteur"[^>]*>([\s\S]*?)<\/section>/)?.[1]??'';
 if(decode(h1)!==field('title')||decode(lead)!==field('summary')||!decode(html).includes(field('source_notice'))||!html.includes('Fiction satirique · Reportage')||!signature.includes('<h2>Lola Genzed</h2>')||!signature.includes('href="/media/auteurs/lola-genzed/"')||field('source_document_version')!=='V2.1'||field('signature_auteur')!=='Lola Genzed'||!html.includes(field('hero_image'))||!decode(html).includes(field('image_alt')))errors.push('Sophie Touclic V2.1 : titre, chapô, signature, notice ou visuel non conformes.');
 for(const name of ['Sophie Touclic','Nadia Burnoute','Philippe Narcisso','Stéphane Areac','Jules Rapia'])if(!decode(story).includes(name))errors.push('Sophie Touclic V2.1 : personnage manquant '+name);
 for(const page of ['media/publications/index.html','media/cycles/numerique/index.html','media/cycles/numerique-telecom/conversations/C4/index.html','media/scenes/index.html','media/lectures/operations-organisation/index.html','media/auteurs/lola-genzed/index.html'])if(!read(page).includes(href))errors.push('Sophie Touclic : navigation incorrecte '+page);
 for(const page of ['media/index.html','media/publications/index.html','media/cycles/numerique/index.html','media/cycles/numerique-telecom/conversations/C4/index.html','media/scenes/index.html','media/lectures/operations-organisation/index.html','media/auteurs/lola-genzed/index.html']){
  const pageHtml=decode(read(page));if(pageHtml.includes("L'IA avait supprimé 80 % des problèmes. Elle avait confié les autres aux survivants."))errors.push('Sophie Touclic : ancien titre V4 encore présent '+page);
 }
 if(/ServiPlus|Grandval/i.test(decode(html)))errors.push('Sophie Touclic : ancienne dénomination dans la page article');
 for(const page of ['media/index.html','media/publications/index.html','media/cycles/numerique/index.html','media/cycles/numerique-telecom/conversations/C4/index.html','media/scenes/index.html','media/lectures/operations-organisation/index.html','media/auteurs/lola-genzed/index.html'])if(/ServiPlus|Grandval/i.test(decode(read(page))))errors.push('Sophie Touclic : ancienne dénomination '+page);
 if(!/name="robots"\s+content="noindex,nofollow"/.test(html)||/CMD-NAF-16|AR01|SD17|D12|117 C, 13 PC/.test(story))errors.push('Sophie Touclic : indexation ou métadonnées internes visibles.');
 if(field('source_document_url')!=="https://docs.google.com/document/d/1CPOk-Pb9oSTzCAwEJRACHMOFZhWX6nQctBDHHbOb-sE/edit"||field('validation_document_url')!=="https://docs.google.com/document/d/1770eZbLu8vVoEN9IEoiVmFV-AAdEOti78uA7aAIBqR0/edit"||field('autorisation_publication')!=='preproduction_uniquement'||field('statut_editorial')!=='prepublication'||!["Lunaire. J'ai demandé comment ils comptaient les clients qui avaient abandonné. Les 80 % de Stéphane, c'étaient les conversations terminées sans conseiller. Même si le client avait quitté la discussion de lui-même.","J'étais venue prendre trois notes et me casser avant le déjeuner. J'ai désactivé le mode économie d'énergie de mon téléphone.","Les gens ont rigolé. Sophie aussi, avec un peu de retard. Elle a demandé à Stéphane de passer à la diapositive suivante. C'était celle où figuraient les avantages de l'outil en matière de fidélisation.","J'ai envoyé un message à ma collègue Emma Santhune, à la rédaction, pour lui dire que j'avais probablement de quoi faire un très bon article. Philippe avait l'air furieux. J'étais ravie."].every(p=>expected.includes(p)))errors.push('Harmonisation Lola V2.1 : microchangements ou reconduction documentaire non conformes.');
}

// Marianne Dorpeu V1.1 : texte, distribution, signature et classement.
{
 const slug='tourisme/tou-c2-u1-fin-01-marianne-delmas',href='/media/articles/'+slug+'/',html=read('media/articles/'+slug+'/index.html');
 const source=fs.readFileSync(path.resolve('../content/articles/'+slug+'.md'),'utf8');
 const front=source.match(/^---\n([\s\S]*?)\n---\n\n([\s\S]*)$/);
 const field=k=>JSON.parse(front[1].split('\n').find(l=>l.startsWith(k+': ')).slice(k.length+2));
 const decode=s=>s.replace(/&#(x[0-9a-f]+|\d+);/gi,(_,v)=>String.fromCodePoint(v[0].toLowerCase()==='x'?parseInt(v.slice(1),16):Number(v))).replace(/&apos;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 const story=html.match(/<article\b[^>]*data-article-id="tourisme\/tou-c2-u1-fin-01-marianne-delmas"[^>]*>([\s\S]*?)<\/article>/i)?.[1]??'';
 const rendered=[...story.matchAll(/<(p|h2)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m=>(m[1]==='h2'?'## ':m[0].includes('class="marianne-dialogue-line"')?'— ':'')+decode(m[2].replace(/<[^>]*>/g,'')));
 const expected=front[2].trim().split(/\n\n/);
 const full=[field('title'),field('summary'),field('signature_auteur'),'Fiction satirique · Les interrogatoires',...expected.map(x=>x.replace(/^## /,'')),field('source_notice')];
 if(JSON.stringify(rendered)!==JSON.stringify(expected)||full.length!==126||full.join('\n').length!==9447||expected.filter(x=>x.startsWith('## ')).length!==5||expected.filter(x=>x.startsWith('— ')).length!==104||(story.match(/class="marianne-dialogue-line"/g)||[]).length!==104||expected.at(-1)!=="— Avant de prévenir les autres, si possible.")errors.push('Marianne Dorpeu V1.1 : texte ou structure non concordants.');
 const h1=html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]??'',lead=html.match(/<p class="lead">([\s\S]*?)<\/p>/)?.[1]??'';
 const signature=html.match(/<section\b[^>]*aria-label="Signature de l’auteur"[^>]*>([\s\S]*?)<\/section>/)?.[1]??'';
 if(decode(h1)!==field('title')||decode(lead)!==field('summary')||!decode(html).includes(field('source_notice'))||!html.includes('Fiction satirique · Interview')||!signature.includes('<h2>Emma Santhune</h2>')||!signature.includes('href="/media/auteurs/emma-santhune/"')||field('source_document_version')!=='V1.1'||field('signature_auteur')!=='Emma Santhune'||front[1].split('\n').some(l=>l.startsWith('hero_image: ')))errors.push('Marianne Dorpeu V1.1 : titre, chapô, signature, notice ou visuel non conformes.');
 for(const name of ['Marianne Dorpeu','Emma Santhune'])if(!decode(story).includes(name))errors.push('Marianne Dorpeu V1.1 : personnage manquant '+name);
 for(const page of ['media/publications/index.html','media/cycles/tourisme/index.html','media/cycles/tourisme/conversations/C2/index.html','media/scenes/index.html','media/lectures/finance-investissement/index.html','media/auteurs/emma-santhune/index.html'])if(!read(page).includes(href))errors.push('Marianne Dorpeu : navigation incorrecte '+page);
 for(const page of ['media/index.html','media/publications/index.html','media/cycles/tourisme/index.html','media/cycles/tourisme/conversations/C2/index.html','media/scenes/index.html','media/lectures/finance-investissement/index.html','media/auteurs/emma-santhune/index.html']){
  const pageHtml=decode(read(page));if(pageHtml.includes("J'ai fermé des chambres pour sauver mon hôtel. On m'a demandé si j'avais pensé à accueillir des clients."))errors.push('Marianne Dorpeu : ancien titre historique encore présent '+page);
 }
 if(/Marianne Delmas|Dortpeu|Jean Toksik|Jean Toksic/.test(decode(story+' '+h1+' '+lead+' '+signature)))errors.push('Marianne Dorpeu : ancienne identité visible');
 if(read('media/auteurs/jean-toksik/index.html').includes(href))errors.push('Marianne Dorpeu : ancienne attribution à Jean Toksik');
 if(!/name="robots"\s+content="noindex,nofollow"/.test(html)||/TOU-C2-U1-FIN-01|AR01|SD14|D01|105 C, 11 PC/.test(story))errors.push('Marianne Dorpeu : indexation ou métadonnées internes visibles.');
}

// Martine Jipépé V2.0 : texte, distribution, signature et classement.
{
 const slug='social-medicosocial/cmd-naf-11',href='/media/articles/'+slug+'/',html=read('media/articles/'+slug+'/index.html');
 const source=fs.readFileSync(path.resolve('../content/articles/'+slug+'.md'),'utf8');
 const front=source.match(/^---\n([\s\S]*?)\n---\n\n([\s\S]*)$/);
 const field=k=>JSON.parse(front[1].split('\n').find(l=>l.startsWith(k+': ')).slice(k.length+2));
 const decode=s=>s.replace(/&#(x[0-9a-f]+|\d+);/gi,(_,v)=>String.fromCodePoint(v[0].toLowerCase()==='x'?parseInt(v.slice(1),16):Number(v))).replace(/&apos;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 const story=html.match(/<article\b[^>]*data-article-id="social-medicosocial\/cmd-naf-11"[^>]*>([\s\S]*?)<\/article>/i)?.[1]??'';
 const rendered=[...story.matchAll(/<(p|h2)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m=>(m[1]==='h2'?'## ':m[0].includes('class="martine-dialogue-line"')?'— ':'')+decode(m[2].replace(/<[^>]*>/g,'')));
 const expected=front[2].trim().split(/\n\n/);
 const full=[field('title'),field('summary'),field('signature_auteur'),'Fiction satirique · Les interrogatoires',...expected.map(x=>x.replace(/^## /,'')),field('source_notice')];
 if(JSON.stringify(rendered)!==JSON.stringify(expected)||full.length!==127||full.join('\n').length!==9523||expected.filter(x=>x.startsWith('## ')).length!==5||expected.filter(x=>x.startsWith('— ')).length!==102||(story.match(/class="martine-dialogue-line"/g)||[]).length!==102||expected.at(-1)!=="— Quand vous serez venue.")errors.push('Martine Jipépé V2.0 : texte ou structure non concordants.');
 const h1=html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]??'',lead=html.match(/<p class="lead">([\s\S]*?)<\/p>/)?.[1]??'';
 const signature=html.match(/<section\b[^>]*aria-label="Signature de l’auteur"[^>]*>([\s\S]*?)<\/section>/)?.[1]??'';
 if(decode(h1)!==field('title')||decode(lead)!==field('summary')||!decode(html).includes(field('source_notice'))||!html.includes('Fiction satirique · Interview')||!signature.includes('<h2>Emma Santhune</h2>')||!signature.includes('href="/media/auteurs/emma-santhune/"')||field('source_document_version')!=='V2.0'||field('signature_auteur')!=='Emma Santhune'||!html.includes(field('hero_image'))||!decode(html).includes(field('image_alt')))errors.push('Martine Jipépé V2.0 : titre, chapô, signature, notice ou visuel non conformes.');
 for(const name of ['Martine Jipépé','Gérard Chocaze','Emma Santhune'])if(!decode(story).includes(name))errors.push('Martine Jipépé V2.0 : personnage manquant '+name);
 for(const page of ['media/publications/index.html','media/cycles/social-medicosocial/index.html','media/cycles/social-medicosocial/conversations/C2/index.html','media/scenes/index.html','media/lectures/strategie-gouvernance/index.html','media/auteurs/emma-santhune/index.html'])if(!read(page).includes(href))errors.push('Martine Jipépé : navigation incorrecte '+page);
 for(const page of ['media/index.html','media/publications/index.html','media/cycles/social-medicosocial/index.html','media/cycles/social-medicosocial/conversations/C2/index.html','media/scenes/index.html','media/lectures/strategie-gouvernance/index.html','media/auteurs/emma-santhune/index.html']){
  const pageHtml=decode(read(page));if(pageHtml.includes("J'ai dix places à ouvrir, cinq salariés à trouver et trois élus qui veulent couper le ruban."))errors.push('Martine Jipépé : ancien titre historique encore présent '+page);
 }
 if(/Martine Vautrin|Jean Toksik|Jean Toksic/.test(decode(story+' '+h1+' '+lead+' '+signature)))errors.push('Martine Jipépé : ancienne identité visible');
 if(read('media/auteurs/jean-toksik/index.html').includes(href))errors.push('Martine Jipépé : ancienne attribution à Jean Toksik');
 if(!decode(story).includes('Le conseil n\'a pas encore tranché.')||!decode(story).includes('cinq salariés rien que pour les trente résidents actuels'))errors.push('Martine Jipépé : distinction entre recommandation et décision, ou effectif actuel, manquante');
 if(!/name="robots"\s+content="noindex,nofollow"/.test(html)||/CMD-NAF-11|AR04|SD09|D08|103 C, 12 PC/.test(story))errors.push('Martine Jipépé : indexation ou métadonnées internes visibles.');
}

// David Monogane V2.1 : texte, distribution, signature et classement.
{
 const slug='internationalisation/cmd-naf-09',href='/media/articles/'+slug+'/',html=read('media/articles/'+slug+'/index.html');
 const source=fs.readFileSync(path.resolve('../content/articles/'+slug+'.md'),'utf8');
 const front=source.match(/^---\n([\s\S]*?)\n---\n\n([\s\S]*)$/);
 const field=k=>JSON.parse(front[1].split('\n').find(l=>l.startsWith(k+': ')).slice(k.length+2));
 const decode=s=>s.replace(/&#(x[0-9a-f]+|\d+);/gi,(_,v)=>String.fromCodePoint(v[0].toLowerCase()==='x'?parseInt(v.slice(1),16):Number(v))).replace(/&apos;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 const story=html.match(/<article\b[^>]*data-article-id="internationalisation\/cmd-naf-09"[^>]*>([\s\S]*?)<\/article>/i)?.[1]??'';
 const rendered=[...story.matchAll(/<(p|h2)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m=>(m[1]==='h2'?'## ':m[0].includes('class="david-dialogue-line"')?'— ':'')+decode(m[2].replace(/<[^>]*>/g,'')));
 const expected=front[2].trim().split(/\n\n/);
 const full=[field('title'),field('summary'),field('signature_auteur'),'Fiction satirique · Les interrogatoires',...expected.map(x=>x.replace(/^## /,'')),field('source_notice')];
 if(JSON.stringify(rendered)!==JSON.stringify(expected)||full.length!==147||full.join('\n').length!==9900||expected.filter(x=>x.startsWith('## ')).length!==5||expected.filter(x=>x.startsWith('— ')).length!==115||(story.match(/class="david-dialogue-line"/g)||[]).length!==115||expected.at(-1)!=="— Redha lit mes articles, frère.")errors.push('David Monogane V2.1 : texte ou structure non concordants.');
 const h1=html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]??'',lead=html.match(/<p class="lead">([\s\S]*?)<\/p>/)?.[1]??'';
 const signature=html.match(/<section\b[^>]*aria-label="Signature de l’auteur"[^>]*>([\s\S]*?)<\/section>/)?.[1]??'';
 if(decode(h1)!==field('title')||decode(lead)!==field('summary')||!decode(html).includes(field('source_notice'))||!html.includes('Fiction satirique · Interview')||!signature.includes('<h2>Winnie Bouba</h2>')||!signature.includes('href="/media/auteurs/winnie-bouba/"')||field('source_document_version')!=='V2.1'||field('signature_auteur')!=='Winnie Bouba'||front[1].split('\n').some(l=>l.startsWith('hero_image: '))||html.includes('/images/int-c3-cmd-naf-09-visuel-v2.webp'))errors.push('David Monogane V2.1 : titre, chapô, signature, notice ou visuel non conformes.');
 for(const name of ['David Monogane','Nathalie Planbé','Philippe Conte','Winnie Bouba','Jean Toksik','Redha Kcheff'])if(!decode(story).includes(name))errors.push('David Monogane V2.1 : personnage manquant '+name);
 for(const page of ['media/publications/index.html','media/cycles/internationalisation/index.html','media/cycles/internationalisation/conversations/C3/index.html','media/scenes/index.html','media/lectures/operations-organisation/index.html','media/auteurs/winnie-bouba/index.html'])if(!read(page).includes(href))errors.push('David Monogane : navigation incorrecte '+page);
 for(const page of ['media/index.html','media/publications/index.html','media/cycles/internationalisation/index.html','media/cycles/internationalisation/conversations/C3/index.html','media/scenes/index.html','media/lectures/operations-organisation/index.html','media/auteurs/winnie-bouba/index.html']){
  const pageHtml=decode(read(page));if(pageHtml.includes("Nous avons trouvé un deuxième fournisseur. Il ne nous reste plus qu'à pouvoir utiliser ses pièces."))errors.push('David Monogane : ancien titre historique encore présent '+page);
 
 if(field('source_document_url')!=="https://docs.google.com/document/d/1YN5LSd1obZ-UOTyhIn5EKG3qbKHDvi5jIH9jXUNW-Po/edit"||field('validation_document_url')!=="https://docs.google.com/document/d/1jJe5tj9Yf2qA3nAwzapOsVVKt44JwYi9zaiOOBVxEQs/edit"||field('autorisation_publication')!=='preproduction_uniquement'||field('statut_editorial')!=='prepublication'||!["Il parle de Redha Kcheff, notre rédacteur en chef.","— Redha, il a pas besoin d'être sécurisé contre moi, David.","— Redha lit mes articles, frère."].every(p=>expected.includes(p))||/Benoît/.test(decode(story)))errors.push('Harmonisation david-winnie-v21 : microchangements ou références non conformes.');
}
 if(/Claire Vignal/.test(decode(story+' '+h1+' '+lead+' '+signature)))errors.push('David Monogane : ancienne identité visible');
 if(read('media/auteurs/jean-toksik/index.html').includes(href))errors.push('David Monogane : ancienne attribution à Jean Toksik');
 if(!decode(story).includes('On lance la qualification. Si les essais sont bons')||!decode(story).includes('Trente-huit mille quatre cents euros de marge si les ventes sont perdues.')||!decode(story).includes('dix-neuf mille deux cents euros immobilisés')||!decode(story).includes('Pas tous les ans.'))errors.push('David Monogane : hypothèses économiques ou décision conditionnelle manquantes');
 if((decode(story).match(/Jean Toksik/g)||[]).length!==2||/interview-speaker">Jean/.test(story))errors.push('David Monogane : mentions Jean Toksik ou attribution incorrectes');
 if(!/name="robots"\s+content="noindex,nofollow"/.test(html)||/CMD-NAF-09|AR04|SD16|D12|103 C, 12 PC/.test(story))errors.push('David Monogane : indexation ou métadonnées internes visibles.');
}

// David Doudou V1.0 : texte, distribution, signature et classement.
{
 const slug='culture-medias/cmd-naf-15',href='/media/articles/'+slug+'/',html=read('media/articles/'+slug+'/index.html');
 const source=fs.readFileSync(path.resolve('../content/articles/'+slug+'.md'),'utf8');
 const front=source.match(/^---\n([\s\S]*?)\n---\n\n([\s\S]*)$/);
 const field=k=>JSON.parse(front[1].split('\n').find(l=>l.startsWith(k+': ')).slice(k.length+2));
 const decode=s=>s.replace(/&#(x[0-9a-f]+|\d+);/gi,(_,v)=>String.fromCodePoint(v[0].toLowerCase()==='x'?parseInt(v.slice(1),16):Number(v))).replace(/&apos;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 const story=html.match(/<article\b[^>]*data-article-id="culture-medias\/cmd-naf-15"[^>]*>([\s\S]*?)<\/article>/i)?.[1]??'';
 const rendered=[...story.matchAll(/<(p|h2)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m=>(m[1]==='h2'?'## ':m[0].includes('class="doudou-dialogue-line"')?'— ':'')+decode(m[2].replace(/<[^>]*>/g,'')));
 const expected=front[2].trim().split(/\n\n/);
 const full=[field('title'),field('summary'),field('signature_auteur'),'Fiction satirique · Les interrogatoires',...expected.map(x=>x.replace(/^## /,'')),field('source_notice')];
 if(JSON.stringify(rendered)!==JSON.stringify(expected)||full.length!==129||full.join('\n').length!==9547||expected.filter(x=>x.startsWith('## ')).length!==5||expected.filter(x=>x.startsWith('— ')).length!==99||(story.match(/class="doudou-dialogue-line"/g)||[]).length!==99||expected.at(-1)!=="— Je vais leur mettre le lien normal.")errors.push('David Doudou V1.0 : texte ou structure non concordants.');
 const h1=html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]??'',lead=html.match(/<p class="lead">([\s\S]*?)<\/p>/)?.[1]??'';
 const signature=html.match(/<section\b[^>]*aria-label="Signature de l’auteur"[^>]*>([\s\S]*?)<\/section>/)?.[1]??'';
 if(decode(h1)!==field('title')||decode(lead)!==field('summary')||!decode(html).includes(field('source_notice'))||!html.includes('Fiction satirique · Interview')||!signature.includes('<h2>Winnie Bouba</h2>')||!signature.includes('href="/media/auteurs/winnie-bouba/"')||field('source_document_version')!=="V1.0"||field('signature_auteur')!=='Winnie Bouba'||!html.includes(field('hero_image'))||!decode(html).includes(field('image_alt')))errors.push('David Doudou V1.0 : titre, chapô, signature, notice ou visuel non conformes.');
 for(const name of ["David Doudou","Isabelle Serré","Jérôme Rabais","Winnie Bouba"])if(!decode(story).includes(name))errors.push('David Doudou V1.0 : personnage manquant '+name);
 for(const page of ['media/publications/index.html','media/cycles/culture-medias/index.html','media/cycles/culture-medias/conversations/C5/index.html','media/scenes/index.html','media/lectures/finance-investissement/index.html','media/auteurs/winnie-bouba/index.html'])if(!read(page).includes(href))errors.push('David Doudou : navigation incorrecte '+page);
 for(const page of ['media/index.html','media/publications/index.html','media/cycles/culture-medias/index.html','media/cycles/culture-medias/conversations/C5/index.html','media/scenes/index.html','media/lectures/finance-investissement/index.html','media/auteurs/winnie-bouba/index.html']){
  const pageHtml=decode(read(page));if(pageHtml.includes("Nous avions promis 80 % pour la musique. Nous avions oublié de payer la plateforme."))errors.push('David Doudou : ancien titre historique encore présent '+page);
 }
 if(/Bernard Lemoine|Bernard Boncoeur|Mélodie Libre|Jean Toksik/.test(decode(story+' '+h1+' '+lead+' '+signature)))errors.push('David Doudou : ancienne identité visible');
 if(read('media/auteurs/jean-toksik/index.html').includes(href))errors.push('David Doudou : ancienne attribution à Jean Toksik');
 for(const phrase of ["Les contrats en cours doivent être respectés.","Pour les détenteurs des droits.","Je vais leur mettre le lien normal."])if(!decode(story).includes(phrase))errors.push("David Doudou : invariant manquant "+phrase);
 if(!/name="robots"\s+content="noindex,nofollow"/.test(html)||/CMD-NAF-15|AR04|SD08|D06|105 C, 12 PC/.test(story))errors.push('David Doudou : indexation ou métadonnées internes visibles.');
}

// Kevin Obstin V1.1 : texte, distribution, signature et classement.
{
 const slug='recherche-innovation/cmd-naf-17',href='/media/articles/'+slug+'/',html=read('media/articles/'+slug+'/index.html');
 const source=fs.readFileSync(path.resolve('../content/articles/'+slug+'.md'),'utf8');
 const front=source.match(/^---\n([\s\S]*?)\n---\n\n([\s\S]*)$/);
 const field=k=>JSON.parse(front[1].split('\n').find(l=>l.startsWith(k+': ')).slice(k.length+2));
 const decode=s=>s.replace(/&#(x[0-9a-f]+|\d+);/gi,(_,v)=>String.fromCodePoint(v[0].toLowerCase()==='x'?parseInt(v.slice(1),16):Number(v))).replace(/&apos;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 const story=html.match(/<article\b[^>]*data-article-id="recherche-innovation\/cmd-naf-17"[^>]*>([\s\S]*?)<\/article>/i)?.[1]??'';
 const rendered=[...story.matchAll(/<(p|h2)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m=>(m[1]==='h2'?'## ':m[0].includes('class="obstin-dialogue-line"')?'— ':'')+decode(m[2].replace(/<[^>]*>/g,'')));
 const expected=front[2].trim().split(/\n\n/);
 const full=[field('title'),field('summary'),field('signature_auteur'),'Fiction satirique · Les interrogatoires',...expected.map(x=>x.replace(/^## /,'')),field('source_notice')];
 if(JSON.stringify(rendered)!==JSON.stringify(expected)||full.length!==137||full.join('\n').length!==9798||expected.filter(x=>x.startsWith('## ')).length!==5||expected.filter(x=>x.startsWith('— ')).length!==106||(story.match(/class="obstin-dialogue-line"/g)||[]).length!==106||expected.at(-1)!=="— Ouais. Les tee-shirts, eux, ils sont prêts.")errors.push('Kevin Obstin V1.1 : texte ou structure non concordants.');
 const h1=html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]??'',lead=html.match(/<p class="lead">([\s\S]*?)<\/p>/)?.[1]??'';
 const signature=html.match(/<section\b[^>]*aria-label="Signature de l’auteur"[^>]*>([\s\S]*?)<\/section>/)?.[1]??'';
 if(decode(h1)!==field('title')||decode(lead)!==field('summary')||!decode(html).includes(field('source_notice'))||!html.includes('Fiction satirique · Interview')||!signature.includes('<h2>Winnie Bouba</h2>')||!signature.includes('href="/media/auteurs/winnie-bouba/"')||field('source_document_version')!=="V1.1"||field('signature_auteur')!=='Winnie Bouba'||!html.includes(field('hero_image'))||!decode(html).includes(field('image_alt')))errors.push('Kevin Obstin V1.1 : titre, chapô, signature, notice ou visuel non conformes.');
 for(const name of ["Kevin Obstin","Claire Cassedrime","Winnie Bouba"])if(!decode(story).includes(name))errors.push('Kevin Obstin V1.1 : personnage manquant '+name);
 for(const page of ['media/publications/index.html','media/cycles/recherche-innovation/index.html','media/cycles/recherche-innovation/conversations/C2/index.html','media/scenes/index.html','media/lectures/strategie-gouvernance/index.html','media/auteurs/winnie-bouba/index.html'])if(!read(page).includes(href))errors.push('Kevin Obstin : navigation incorrecte '+page);
 for(const page of ['media/index.html','media/publications/index.html','media/cycles/recherche-innovation/index.html','media/cycles/recherche-innovation/conversations/C2/index.html','media/scenes/index.html','media/lectures/strategie-gouvernance/index.html','media/auteurs/winnie-bouba/index.html']){
 }
 if(/Antoine D\.|BioMiracle|Jean Toksik/.test(decode(story+' '+h1+' '+lead+' '+signature)))errors.push('Kevin Obstin : ancienne identité visible');
 if(read('media/auteurs/jean-toksik/index.html').includes(href))errors.push('Kevin Obstin : ancienne attribution à Jean Toksik');
 for(const phrase of ["Il a refusé les dix-huit mois.","On n'a démontré ni son efficacité chez des patients ni sa sécurité.","On n'a aucune garantie qu'ils s'engageront."])if(!decode(story).includes(phrase))errors.push("Kevin Obstin : invariant manquant "+phrase);
 if(!/name="robots"\s+content="noindex,nofollow"/.test(html)||/CMD-NAF-17|AR08|SD01|SD16|D08|102 C, 13 PC/.test(story))errors.push('Kevin Obstin : indexation ou métadonnées internes visibles.');
}


 // Léa Chicon V2.1 : concordance complète, attribution et classification.
 {
 const slug='agriculture/agr-c1-b01-maraichage',href='/media/articles/'+slug+'/',html=read('media/articles/'+slug+'/index.html');
 const source=fs.readFileSync(path.resolve('../content/articles/'+slug+'.md'),'utf8');
 const front=source.match(/^---\n([\s\S]*?)\n---\n\n([\s\S]*)$/);
 const field=k=>JSON.parse(front[1].split('\n').find(l=>l.startsWith(k+': ')).slice(k.length+2));
 const decode=s=>s.replace(/&#(x[0-9a-f]+|\d+);/gi,(_,v)=>String.fromCodePoint(v[0].toLowerCase()==='x'?parseInt(v.slice(1),16):Number(v))).replace(/&apos;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 const story=html.match(/<article\b[^>]*data-article-id="agriculture\/agr-c1-b01-maraichage"[^>]*>([\s\S]*?)<\/article>/i)?.[1]??'';
 const rendered=[...story.matchAll(/<(p|h2)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m=>(m[1]==='h2'?'## ':m[0].includes('class="chicon-dialogue-line"')?'— ':'')+decode(m[2].replace(/<[^>]*>/g,'')));
 const expected=front[2].trim().split(/\n\n/);
 const full=[field('title'),field('summary'),field('signature_auteur'),'Fiction satirique · Les interrogatoires',...expected.map(x=>x.replace(/^## /,'')),field('source_notice')];
 if(JSON.stringify(rendered)!==JSON.stringify(expected)||full.length!==144||full.join('\n').length!==10049||expected.filter(x=>x.startsWith('## ')).length!==5||(story.match(/class="chicon-dialogue-line"/g)||[]).length!==102||expected.at(-1)!=='— Une.')errors.push('Léa Chicon : texte ou structure non concordants.');
 const speakers=[...story.matchAll(/class="interview-speaker">([^<]+)<\/span>/g)].map(m=>decode(m[1]));
 const expectedSpeakers=["Léa Chicon","Winnie Bouba","Léa Chicon","Léa Chicon","Winnie Bouba","Winnie Bouba","Léa Chicon","Winnie Bouba","Léa Chicon","Winnie Bouba","Winnie Bouba","Léa Chicon","Winnie Bouba","Winnie Bouba","Léa Chicon","Winnie Bouba","Léa Chicon","Winnie Bouba","Winnie Bouba","Léa Chicon","Winnie Bouba","Léa Chicon","Winnie Bouba","Léa Chicon","Winnie Bouba","Winnie Bouba","Léa Chicon","Winnie Bouba","Winnie Bouba","Winnie Bouba","Léa Chicon","Winnie Bouba","Léa Chicon","Winnie Bouba","Léa Chicon","Winnie Bouba","Léa Chicon","Winnie Bouba","Léa Chicon","Winnie Bouba","Léa Chicon","Romain Skyzovitch","Winnie Bouba","Romain Skyzovitch","Winnie Bouba","Romain Skyzovitch","Winnie Bouba","Romain Skyzovitch","Winnie Bouba","Romain Skyzovitch","Winnie Bouba","Léa Chicon","Winnie Bouba","Winnie Bouba","Romain Skyzovitch","Winnie Bouba","Winnie Bouba","Romain Skyzovitch","Winnie Bouba","Romain Skyzovitch","Winnie Bouba","Léa Chicon","Winnie Bouba","Léa Chicon","Winnie Bouba","Winnie Bouba","Léa Chicon","Winnie Bouba","Léa Chicon","Winnie Bouba","Léa Chicon","Winnie Bouba","Léa Chicon","Winnie Bouba","Léa Chicon","Winnie Bouba","Léa Chicon","Winnie Bouba","Léa Chicon","Winnie Bouba","Léa Chicon","Winnie Bouba","Winnie Bouba","Léa Chicon","Winnie Bouba","Léa Chicon","Winnie Bouba","Winnie Bouba","Léa Chicon","Winnie Bouba","Léa Chicon","Winnie Bouba","Winnie Bouba","Winnie Bouba","Léa Chicon","Winnie Bouba","Léa Chicon","Winnie Bouba","Léa Chicon","Winnie Bouba","Léa Chicon","Winnie Bouba"];
 if(JSON.stringify(speakers)!==JSON.stringify(expectedSpeakers))errors.push('Léa Chicon : attribution des répliques non concordante.');
 const h1=html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]??'',lead=html.match(/<p class="lead">([\s\S]*?)<\/p>/)?.[1]??'';
 const signature=html.match(/<section\b[^>]*aria-label="Signature de l’auteur"[^>]*>([\s\S]*?)<\/section>/)?.[1]??'';
 if(decode(h1)!==field('title')||decode(lead)!==field('summary')||!decode(html).includes(field('source_notice'))||!html.includes('Fiction satirique · Interview')||!signature.includes('<h2>Winnie Bouba</h2>')||!signature.includes('href="/media/auteurs/winnie-bouba/"')||field('source_document_version')!=='V2.1'||field('signature_auteur')!=='Winnie Bouba'||field('publication_date')!=='2026-11-06T12:00:00+01:00'||/<meta\b[^>]*name="sda-source-illustration"/.test(html))errors.push('Léa Chicon : métadonnées ou visuel incorrects.');
 for(const page of ['media/publications/index.html','media/cycles/agriculture/index.html','media/cycles/agriculture/conversations/C1/index.html','media/scenes/index.html','media/lectures/strategie-gouvernance/index.html','media/auteurs/winnie-bouba/index.html'])if(!read(page).includes(href))errors.push('Léa Chicon : navigation incorrecte '+page);
 if(read('media/auteurs/jean-toksik/index.html').includes(href)||/Léa Morel|Jean Toksik|Jean Toksic/.test(decode(story+' '+h1+' '+lead+' '+signature)))errors.push('Léa Chicon : ancienne identité visible.');
 if(!decode(story).includes("Ça dépend du contrat et de ce qui s'est passé. Un aléa climatique exceptionnel, c'est autre chose.")||!decode(story).includes('Romain Skyzovitch')||! /name="robots"\s+content="noindex,nofollow"/.test(html))errors.push('Léa Chicon : invariant ou indexation incorrects.');
 }

// Stéphane Bledur V2.1 : texte, distribution, signature et classement.
{
 const slug='agriculture/agr-c1-b04-cereales',href='/media/articles/'+slug+'/',html=read('media/articles/'+slug+'/index.html');
 const source=fs.readFileSync(path.resolve('../content/articles/'+slug+'.md'),'utf8');
 const front=source.match(/^---\n([\s\S]*?)\n---\n\n([\s\S]*)$/);
 const field=k=>JSON.parse(front[1].split('\n').find(l=>l.startsWith(k+': ')).slice(k.length+2));
 const decode=s=>s.replace(/&#(x[0-9a-f]+|\d+);/gi,(_,v)=>String.fromCodePoint(v[0].toLowerCase()==='x'?parseInt(v.slice(1),16):Number(v))).replace(/&apos;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 const story=html.match(/<article\b[^>]*data-article-id="agriculture\/agr-c1-b04-cereales"[^>]*>([\s\S]*?)<\/article>/i)?.[1]??'';
 const rendered=[...story.matchAll(/<(p|h2)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m=>(m[1]==='h2'?'## ':'')+decode(m[2].replace(/<[^>]*>/g,'')));
 const expected=front[2].trim().split(/\n\n/);
 const full=[field('title'),field('summary'),field('signature_auteur'),'Fiction satirique · Raisons et déraisons',...expected.map(x=>x.replace(/^## /,'')),field('source_notice')];
 if(JSON.stringify(rendered)!==JSON.stringify(expected)||full.length!==77||full.join('\n').length!==8972||expected.filter(x=>x.startsWith('## ')).length!==5||expected.filter(x=>x.startsWith('— ')).length!==27||(story.match(/class="fiction-dialogue-turn"/g)||[]).length!==27||expected.at(-1)!=="Stéphane a demandé à Manon d'aller chercher le champagne. Cette fois, elle a sorti les verres.")errors.push('Stéphane Bledur V2.1 : texte ou structure non concordants.');
 const h1=html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]??'',lead=html.match(/<p class="lead">([\s\S]*?)<\/p>/)?.[1]??'';
 const signature=html.match(/<section\b[^>]*aria-label="Signature de l’auteur"[^>]*>([\s\S]*?)<\/section>/)?.[1]??'';
 if(decode(h1)!==field('title')||decode(lead)!==field('summary')||!decode(html).includes(field('source_notice'))||!html.includes('Fiction satirique · Reportage')||!signature.includes('<h2>Thierry Chmonfils</h2>')||!signature.includes('href="/media/auteurs/thierry-chmonfils/"')||field('source_document_version')!=='V2.1'||field('signature_auteur')!=='Thierry Chmonfils'||/<meta\b[^>]*name="sda-source-illustration"/.test(html))errors.push('Stéphane Bledur V2.1 : titre, chapô, signature, notice ou visuel non conformes.');
 for(const name of ['Stéphane Bledur','Manon','Maxime','Arthur Recelle','Nathalie','Michel'])if(!decode(story).includes(name))errors.push('Stéphane Bledur V2.1 : personnage manquant '+name);
 for(const page of ['media/publications/index.html','media/cycles/agriculture/index.html','media/cycles/agriculture/conversations/C1/index.html','media/scenes/index.html','media/lectures/operations-organisation/index.html','media/auteurs/thierry-chmonfils/index.html'])if(!read(page).includes(href))errors.push('Stéphane Bledur : navigation incorrecte '+page);
 if(!/name="robots"\s+content="noindex,nofollow"/.test(html)||/AGR-C1-B04|AR10|SD04|D08|122 C, 13 PC/.test(story))errors.push('Stéphane Bledur : indexation ou métadonnées internes visibles.');
 const speakers=[...story.matchAll(/class="fiction-dialogue-speaker">([^<]+)<\/span>/g)].map(m=>decode(m[1]));
 if(JSON.stringify(speakers)!==JSON.stringify(["Stéphane Bledur","Stéphane Bledur","Thierry Chmonfils","Stéphane Bledur","Thierry Chmonfils","Manon","Thierry Chmonfils","Thierry Chmonfils","Stéphane Bledur","Arthur Recelle","Stéphane Bledur","Arthur Recelle","Stéphane Bledur","Arthur Recelle","Stéphane Bledur","Arthur Recelle","Manon","Thierry Chmonfils","Stéphane Bledur","Manon","Thierry Chmonfils","Manon","Manon","Nathalie","Stéphane Bledur","Michel","Michel"]))errors.push('Stéphane Bledur : attribution des dialogues non conforme.');
 if(!decode(story).includes("— Si on attend, a dit Manon, six tonnes et demie de grain vendable, ça représente à peu près les 1 224 euros. Après, faut voir ce qu'on économise en séchage et transport, et ce qu'on risque sur la qualité. Je sais pas ce qu'on va perdre, justement.")||!decode(story).includes("— T'es le quatrième à me le dire ce matin.")||/Gérard, 59 ans|Élise|comptable lui a conseillé/.test(decode(story+' '+h1+' '+lead)))errors.push('Stéphane Bledur : invariant ou ancienne identité incorrecte.');
 if(field('lecture_principale')!=='operations-organisation'||field('perspective_principale')!=='operations-organisation'||field('publication_date')!=='2026-11-06T12:00:00+01:00')errors.push('Stéphane Bledur : classification ou date incorrecte.');
}

// Romain Duvent V2.1 : texte, distribution, signature et classement.
{
 const slug='action-publique/cmd-naf-14',href='/media/articles/'+slug+'/',html=read('media/articles/'+slug+'/index.html');
 const source=fs.readFileSync(path.resolve('../content/articles/'+slug+'.md'),'utf8');
 const front=source.match(/^---\n([\s\S]*?)\n---\n\n([\s\S]*)$/);
 const field=k=>JSON.parse(front[1].split('\n').find(l=>l.startsWith(k+': ')).slice(k.length+2));
 const decode=s=>s.replace(/&#(x[0-9a-f]+|\d+);/gi,(_,v)=>String.fromCodePoint(v[0].toLowerCase()==='x'?parseInt(v.slice(1),16):Number(v))).replace(/&apos;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 const story=html.match(/<article\b[^>]*data-article-id="action-publique\/cmd-naf-14"[^>]*>([\s\S]*?)<\/article>/i)?.[1]??'';
 const rendered=[...story.matchAll(/<(p|h2)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m=>(m[1]==='h2'?'## ':'')+decode(m[2].replace(/<[^>]*>/g,'')));
 const expected=front[2].trim().split(/\n\n/);
 const full=[field('title'),field('summary'),field('signature_auteur'),'Fiction satirique · Raisons et déraisons',...expected.map(x=>x.replace(/^## /,'')),field('source_notice')];
 if(JSON.stringify(rendered)!==JSON.stringify(expected)||full.length!==90||full.join('\n').length!==8960||expected.filter(x=>x.startsWith('## ')).length!==5||expected.filter(x=>x.startsWith('— ')).length!==39||(story.match(/class="fiction-dialogue-turn"/g)||[]).length!==39||expected.at(-1)!=="— Sarah, on vient de commencer. Vous allez pas déjà nous demander si ça sert à quelque chose.")errors.push('Romain Duvent V2.1 : texte ou structure non concordants.');
 const h1=html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]??'',lead=html.match(/<p class="lead">([\s\S]*?)<\/p>/)?.[1]??'';
 const signature=html.match(/<section\b[^>]*aria-label="Signature de l’auteur"[^>]*>([\s\S]*?)<\/section>/)?.[1]??'';
 if(decode(h1)!==field('title')||decode(lead)!==field('summary')||!decode(html).includes(field('source_notice'))||!html.includes('Fiction satirique · Reportage')||!signature.includes('<h2>Thierry Chmonfils</h2>')||!signature.includes('href="/media/auteurs/thierry-chmonfils/"')||field('source_document_version')!=='V2.1'||field('signature_auteur')!=='Thierry Chmonfils'||!html.includes(field('hero_image')))errors.push('Romain Duvent V2.1 : titre, chapô, signature, notice ou visuel non conformes.');
 for(const name of ['Romain Duvent','Inès Flatte','Nora El Chaab','Sarah Legal','Redha Kcheff'])if(!decode(story).includes(name))errors.push('Romain Duvent V2.1 : personnage manquant '+name);
 for(const page of ['media/publications/index.html','media/cycles/action-publique/index.html','media/cycles/action-publique/conversations/C7/index.html','media/scenes/index.html','media/lectures/droit-regulation/index.html','media/auteurs/thierry-chmonfils/index.html'])if(!read(page).includes(href))errors.push('Romain Duvent : navigation incorrecte '+page);
 if(!/name="robots"\s+content="noindex,nofollow"/.test(html)||/CMD-NAF-14|AR10|SD10|D12|119 C, 12 PC/.test(story))errors.push('Romain Duvent : indexation ou métadonnées internes visibles.');
 const speakers=[...story.matchAll(/class="fiction-dialogue-speaker">([^<]+)<\/span>/g)].map(m=>decode(m[1]));
 if(JSON.stringify(speakers)!==JSON.stringify(["Thierry Chmonfils","Thierry Chmonfils","Redha Kcheff","Romain Duvent","Romain Duvent","Inès Flatte","Romain Duvent","Inès Flatte","Nora El Chaab","Thierry Chmonfils","Nora El Chaab","Thierry Chmonfils","Nora El Chaab","Nora El Chaab","Romain Duvent","Nora El Chaab","Nora El Chaab","Romain Duvent","Nora El Chaab","Romain Duvent","Inès Flatte","Sarah Legal","Romain Duvent","Sarah Legal","Romain Duvent","Romain Duvent","Sarah Legal","Romain Duvent","Sarah Legal","Romain Duvent","Sarah Legal","Sarah Legal","Thierry Chmonfils","Sarah Legal","Romain Duvent","Inès Flatte","Romain Duvent","Inès Flatte","Romain Duvent"]))errors.push('Romain Duvent : attribution des dialogues non conforme.');
 for(const invariant of ["— Thierry Chmonfils, de Scènes d'Arbitrage.","Romain avait de quoi être fier. En trois ans, ses équipes avaient accompagné 120 collectivités, organisé 400 ateliers et enregistré 6 000 participations. Dix-huit millions d'euros avaient été dépensés. Sur son tableau de bord, les objectifs d'activité étaient tous atteints.","Avec six mille participations, dix-huit millions d'euros et mon invitation, j'avais presque fini mon article. Il me manquait juste les résultats.","— Moi, j'ai participé aux six réunions, a dit Nora. Vous m'avez comptée combien de fois ?","— Ben voilà. Ça fait toujours une seule personne qui habite à vingt kilomètres.","Inès a posé devant Romain le rapport d'évaluation achevé. Les chiffres d'activité étaient confirmés. Mais les informations recueillies ne permettaient pas d'établir que l'accès aux services s'était généralement amélioré. Romain a parcouru les pages. Il s'est arrêté sur le passage consacré à la commune de Nora.","— Là, il est interne.","Sarah lui a expliqué qu'en principe, au bout d'un mois sans réponse, l'association pouvait considérer que sa demande avait été refusée. Elle pourrait alors saisir la CADA, la Commission d'accès aux documents administratifs. Elle pourrait aussi la saisir en cas de refus explicite.","La commission rendrait un avis. Si celui-ci était favorable à l'association et que le ministère maintenait son refus, elle pourrait ensuite saisir le tribunal administratif. Un juge pourrait leur ordonner de transmettre les documents auxquels elle avait droit.","Romain a fini par demander à Sarah d'organiser, avec les services compétents, la transmission des documents accessibles. Il a également demandé à Inès de revoir le communiqué. Sarah lui a dit que la loi sur l'accès aux documents ne lui imposait pas de changer le texte de sa conférence. Mais il fallait pouvoir justifier ce qu'il annonçait.","La semaine suivante, l'association avait reçu le rapport et les annexes communicables. Inès avait préparé un nouveau communiqué. Le programme avait atteint ses objectifs d'activité. Ses effets sur l'amélioration des services restaient à établir.","— Sarah, on vient de commencer. Vous allez pas déjà nous demander si ça sert à quelque chose."])if(!decode(story).includes(invariant))errors.push('Romain Duvent : invariant absent '+invariant);
 if(/François Delorme|Claire Masson/.test(decode(story+' '+h1+' '+lead)))errors.push('Romain Duvent : ancienne identité visible.');
 if(field('lecture_principale')!=='droit-regulation'||field('perspective_principale')!=='droit-regulation'||field('publication_date')!=='2026-11-10T01:00:00+01:00')errors.push('Romain Duvent : classification ou date incorrecte.');
 if(field('source_document_url')!=="https://docs.google.com/document/d/1iGKTju5Ed3ilUIs4Ryjegl7tGgx69DvSAxoUxoqTAWQ/edit"||field('validation_document_url')!=="https://docs.google.com/document/d/1nTFB37WomGChAi_9SVoSEKKflnr2ypzK-k1Ectf1--g/edit"||field('autorisation_publication')!=='preproduction_uniquement'||field('statut_editorial')!=='prepublication'||/Benoît/.test(decode(story)))errors.push('Harmonisation action-publique/cmd-naf-14 : références ou nom canonique non conformes.');
}

// Fiches d'auteurs : bijection entre les articles effectivement rendus et leurs listes.
{
 const byAuthor=new Map();
 const directory=read('media/auteurs/index.html');
 const walk=dir=>{
  for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
   const full=path.join(dir,entry.name);
   if(entry.isDirectory())walk(full);
   else if(entry.name==='index.html'){
    const html=fs.readFileSync(full,'utf8');
    const article=html.match(/<article\b[^>]*data-article-id="([^"]+)"[^>]*>/)?.[0]??'';
    const id=article.match(/data-article-id="([^"]+)"/)?.[1];
    const slug=article.match(/data-author-slug="([^"]+)"/)?.[1];
    if(!id||!slug)returnIfUnsigned();
    else{
     const href='/media/auteurs/'+slug+'/';
     if(!html.includes('href="'+href+'"'))errors.push('Signature non cliquable : '+id);
     if(!byAuthor.has(slug))byAuthor.set(slug,[]);
     byAuthor.get(slug).push(id);
    }
   }
  }
 };
 function returnIfUnsigned(){}
 walk(articlesRoot);
 for(const [slug,ids] of byAuthor){
  const profile=read('media/auteurs/'+slug+'/index.html');
  if(!directory.includes('href="/media/auteurs/'+slug+'/"'))errors.push('Auteur absent de l’annuaire : '+slug);
  if(!/name="robots"\s+content="noindex,nofollow"/.test(profile))errors.push('Fiche auteur indexable : '+slug);
  const listed=[...profile.matchAll(/data-author-article="([^"]+)"/g)].map(m=>m[1]);
  if(JSON.stringify([...listed].sort())!==JSON.stringify([...ids].sort()))errors.push('Fiche auteur incomplète ou dupliquée : '+slug);
  for(const id of ids)if(!profile.includes('href="/media/articles/'+id+'/"'))errors.push('Lien article absent de la fiche : '+id);
 }
 for(const slug of ['oscar-sansfroid','lola-genzed','thierry-chmonfils','jean-toksik','emma-santhune','winnie-bouba'])if(!byAuthor.has(slug))errors.push('Auteur attendu manquant : '+slug);
 if(byAuthor.has('jean-toksic'))errors.push('Doublon historique Jean Toksic.');
 if(!byAuthor.get('jean-toksik')?.includes('industrie/ind-c1-cst-01-brouillon')||!byAuthor.get('jean-toksik')?.includes('immobilier/imm-c1-rc-04-karim'))errors.push('Jean : regroupement des signatures historiques incorrect.');
 if(!/name="robots"\s+content="noindex,nofollow"/.test(directory))errors.push('Annuaire auteur indexable.');
}


 // UX — distinction typographique structure / articles et navigation mobile.
 {
 const home=read('media/index.html');
 for(const page of ['media/index.html','media/publications/index.html','media/cycles/industrie/index.html','media/lectures/strategie-gouvernance/index.html','media/articles/action-publique/cmd-naf-14/index.html']){
  const html=read(page);
  if(!html.includes('--sda-structure-font:')||!html.includes('font-family:var(--sda-structure-font)!important')||!html.includes('.reading header h1')||!html.includes('.article-literary *')||!html.includes('/media/articles/'))errors.push('UX typographie : protection ou règle absente '+page);
  if(!html.includes('press-wordmark')||!html.includes('font-family:'))errors.push('UX typographie : identité du média absente '+page);
 }
 const compact51=(home.includes('name="sda-ux-revision" content="v9-paquet5.1"')||home.includes('name="sda-ux-revision" content="v9-paquet5.2"'));
 if(!compact51&&(!home.includes('flex-direction:column;align-items:flex-start;justify-content:flex-start;gap:9px')||!home.includes('margin-top:0;text-align:left;font-size:13px')))errors.push('UX typographie : liens de sections mobiles non empilés.');
 for(const id of ['home-title','home-latest','home-cycles','home-conversations',...(compact51?['home-more','home-elsewhere']:['home-angles'])])if(!home.includes('id="'+id+'"'))errors.push('UX typographie : titre structurel manquant '+id);
 }


 // UX — essai contemporain : conserver la structure des articles et les 8 perspectives.
 {
 const home=read('media/index.html');
 // Astro peut extraire le CSS global du bandeau dans une feuille liée.
 // Contrôler les styles réellement chargés par cette page, pas uniquement le HTML.
 const styles=[...home.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map(m=>m[1]);
 for(const match of home.matchAll(/<link\b[^>]*>/gi)){
  const tag=match[0];
  if(!/\brel\s*=\s*["']stylesheet["']/i.test(tag))continue;
  const href=tag.match(/\bhref\s*=\s*["']([^"']+)["']/i)?.[1];
  if(!href||/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(href))continue;
  const pathname=new URL(href,'https://preview.invalid/media/').pathname;
  const local=path.resolve(root,'.'+decodeURIComponent(pathname));
  if(!local.startsWith(root+path.sep))continue;
  styles.push(read(path.relative(root,local)));
 }
 const css=styles.join('\n');
 const wordmarkRules=[...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
  .filter(m=>m[1].includes('.press-wordmark')).map(m=>m[2]);
 if(!/\/fonts\/sda-fonts\.css/.test(css))errors.push('UX contemporain : feuille de polices locale absente.');
 const fontCss=read('fonts/sda-fonts.css');
 for(const family of ['Space Grotesk','IBM Plex Sans','IBM Plex Mono','Playfair Display','Literata'])if(!fontCss.includes("font-family: '"+family+"'"))errors.push('Police locale absente : '+family);
 const fontFaces=[...fontCss.matchAll(/@font-face\s*\{[^}]+\}/g)];
 if(fontFaces.length!==28)errors.push('Nombre de déclarations de police inattendu : '+fontFaces.length);
 for(const m of fontCss.matchAll(/url\(['"]?\/fonts\/([^'")]+)['"]?\)/g)){
  const file=path.join(root,'fonts',m[1]);
  if(!fs.existsSync(file))errors.push('Fichier de police absent : '+m[1]);
  else if(m[1].endsWith('.woff2')&&fs.readFileSync(file).subarray(0,4).toString()!=='wOF2')errors.push('WOFF2 invalide : '+m[1]);
 }
 for(const family of ['space-grotesk','ibm-plex-sans','ibm-plex-mono','playfair-display','literata'])if(!read('fonts/'+family+'-LICENSE.txt').includes('SIL OPEN FONT LICENSE'))errors.push('Licence OFL manquante : '+family);
 const inspectFontRequests=dir=>{for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const file=path.join(dir,entry.name);if(entry.isDirectory())inspectFontRequests(file);else if(entry.name.endsWith('.html')&&/fonts\.(googleapis|gstatic)\.com/.test(fs.readFileSync(file,'utf8')))errors.push('Police distante résiduelle : '+path.relative(root,file));}};
 inspectFontRequests(root);

 // E04.6 : la police littéraire doit gagner face à la règle Georgia globale.
 if(!/html body \.article\.article-literary\s*\{\s*font-family:\s*['"]Literata['"]\s*,\s*Georgia,\s*serif\s*!important/.test(css))errors.push('UX : la cascade n’assure pas Literata pour le corps des fictions.');

 if(!/--sda-display-font\s*:\s*['"]?Space Grotesk\b/i.test(css))errors.push('UX contemporain : variable de police d’affichage absente.');
 if(!wordmarkRules.some(rule=>/text-transform\s*:\s*lowercase\b/i.test(rule)&&/font-family\s*:\s*['"]?Space Grotesk\b/i.test(rule)))errors.push('UX contemporain : logotype Space Grotesk en minuscules absent.');
 const conversationCount=(home.match(/class="sda-v5-conversation-card(?: v95-subject)?"/g)||[]).length;
 const numberCount=(home.match(/class="sda-v5-conversation-number"/g)||[]).length;
 const perspectiveCount=(home.match(/class="sda-v6-perspective-card"/g)||[]).length;
 const compact51=(home.includes('name="sda-ux-revision" content="v9-paquet5.1"')||home.includes('name="sda-ux-revision" content="v9-paquet5.2"'));
 if(compact51){
  if((home.match(/data-home-subject="[^"]+"/g)||[]).length!==1||numberCount!==0||perspectiveCount!==0)errors.push('UX 5.1 : sujet unique sans numérotation et perspectives dans le menu.');
  if((home.match(/class="press-perspective-link"/g)||[]).length!==8)errors.push('UX 5.1 : accès aux huit perspectives absent du menu.');
 }else{
  if(conversationCount!==numberCount||conversationCount>6||conversationCount===0)errors.push('UX contemporain : numérotation des conversations incorrecte.');
  if(perspectiveCount!==8||(home.match(/class="sda-v6-perspective-top"/g)||[]).length!==8||(home.match(/data-perspective-domain="[^"]+"/g)||[]).length!==8)errors.push('UX contemporain : huit perspectives attendues.');
  if(!home.includes('grid-template-columns:repeat(2,minmax(0,1fr));gap:8px'))errors.push('UX contemporain : grille mobile absente.');
 }
 if(!home.includes('--sda-structure-weight:500'))errors.push('UX contemporain : niveaux typographiques absents.');
 for(const name of ['Tout est sous contrôle','Les comptes sont bons','Dans les clous','Sur le papier, ça marche','La solution cherche son problème','L’humain, bien entendu','On a de la marge','Tout le monde a été consulté'])if(!home.includes(name))errors.push('UX contemporain : libellé de perspective absent '+name);
 }


 // Alain Chossadouille V2.0 : création originale, concordance et taxonomie Énergie.
 {
 const slug='energie/ene-c5-e02-alain-chossadouille',href='/media/articles/'+slug+'/',html=read('media/articles/'+slug+'/index.html');
 const source=fs.readFileSync(path.resolve('../content/articles/'+slug+'.md'),'utf8');
 const front=source.match(/^---\n([\s\S]*?)\n---\n\n([\s\S]*)$/);
 const field=k=>JSON.parse(front[1].split('\n').find(l=>l.startsWith(k+': ')).slice(k.length+2));
 const decode=s=>s.replace(/&#(x[0-9a-f]+|\d+);/gi,(_,v)=>String.fromCodePoint(v[0].toLowerCase()==='x'?parseInt(v.slice(1),16):Number(v))).replace(/&apos;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 const story=html.match(/<article\b[^>]*data-article-id="energie\/ene-c5-e02-alain-chossadouille"[^>]*>([\s\S]*?)<\/article>/i)?.[1]??'';
 const rendered=[...story.matchAll(/<(p|h2)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m=>(m[1]==='h2'?'## ':m[0].includes('class="chossadouille-dialogue-line"')?'— ':'')+decode(m[2].replace(/<[^>]*>/g,'')));
 const expected=front[2].trim().split(/\n\n/);
 const full=[field('title'),field('summary'),field('signature_auteur'),'Fiction satirique · Les interrogatoires',...expected.map(x=>x.replace(/^## /,'')),field('source_notice')];
 if(JSON.stringify(rendered)!==JSON.stringify(expected)||full.length!==131||full.join('\n').length!==9915||expected.filter(x=>x.startsWith('## ')).length!==5||(story.match(/class="chossadouille-dialogue-line"/g)||[]).length!==85||expected.at(-1)!=='— Vous me faites un prix si je vous ramène mon immeuble ?')errors.push('Alain Chossadouille : texte ou structure non concordants.');
 const speakers=[...story.matchAll(/class="interview-speaker">([^<]+)<\/span>/g)].map(m=>decode(m[1]));
 if(JSON.stringify(speakers)!==JSON.stringify(["Emma Santhune","Alain Chossadouille","Emma Santhune","Alain Chossadouille","Emma Santhune","Emma Santhune","Alain Chossadouille","Emma Santhune","Alain Chossadouille","Emma Santhune","Alain Chossadouille","Emma Santhune","Alain Chossadouille","Alain Chossadouille","Emma Santhune","Alain Chossadouille","Emma Santhune","Alain Chossadouille","Emma Santhune","Alain Chossadouille","Emma Santhune","Emma Santhune","Alain Chossadouille","Alain Chossadouille","Emma Santhune","Emma Santhune","Alain Chossadouille","Emma Santhune","Alain Chossadouille","Emma Santhune","Alain Chossadouille","Emma Santhune","Alain Chossadouille","Emma Santhune","Alain Chossadouille","Emma Santhune","Alain Chossadouille","Emma Santhune","Alain Chossadouille","Emma Santhune","Emma Santhune","Alain Chossadouille","Emma Santhune","Alain Chossadouille","Emma Santhune","Emma Santhune","Alain Chossadouille","Emma Santhune","Emma Santhune","Alain Chossadouille","Emma Santhune","Alain Chossadouille","Emma Santhune","Emma Santhune","Alain Chossadouille","Emma Santhune","Alain Chossadouille","Emma Santhune","Alain Chossadouille","Emma Santhune","Alain Chossadouille","Emma Santhune","Alain Chossadouille","Emma Santhune","Alain Chossadouille","Emma Santhune","Emma Santhune","Alain Chossadouille","Emma Santhune","Emma Santhune","Alain Chossadouille","Emma Santhune","Alain Chossadouille","Emma Santhune","Alain Chossadouille","Emma Santhune","Emma Santhune","Alain Chossadouille","Emma Santhune","Alain Chossadouille","Emma Santhune","Alain Chossadouille","Emma Santhune","Alain Chossadouille","Emma Santhune"]))errors.push('Alain Chossadouille : attribution des répliques incorrecte.');
 const h1=html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]??'',lead=html.match(/<p class="lead">([\s\S]*?)<\/p>/)?.[1]??'';
 const signature=html.match(/<section\b[^>]*aria-label="Signature de l’auteur"[^>]*>([\s\S]*?)<\/section>/)?.[1]??'';
 if(decode(h1)!==field('title')||decode(lead)!==field('summary')||!decode(html).includes(field('source_notice'))||!html.includes('Fiction satirique · Interview')||!signature.includes('<h2>Emma Santhune</h2>')||!signature.includes('href="/media/auteurs/emma-santhune/"')||field('source_document_version')!=='V2.0'||field('signature_auteur')!=='Emma Santhune'||/<meta\b[^>]*name="sda-source-illustration"/.test(html))errors.push('Alain Chossadouille : métadonnées ou visuel incorrects.');
 for(const page of ['media/publications/index.html','media/cycles/energie/index.html','media/cycles/energie/conversations/C5/index.html','media/cycles/energie/contextes/C5-E/index.html','media/scenes/index.html','media/lectures/strategie-gouvernance/index.html','media/auteurs/emma-santhune/index.html'])if(!read(page).includes(href))errors.push('Alain Chossadouille : navigation incorrecte '+page);
 if(field('contexte')!=='C5-E'||field('unite_programmation')!=='ENE-C5-E'||field('angle')!=='Adaptation du modèle de rémunération'||field('autorisation_publication')!=='preproduction_uniquement'||! /name="robots"\s+content="noindex,nofollow"/.test(html))errors.push('Alain Chossadouille : classification ou indexation incorrecte.');
 }


 // Michel Geai de Cabrio V2.1 — création originale Mobilités V3.
 {
 const slug='mobilites/mob-c2-u3-str-01-michel-geai-de-cabrio',href='/media/articles/'+slug+'/',html=read('media/articles/'+slug+'/index.html');
 const source=fs.readFileSync(path.resolve('../content/articles/'+slug+'.md'),'utf8');
 const front=source.match(/^---\n([\s\S]*?)\n---\n\n([\s\S]*)$/);
 const field=k=>JSON.parse(front[1].split('\n').find(l=>l.startsWith(k+': ')).slice(k.length+2));
 const decode=s=>s.replace(/&#(x[0-9a-f]+|\d+);/gi,(_,v)=>String.fromCodePoint(v[0].toLowerCase()==='x'?parseInt(v.slice(1),16):Number(v))).replace(/&apos;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 const story=html.match(/<article\b[^>]*data-article-id="mobilites\/mob-c2-u3-str-01-michel-geai-de-cabrio"[^>]*>([\s\S]*?)<\/article>/i)?.[1]??'';
 const rendered=[...story.matchAll(/<(p|h2)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m=>(m[1]==='h2'?'## ':m[0].includes('class="cabrio-dialogue-line"')?'— ':'')+decode(m[2].replace(/<[^>]*>/g,'')));
 const expected=front[2].trim().split(/\n\n/);
 const full=[field('title'),field('summary'),'Par '+field('signature_auteur'),'Fiction satirique · Les interrogatoires',...expected.map(x=>x.replace(/^## /,'')),field('source_notice')];
 if(JSON.stringify(rendered)!==JSON.stringify(expected)||full.length!==134||full.join('\n').length!==11359||expected.filter(x=>x.startsWith('## ')).length!==5||(story.match(/class="cabrio-dialogue-line"/g)||[]).length!==93||expected.at(-1)!=='— Vous avez beaucoup de lecteurs dans le secteur ?')errors.push('Michel Geai de Cabrio : texte ou structure non concordants.');
 const speakers=[...story.matchAll(/class="interview-speaker">([^<]+)<\/span>/g)].map(m=>decode(m[1]));
 if(JSON.stringify(speakers)!==JSON.stringify(["Michel Geai de Cabrio","Emma Santhune","Michel Geai de Cabrio","Emma Santhune","Michel Geai de Cabrio","Emma Santhune","Michel Geai de Cabrio","Emma Santhune","Emma Santhune","Michel Geai de Cabrio","Emma Santhune","Michel Geai de Cabrio","Emma Santhune","Michel Geai de Cabrio","Emma Santhune","Michel Geai de Cabrio","Sylvie Captetout","Emma Santhune","Sylvie Captetout","Emma Santhune","Sylvie Captetout","Emma Santhune","Sylvie Captetout","Emma Santhune","Emma Santhune","Sylvie Captetout","Emma Santhune","Sylvie Captetout","Emma Santhune","Emma Santhune","Sylvie Captetout","Emma Santhune","Sylvie Captetout","Emma Santhune","Michel Geai de Cabrio","Emma Santhune","Emma Santhune","Sylvie Captetout","Emma Santhune","Sylvie Captetout","Emma Santhune","Michel Geai de Cabrio","Emma Santhune","Michel Geai de Cabrio","Emma Santhune","Michel Geai de Cabrio","Emma Santhune","Michel Geai de Cabrio","Emma Santhune","Michel Geai de Cabrio","Emma Santhune","Michel Geai de Cabrio","Emma Santhune","Michel Geai de Cabrio","Emma Santhune","Emma Santhune","Michel Geai de Cabrio","Emma Santhune","Michel Geai de Cabrio","Emma Santhune","Michel Geai de Cabrio","Emma Santhune","Michel Geai de Cabrio","Emma Santhune","Emma Santhune","Michel Geai de Cabrio","Emma Santhune","Emma Santhune","Michel Geai de Cabrio","Emma Santhune","Michel Geai de Cabrio","Emma Santhune","Michel Geai de Cabrio","Emma Santhune","Michel Geai de Cabrio","Emma Santhune","Michel Geai de Cabrio","Emma Santhune","Michel Geai de Cabrio","Emma Santhune","Sylvie Captetout","Emma Santhune","Michel Geai de Cabrio","Emma Santhune","Michel Geai de Cabrio","Emma Santhune","Michel Geai de Cabrio","Emma Santhune","Emma Santhune","Michel Geai de Cabrio","Michel Geai de Cabrio","Emma Santhune","Michel Geai de Cabrio"]))errors.push('Michel Geai de Cabrio : attribution des répliques incorrecte.');
 const h1=html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]??'',lead=html.match(/<p class="lead">([\s\S]*?)<\/p>/)?.[1]??'';
 const signature=html.match(/<section\b[^>]*aria-label="Signature de l’auteur"[^>]*>([\s\S]*?)<\/section>/)?.[1]??'';
 if(decode(h1)!==field('title')||decode(lead)!==field('summary')||!decode(html).includes(field('source_notice'))||!html.includes('Fiction satirique · Interview')||!signature.includes('<h2>Emma Santhune</h2>')||!signature.includes('href="/media/auteurs/emma-santhune/"')||field('source_document_version')!=='V2.1'||field('signature_auteur')!=='Emma Santhune'||/<meta\b[^>]*name="sda-source-illustration"/.test(html))errors.push('Michel Geai de Cabrio : métadonnées ou visuel incorrects.');
 for(const page of ['media/publications/index.html','media/cycles/mobilites/index.html','media/cycles/mobilites/conversations/C2/index.html','media/cycles/mobilites/contextes/C2-U3/index.html','media/scenes/index.html','media/lectures/strategie-gouvernance/index.html','media/auteurs/emma-santhune/index.html'])if(!read(page).includes(href))errors.push('Michel Geai de Cabrio : navigation incorrecte '+page);
 if(field('contexte')!=='C2-U3'||field('unite_programmation')!=='MOB-C2-U3'||field('angle')!=="Maintenir des lignes fixes ou basculer vers un transport à la demande dans les zones à faible densité"||field('autorisation_publication')!=='preproduction_uniquement'||! /name="robots"\s+content="noindex,nofollow"/.test(html))errors.push('Michel Geai de Cabrio : classification ou indexation incorrecte.');
 }


 // Étienne Poindebase V2.1 — remplacement à route historique constante.
 {
 const slug='banque-financement/ban-c2-u1-fin-01-etienne-valbrun',href='/media/articles/'+slug+'/',html=read('media/articles/'+slug+'/index.html');
 const source=fs.readFileSync(path.resolve('../content/articles/'+slug+'.md'),'utf8');
 const front=source.match(/^---\n([\s\S]*?)\n---\n\n([\s\S]*)$/);
 const field=k=>JSON.parse(front[1].split('\n').find(l=>l.startsWith(k+': ')).slice(k.length+2));
 const decode=s=>s.replace(/&#(x[0-9a-f]+|\d+);/gi,(_,v)=>String.fromCodePoint(v[0].toLowerCase()==='x'?parseInt(v.slice(1),16):Number(v))).replace(/&apos;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 const story=html.match(/<article\b[^>]*data-article-id="banque-financement\/ban-c2-u1-fin-01-etienne-valbrun"[^>]*>([\s\S]*?)<\/article>/i)?.[1]??'';
 const rendered=[...story.matchAll(/<(p|h2)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m=>(m[1]==='h2'?'## ':m[0].includes('class="poindebase-dialogue-line"')?'— ':'')+decode(m[2].replace(/<[^>]*>/g,'')));
 const expected=front[2].trim().split(/\n\n/);
 const full=[field('title'),field('summary'),'Par '+field('signature_auteur'),'Fiction satirique · Les interrogatoires',...expected.map(x=>x.replace(/^## /,'')),field('source_notice')];
 if(JSON.stringify(rendered)!==JSON.stringify(expected)||full.length!==110||full.join('\n').length!==9071||expected.filter(x=>x.startsWith('## ')).length!==5||(story.match(/class="poindebase-dialogue-line"/g)||[]).length!==85||expected.at(-1)!=='— Nous recrutons, si vous voulez approfondir.')errors.push('Étienne Poindebase : texte ou structure non concordants.');
 const speakers=[...story.matchAll(/class="interview-speaker">([^<]+)<\/span>/g)].map(m=>decode(m[1]));
 if(JSON.stringify(speakers)!==JSON.stringify(["Jean Toksik","Étienne Poindebase","Jean Toksik","Étienne Poindebase","Jean Toksik","Jean Toksik","Étienne Poindebase","Jean Toksik","Étienne Poindebase","Jean Toksik","Étienne Poindebase","Jean Toksik","Étienne Poindebase","Jean Toksik","Étienne Poindebase","Jean Toksik","Jean Toksik","Étienne Poindebase","Jean Toksik","Jean Toksik","Étienne Poindebase","Jean Toksik","Jean Toksik","Étienne Poindebase","Jean Toksik","Étienne Poindebase","Jean Toksik","Étienne Poindebase","Jean Toksik","Étienne Poindebase","Jean Toksik","Étienne Poindebase","Jean Toksik","Étienne Poindebase","Jean Toksik","Jean Toksik","Étienne Poindebase","Jean Toksik","Étienne Poindebase","Jean Toksik","Étienne Poindebase","Jean Toksik","Étienne Poindebase","Jean Toksik","Étienne Poindebase","Jean Toksik","Étienne Poindebase","Jean Toksik","Étienne Poindebase","Jean Toksik","Étienne Poindebase","Jean Toksik","Étienne Poindebase","Jean Toksik","Étienne Poindebase","Jean Toksik","Jean Toksik","Étienne Poindebase","Jean Toksik","Étienne Poindebase","Jean Toksik","Étienne Poindebase","Jean Toksik","Étienne Poindebase","Jean Toksik","Étienne Poindebase","Jean Toksik","Étienne Poindebase","Jean Toksik","Jean Toksik","Étienne Poindebase","Jean Toksik","Étienne Poindebase","Jean Toksik","Étienne Poindebase","Jean Toksik","Étienne Poindebase","Jean Toksik","Étienne Poindebase","Jean Toksik","Étienne Poindebase","Jean Toksik","Étienne Poindebase","Jean Toksik","Étienne Poindebase"]))errors.push('Étienne Poindebase : attribution des répliques incorrecte.');
 const h1=html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]??'',lead=html.match(/<p class="lead">([\s\S]*?)<\/p>/)?.[1]??'';
 const signature=html.match(/<section\b[^>]*aria-label="Signature de l’auteur"[^>]*>([\s\S]*?)<\/section>/)?.[1]??'';
 if(decode(h1)!==field('title')||decode(lead)!==field('summary')||!decode(html).includes(field('source_notice'))||!html.includes('Fiction satirique · Interview')||!signature.includes('<h2>Jean Toksik</h2>')||!signature.includes('href="/media/auteurs/jean-toksik/"')||field('source_document_version')!=='V2.1'||field('signature_auteur')!=='Jean Toksik'||/<meta\b[^>]*name="sda-source-illustration"/.test(html)||decode(story).includes('Étienne Valbrun'))errors.push('Étienne Poindebase : métadonnées ou visuel incorrects.');
 for(const page of ['media/publications/index.html','media/cycles/banque-financement/index.html','media/cycles/banque-financement/conversations/C2/index.html','media/cycles/banque-financement/contextes/C2-U1/index.html','media/scenes/index.html','media/lectures/finance-investissement/index.html','media/auteurs/jean-toksik/index.html'])if(!read(page).includes(href))errors.push('Étienne Poindebase : navigation incorrecte '+page);
 if(field('contexte')!=='C2-U1'||field('unite_programmation')!=='BAN-C2-U1'||field('angle')!=="Allonger l'échéance ou demander des garanties supplémentaires"||field('publication_date')!=='2026-11-09T15:00:00+01:00'||field('autorisation_publication')!=='preproduction_uniquement'||! /name="robots"\s+content="noindex,nofollow"/.test(html))errors.push('Étienne Poindebase : classification ou indexation incorrecte.');
 }


 // Gérard Dembauche V2.2 — remplacement à route historique constante ; attribution explicite.
 {
 const slug='emploi-travail/cmd-naf-13',href='/media/articles/'+slug+'/',html=read('media/articles/'+slug+'/index.html');
 const source=fs.readFileSync(path.resolve('../content/articles/'+slug+'.md'),'utf8');
 const front=source.match(/^---\n([\s\S]*?)\n---\n\n([\s\S]*)$/);
 const field=k=>JSON.parse(front[1].split('\n').find(l=>l.startsWith(k+': ')).slice(k.length+2));
 const decode=s=>s.replace(/&#(x[0-9a-f]+|\d+);/gi,(_,v)=>String.fromCodePoint(v[0].toLowerCase()==='x'?parseInt(v.slice(1),16):Number(v))).replace(/&apos;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 const story=html.match(/<article\b[^>]*data-article-id="emploi-travail\/cmd-naf-13"[^>]*>([\s\S]*?)<\/article>/i)?.[1]??'';
 const rendered=[...story.matchAll(/<(p|h2)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m=>(m[1]==='h2'?'## ':m[0].includes('class="dembauche-dialogue-line"')?'— ':'')+decode(m[2].replace(/<[^>]*>/g,'')));
 const expected=front[2].trim().split(/\n\n/);
 const full=[field('title'),field('summary'),'Par '+field('signature_auteur'),'Fiction satirique · Les interrogatoires',...expected.map(x=>x.replace(/^## /,'')),field('source_notice')];
 if(JSON.stringify(rendered)!==JSON.stringify(expected)||full.length!==137||full.join('\n').length!==10364||expected.filter(x=>x.startsWith('## ')).length!==5||(story.match(/class="dembauche-dialogue-line"/g)||[]).length!==113||expected.at(-1)!=="— Non. Il paraît que les cabinets de conseil sont déjà très bien accompagnés.")errors.push('Gérard Dembauche : texte ou structure non concordants.');
 const speakers=[...story.matchAll(/class="interview-speaker">([^<]+)<\/span>/g)].map(m=>decode(m[1]));
 if(JSON.stringify(speakers)!==JSON.stringify(["Jean Toksik","Gérard Dembauche","Gérard Dembauche","Jean Toksik","Gérard Dembauche","Jean Toksik","Gérard Dembauche","Jean Toksik","Jean Toksik","Gérard Dembauche","Jean Toksik","Gérard Dembauche","Jean Toksik","Gérard Dembauche","Gérard Dembauche","Jean Toksik","Gérard Dembauche","Jean Toksik","Gérard Dembauche","Jean Toksik","Gérard Dembauche","Jean Toksik","Gérard Dembauche","Jean Toksik","Gérard Dembauche","Jean Toksik","Gérard Dembauche","Jean Toksik","Gérard Dembauche","Jean Toksik","Gérard Dembauche","Jean Toksik","Gérard Dembauche","Jean Toksik","Gérard Dembauche","Jean Toksik","Gérard Dembauche","Jean Toksik","Gérard Dembauche","Jean Toksik","Gérard Dembauche","Jean Toksik","Gérard Dembauche","Jean Toksik","Gérard Dembauche","Jean Toksik","Gérard Dembauche","Jean Toksik","Gérard Dembauche","Jean Toksik","Gérard Dembauche","Jean Toksik","Gérard Dembauche","Jean Toksik","Gérard Dembauche","Alain Coutet","Jean Toksik","Alain Coutet","Jean Toksik","Alain Coutet","Jean Toksik","Alain Coutet","Jean Toksik","Alain Coutet","Jean Toksik","Gérard Dembauche","Jean Toksik","Gérard Dembauche","Jean Toksik","Gérard Dembauche","Jean Toksik","Alain Coutet","Jean Toksik","Alain Coutet","Alain Coutet","Jean Toksik","Alain Coutet","Jean Toksik","Alain Coutet","Jean Toksik","Gérard Dembauche","Jean Toksik","Gérard Dembauche","Jean Toksik","Gérard Dembauche","Jean Toksik","Gérard Dembauche","Jean Toksik","Jean Toksik","L’encadrant technique","Jean Toksik","L’encadrant technique","Jean Toksik","L’encadrant technique","L’encadrant technique","Jean Toksik","Gérard Dembauche","Jean Toksik","Gérard Dembauche","Jean Toksik","Gérard Dembauche","Jean Toksik","Gérard Dembauche","Jean Toksik","Gérard Dembauche","Jean Toksik","Gérard Dembauche","Jean Toksik","Gérard Dembauche","Jean Toksik","Gérard Dembauche","Jean Toksik","Gérard Dembauche"]))errors.push('Gérard Dembauche : attribution des répliques incorrecte.');
 const h1=html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]??'',lead=html.match(/<p class="lead">([\s\S]*?)<\/p>/)?.[1]??'';
 const signature=html.match(/<section\b[^>]*aria-label="Signature de l’auteur"[^>]*>([\s\S]*?)<\/section>/)?.[1]??'';
 const hero=html.match(/<meta\b[^>]*name="sda-source-illustration"[^>]*>/)?.[0]??'';
 if(decode(h1)!==field('title')||decode(lead)!==field('summary')||!decode(html).includes(field('source_notice'))||!html.includes('Fiction satirique · Interview')||!signature.includes('<h2>Jean Toksik</h2>')||!signature.includes('href="/media/auteurs/jean-toksik/"')||field('source_document_version')!=='V2.2'||field('signature_auteur')!=='Jean Toksik'||!hero.includes('content="'+field('hero_image')+'"')||!decode(hero).includes('data-image-alt="'+field('image_alt')+'"')||decode(story).includes('Gérard Pichon'))errors.push('Gérard Dembauche : métadonnées ou visuel incorrects.');
 for(const page of ['media/publications/index.html','media/cycles/emploi-travail/index.html','media/cycles/emploi-travail/conversations/C4/index.html','media/cycles/emploi-travail/contextes/C4-U1/index.html','media/scenes/index.html','media/lectures/finance-investissement/index.html','media/auteurs/jean-toksik/index.html'])if(!read(page).includes(href))errors.push('Gérard Dembauche : navigation incorrecte '+page);
 if(field('contexte')!=='C4-U1'||field('unite_programmation')!=='EMP-C4-U1'||field('angle')!=="Financer un accompagnement intensif malgré des sorties différées"||field('publication_date')!=='2026-11-10T01:00:00+01:00'||field('autorisation_publication')!=='preproduction_uniquement'||! /name="robots"\s+content="noindex,nofollow"/.test(html))errors.push('Gérard Dembauche : classification ou indexation incorrecte.');
 
 if(field('source_document_url')!=="https://docs.google.com/document/d/1NPEWTsFFQYcz9YpW4hkoRmgoijNcPh0qwYKB2M_VqXo/edit"||field('validation_document_url')!=="https://docs.google.com/document/d/1lCPFjBAE_dUyXSv3U7Ps2U8nnufvMJPo2ABX-bBlQrg/edit"||field('autorisation_publication')!=='preproduction_uniquement'||field('statut_editorial')!=='prepublication'||!["— Ah non. Ça n'a rien à voir.","— Ben alors, il est où, le problème ?"].every(p=>expected.includes(p)))errors.push('Harmonisation dembauche-jean-v22 : microchangements ou références non conformes.');
}


 // Arnaud Lambissieux V2.0 — création originale Services aux entreprises.
 {
 const slug='services-entreprises/b2b-c1-u2-str-01-arnaud-lambissieux',href='/media/articles/'+slug+'/',html=read('media/articles/'+slug+'/index.html');
 const source=fs.readFileSync(path.resolve('../content/articles/'+slug+'.md'),'utf8');
 const front=source.match(/^---\n([\s\S]*?)\n---\n\n([\s\S]*)$/);
 const field=k=>JSON.parse(front[1].split('\n').find(l=>l.startsWith(k+': ')).slice(k.length+2));
 const decode=s=>s.replace(/&#(x[0-9a-f]+|\d+);/gi,(_,v)=>String.fromCodePoint(v[0].toLowerCase()==='x'?parseInt(v.slice(1),16):Number(v))).replace(/&apos;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 const story=html.match(/<article\b[^>]*data-article-id="services-entreprises\/b2b-c1-u2-str-01-arnaud-lambissieux"[^>]*>([\s\S]*?)<\/article>/i)?.[1]??'';
 const rendered=[...story.matchAll(/<(p|h2)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m=>(m[1]==='h2'?'## ':m[0].includes('class="lambissieux-dialogue-line"')?'— ':'')+decode(m[2].replace(/<[^>]*>/g,'')));
 const expected=front[2].trim().split(/\n\n/);
 const full=[field('title'),field('summary'),field('signature_auteur'),'Fiction satirique · Les interrogatoires',...expected.map(x=>x.replace(/^## /,'')),field('source_notice')];
 if(JSON.stringify(rendered)!==JSON.stringify(expected)||full.length!==121||full.join('\n').length!==11274||expected.filter(x=>x.startsWith('## ')).length!==5||(story.match(/class="lambissieux-dialogue-line"/g)||[]).length!==71||expected.at(-1)!=="— Douze mille euros l'astérisque. Vous avez intérêt à le mettre en gros.")errors.push('Arnaud Lambissieux : texte ou structure non concordants.');
 const speakers=[...story.matchAll(/class="interview-speaker">([^<]+)<\/span>/g)].map(m=>decode(m[1]));
 if(JSON.stringify(speakers)!==JSON.stringify(["Jean Toksik","Arnaud Lambissieux","Jean Toksik","Jean Toksik","Arnaud Lambissieux","Jean Toksik","Arnaud Lambissieux","Jean Toksik","Arnaud Lambissieux","Jean Toksik","Jean Toksik","Julien Campagnol","Jean Toksik","Julien Campagnol","Jean Toksik","Julien Campagnol","Julien Campagnol","Jean Toksik","Julien Campagnol","Jean Toksik","Julien Campagnol","Matthieu Chouyastress","Jean Toksik","Matthieu Chouyastress","Jean Toksik","Claire Chaudevant","Jean Toksik","Claire Chaudevant","Lin Xiaoyu","Claire Chaudevant","Lin Xiaoyu","Jean Toksik","Claire Chaudevant","Lin Xiaoyu","Lin Xiaoyu","Jean Toksik","Jean Toksik","Matthieu Chouyastress","Jean Toksik","Matthieu Chouyastress","Jean Toksik","Matthieu Chouyastress","Jean Toksik","Matthieu Chouyastress","Jean Toksik","Matthieu Chouyastress","Jean Toksik","Arnaud Lambissieux","Jean Toksik","Jean Toksik","Arnaud Lambissieux","Jean Toksik","Arnaud Lambissieux","Jean Toksik","Arnaud Lambissieux","Jean Toksik","Arnaud Lambissieux","Jean Toksik","Arnaud Lambissieux","Jean Toksik","Arnaud Lambissieux","Jean Toksik","Arnaud Lambissieux","Lin Xiaoyu","Jean Toksik","Matthieu Chouyastress","Jean Toksik","Arnaud Lambissieux","Jean Toksik","Arnaud Lambissieux","Jean Toksik"]))errors.push('Arnaud Lambissieux : attribution des répliques incorrecte.');
 const h1=html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]??'',lead=html.match(/<p class="lead">([\s\S]*?)<\/p>/)?.[1]??'';
 const signature=html.match(/<section\b[^>]*aria-label="Signature de l’auteur"[^>]*>([\s\S]*?)<\/section>/)?.[1]??'';
 if(decode(h1)!==field('title')||decode(lead)!==field('summary')||!decode(html).includes(field('source_notice'))||!html.includes('Fiction satirique · Interview')||!signature.includes('<h2>Jean Toksik</h2>')||!signature.includes('href="/media/auteurs/jean-toksik/"')||field('source_document_version')!=='V2.0'||field('signature_auteur')!=='Jean Toksik'||/<meta\b[^>]*name="sda-source-illustration"/.test(html))errors.push('Arnaud Lambissieux : métadonnées ou visuel incorrects.');
 for(const page of ['media/publications/index.html','media/cycles/services-entreprises/index.html','media/cycles/services-entreprises/conversations/C1/index.html','media/cycles/services-entreprises/contextes/C1-U2/index.html','media/scenes/index.html','media/lectures/strategie-gouvernance/index.html','media/auteurs/jean-toksik/index.html'])if(!read(page).includes(href))errors.push('Arnaud Lambissieux : navigation incorrecte '+page);
 if(field('contexte')!=='C1-U2'||field('unite_programmation')!=='B2B-C1-U2'||field('angle')!=="Accepter pour apprendre ou refuser pour protéger la réputation"||field('autorisation_publication')!=='preproduction_uniquement'||! /name="robots"\s+content="noindex,nofollow"/.test(html))errors.push('Arnaud Lambissieux : classification ou indexation incorrecte.');
 }


 // Blanchisserie Oscar V2.0 — remplacement à route historique constante.
 {
 const slug='ess/cmd-naf-08-ess-c2-u1-blanchisserie',href='/media/articles/'+slug+'/',html=read('media/articles/'+slug+'/index.html');
 const source=fs.readFileSync(path.resolve('../content/articles/'+slug+'.md'),'utf8');
 const front=source.match(/^---\n([\s\S]*?)\n---\n\n([\s\S]*)$/);
 const field=k=>JSON.parse(front[1].split('\n').find(l=>l.startsWith(k+': ')).slice(k.length+2));
 const decode=s=>s.replace(/&#(x[0-9a-f]+|\d+);/gi,(_,v)=>String.fromCodePoint(v[0].toLowerCase()==='x'?parseInt(v.slice(1),16):Number(v))).replace(/&apos;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 const story=html.match(/<article\b[^>]*data-article-id="ess\/cmd-naf-08-ess-c2-u1-blanchisserie"[^>]*>([\s\S]*?)<\/article>/i)?.[1]??'';
 const rendered=[...story.matchAll(/<(p|h2)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m=>(m[1]==='h2'?'## ':'')+decode(m[2].replace(/<[^>]*>/g,'')));
 const expected=front[2].trim().split(/\n\n/);
 const full=[field('title'),field('summary'),'Par '+field('signature_auteur'),'Fiction satirique · Raisons et déraisons',...expected.map(x=>x.replace(/^## /,'')),field('source_notice')];
 if(JSON.stringify(rendered)!==JSON.stringify(expected)||full.length!==94||full.join('\n').length!==8873||expected.filter(x=>x.startsWith('## ')).length!==5||expected.filter(x=>x.startsWith('— ')).length!==20||(story.match(/class="fiction-dialogue-turn"/g)||[]).length!==20||expected.at(-1)!=="On lui a répondu que cette ambition était intéressante, mais difficile à faire entrer dans un graphique.")errors.push('Blanchisserie V2.0 : texte ou structure non concordants.');
 const speakers=[...story.matchAll(/class="fiction-dialogue-speaker">([^<]+)<\/span>/g)].map(m=>decode(m[1]));
 if(JSON.stringify(speakers)!==JSON.stringify(["Myriam Rattrape","Cédric Plidrap","Oscar Sansfroid","Oscar Sansfroid","Élodie Ventile","Oscar Sansfroid","Pascal Coupecourt","Le responsable de la recyclerie","Le responsable du conditionnement","Sylvie Tientbon","Pascal Coupecourt","Sylvie Tientbon","Cédric Plidrap","Sylvie Tientbon","Élodie Ventile","Oscar Sansfroid","Élodie Ventile","Sylvie Tientbon","Oscar Sansfroid","Sylvie Tientbon"]))errors.push('Blanchisserie V2.0 : attribution des répliques incorrecte.');
 const h1=html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]??'',lead=html.match(/<p class="lead">([\s\S]*?)<\/p>/)?.[1]??'';
 const signature=html.match(/<section\b[^>]*aria-label="Signature de l’auteur"[^>]*>([\s\S]*?)<\/section>/)?.[1]??'';
 if(decode(h1)!==field('title')||decode(lead)!==field('summary')||!decode(html).includes(field('source_notice'))||!html.includes('Fiction satirique · Reportage')||!signature.includes('<h2>Oscar Sansfroid</h2>')||!signature.includes('href="/media/auteurs/oscar-sansfroid/"')||field('source_document_version')!=='V2.0'||field('signature_auteur')!=='Oscar Sansfroid'||/<meta\b[^>]*name="sda-source-illustration"/.test(html))errors.push('Blanchisserie V2.0 : métadonnées ou visuel incorrects.');
 for(const page of ['media/publications/index.html','media/cycles/ess/index.html','media/cycles/ess/conversations/C2/index.html','media/cycles/ess/contextes/C2-U1/index.html','media/scenes/index.html','media/lectures/strategie-gouvernance/index.html','media/auteurs/oscar-sansfroid/index.html'])if(!read(page).includes(href))errors.push('Blanchisserie V2.0 : navigation incorrecte '+page);
 if(field('contexte')!=='C2-U1'||field('unite_programmation')!=='ESS-C2-U1'||field('angle')!=="Maintenir le service ou recentrer l'organisation"||field('publication_date')!=='2026-11-09T16:30:00+01:00'||field('autorisation_publication')!=='preproduction_uniquement'||! /name="robots"\s+content="noindex,nofollow"/.test(html))errors.push('Blanchisserie V2.0 : classification ou indexation incorrecte.');
 }


 // Sortie Plus Oscar V2.0 — guillemets et tirets conservés, illustration historique.
 {
 const slug='sante/cmd-naf-10',href='/media/articles/'+slug+'/',html=read('media/articles/'+slug+'/index.html');
 const source=fs.readFileSync(path.resolve('../content/articles/'+slug+'.md'),'utf8');
 const front=source.match(/^---\n([\s\S]*?)\n---\n\n([\s\S]*)$/);
 const field=k=>JSON.parse(front[1].split('\n').find(l=>l.startsWith(k+': ')).slice(k.length+2));
 const decode=s=>s.replace(/&#(x[0-9a-f]+|\d+);/gi,(_,v)=>String.fromCodePoint(v[0].toLowerCase()==='x'?parseInt(v.slice(1),16):Number(v))).replace(/&apos;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 const story=html.match(/<article\b[^>]*data-article-id="sante\/cmd-naf-10"[^>]*>([\s\S]*?)<\/article>/i)?.[1]??'';
 const rendered=[...story.matchAll(/<(p|h2)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m=>(m[1]==='h2'?'## ':'')+decode(m[2].replace(/<[^>]*>/g,'')));
 const expected=front[2].trim().split(/\n\n/);
 const full=[field('title'),field('summary'),'Par '+field('signature_auteur'),'Fiction satirique · Raisons et déraisons',...expected.map(x=>x.replace(/^## /,'')),field('source_notice')];
 if(JSON.stringify(rendered)!==JSON.stringify(expected)||full.length!==118||full.join('\n').length!==8695||expected.filter(x=>x.startsWith('## ')).length!==5||expected.filter(x=>x.startsWith('— ')).length!==11||(story.match(/class="fiction-dialogue-turn"/g)||[]).length!==32||expected.at(-1)!=="Mathieu a noté que la mobilisation des équipes restait perfectible.")errors.push('Sortie Plus V2.0 : texte ou structure non concordants.');
 const speakers=[...story.matchAll(/class="fiction-dialogue-speaker">([^<]+)<\/span>/g)].map(m=>decode(m[1]));
 if(JSON.stringify(speakers)!==JSON.stringify(["Mathieu Losteau","Mathieu Losteau","Mathieu Losteau","Mathieu Losteau","Mathieu Losteau","Oscar Sansfroid","Bernard","Bernard","Bernard","Mathieu Losteau","Bernard","Mathieu Losteau","Bernard","Nadia Ralbol","Nadia Ralbol","Nadia Ralbol","Mathieu Losteau","Nadia Ralbol","Mathieu Losteau","Nadia Ralbol","Mathieu Losteau","Nadia Ralbol","Nadia Ralbol","Mathieu Losteau","Bernard","Bernard","Nadia Ralbol","Mathieu Losteau","Nadia Ralbol","Mathieu Losteau","Mathieu Losteau","Nadia Ralbol"]))errors.push('Sortie Plus V2.0 : attribution des répliques incorrecte.');
 const h1=html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]??'',lead=html.match(/<p class="lead">([\s\S]*?)<\/p>/)?.[1]??'';
 const signature=html.match(/<section\b[^>]*aria-label="Signature de l’auteur"[^>]*>([\s\S]*?)<\/section>/)?.[1]??'';
 const hero=html.match(/<meta\b[^>]*name="sda-source-illustration"[^>]*>/)?.[0]??'';
 if(decode(h1)!==field('title')||decode(lead)!==field('summary')||!decode(html).includes(field('source_notice'))||!html.includes('Fiction satirique · Reportage')||!signature.includes('<h2>Oscar Sansfroid</h2>')||!signature.includes('href="/media/auteurs/oscar-sansfroid/"')||field('source_document_version')!=='V2.0'||field('signature_auteur')!=='Oscar Sansfroid'||!hero.includes('content="'+field('hero_image')+'"')||!decode(hero).includes('data-image-alt="'+field('image_alt')+'"')||decode(story).includes('Philippe Delorme'))errors.push('Sortie Plus V2.0 : métadonnées ou visuel incorrects.');
 for(const page of ['media/publications/index.html','media/cycles/sante/index.html','media/cycles/sante/conversations/C5/index.html','media/cycles/sante/contextes/C5-U1/index.html','media/scenes/index.html','media/lectures/operations-organisation/index.html','media/auteurs/oscar-sansfroid/index.html'])if(!read(page).includes(href))errors.push('Sortie Plus V2.0 : navigation incorrecte '+page);
 if(field('contexte')!=='C5-U1'||field('unite_programmation')!=='SAN-C5-U1'||field('publication_date')!=='2026-11-09T22:00:00+01:00'||field('autorisation_publication')!=='preproduction_uniquement'||! /name="robots"\s+content="noindex,nofollow"/.test(html))errors.push('Sortie Plus V2.0 : classification ou indexation incorrecte.');
 }


 // E02 / E04.4 — concordance Drive, Markdown et HTML des Regards croisés figés.
 {
 const expected=[{"slug":"industrie/ind-c1-cst-regard-croise-01-brouillon","version":"V4.1","pv":"1Tj8JXyiyxWNWw8fXBmkAmqoRaJGrg2TT9v2ioY5vntc","title":"Une usine peut prendre cinq bonnes décisions et faire un mauvais choix.","summary":"Lorsque les commandes augmentent plus vite que les moyens de les exécuter, chaque direction peut défendre une décision parfaitement rationnelle. Reste à savoir si l'entreprise peut les mettre en œuvre ensemble, qui devra attendre et qui supportera le coût de cette croissance.","bodyCount":93,"chars":32223,"refCount":31,"plainHash":"2d172402","linkHash":"42aba3f8","linkCount":61,"sourceHash":"858cb879","hero":null},{"slug":"immobilier/imm-c1-rc-regard-01","version":"V2.5","pv":"1Wkko7-YA5Q-8ZO561_nMXygeiqncTU-lYJndw-FMtSs","title":"Le site avait encore un avenir. Le projet, beaucoup moins.","summary":"À travers Volx, Grasse, Fives Cail et Vierzon, une analyse des reconversions immobilières et des arbitrages économiques, techniques, juridiques et territoriaux qui conditionnent leur poursuite.","bodyCount":122,"chars":19128,"refCount":15,"plainHash":"6cb55a41","linkHash":"6e380bec","linkCount":30,"sourceHash":"6b39cfa9","hero":"/images/articles/scenes_darbitrage_article_batiment_pouvait_encore_etre_sauve_mais_a_quel_prix.webp"}];
 const fingerprint=s=>{let h=2166136261>>>0;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return h.toString(16).padStart(8,'0')};
 const decode=s=>s.replace(/&#(x[0-9a-f]+|\d+);/gi,(_,v)=>String.fromCodePoint(v[0].toLowerCase()==='x'?parseInt(v.slice(1),16):Number(v))).replace(/&apos;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 const visible=s=>decode(s.replace(/<[^>]*>/g,'')).trim();
 for(const e of expected){
  const href='/media/articles/'+e.slug+'/',html=read('media/articles/'+e.slug+'/index.html');
  const source=fs.readFileSync(path.resolve('../content/articles/'+e.slug+'.md'),'utf8');
  const front=source.match(/^---\n([\s\S]*?)\n---\n\n([\s\S]*)$/);
  const field=k=>{const line=front?.[1].split('\n').find(l=>l.startsWith(k+': '));return line?JSON.parse(line.slice(k.length+2)):undefined};
  const story=html.match(/<article\b[^>]*data-article-id="[^"]+"[^>]*>([\s\S]*?)<\/article>/i)?.[1]??'';
  const paragraphs=[...story.matchAll(/<(p|h2|h3)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m=>[m[1],visible(m[2])]);
  const links=[...story.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map(m=>[visible(m[2]),decode(m[1])]);
  const biblio=paragraphs.findIndex(p=>p[0]==='h2'&&p[1]==='Sources et références');
   // Astro/remark-smartypants transforme uniquement les apostrophes de ces deux textes.
  // L'empreinte Markdown reste exacte ; les URL ne sont jamais normalisées.
  const apostrophe=s=>s.replace(/’/g,"'");
  const normalizedParagraphs=paragraphs.map(([tag,value])=>[tag,apostrophe(value)]),normalizedLinks=links.map(([label,url])=>[apostrophe(label),url]);
  const sourceHash=fingerprint(front?.[2].trim()??''),plainHash=fingerprint(JSON.stringify(normalizedParagraphs)),linkHash=fingerprint(JSON.stringify(normalizedLinks)),chars=paragraphs.slice(0,biblio).map(p=>p[1]).join('\n').length;
  if(sourceHash!==e.sourceHash||plainHash!==e.plainHash||linkHash!==e.linkHash||links.length!==e.linkCount||biblio!==e.bodyCount||paragraphs.length-biblio-1!==e.refCount||chars!==e.chars){
   errors.push('Regard croisé '+e.version+' : texte, intertitres ou liens non concordants. '+JSON.stringify({sourceHash,plainHash,linkHash,chars,links:links.length,biblio,refs:paragraphs.length-biblio-1,first:paragraphs[0],firstLink:links[0]}));
   const mdPlain=s=>s.replace(/\[([^\]]+)\]\(<([^>]+)>\)/g,'$1').replace(/\\([\\[\]*_`<>])/g,'$1');
   const fromSource=(front?.[2].trim()??'').split('\n\n').map(p=>[p.startsWith('### ')?'h3':p.startsWith('## ')?'h2':'p',mdPlain(p.replace(/^#{2,3} /,''))]);
   for(let i=0;i<Math.max(fromSource.length,paragraphs.length);i++)if(JSON.stringify(fromSource[i])!==JSON.stringify(normalizedParagraphs[i])){errors.push('Premier écart de paragraphe '+i+' : '+JSON.stringify({markdown:fromSource[i],html:paragraphs[i]}).slice(0,1600));break;}
  }
  if(visible(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]??'')!==e.title||visible(html.match(/<p class="lead">([\s\S]*?)<\/p>/)?.[1]??'')!==e.summary||!decode(html).includes('Analyse journalistique · Le fond du problème')||story.includes('FIN DU TEXTE PUBLIC')||story.includes('Analyse journalistique · Le fond du problème')||/<section\b[^>]*aria-label="Signature de l’auteur"/.test(html))errors.push('Regard croisé '+e.version+' : signalétique ou titre incorrect.');
  if(e.version==='V4.1'){
   const signal=visible(html.match(/<p\b[^>]*data-rc-source-signal[^>]*>([\s\S]*?)<\/p>/)?.[1]??'');
   const publicText=[e.title,e.summary,signal,...paragraphs.slice(0,biblio).map(p=>p[1])].join('\n');
   if(signal!=="Regard croisé · Industrie · Croissance sous tension"||publicText.length!==32624||fingerprint(apostrophe(publicText))!=="0ade5699")errors.push('Regard croisé V4.1 : signalétique ou empreinte publique rendue divergente');
  }
  if(field('source_document_version')!==e.version||!field('validation_document_url')?.includes('/d/'+e.pv+'/')||field('validation_narrative')!=='figeage_definitif_sous_reserves'||field('validation_documentaire')!=='d1_d2_favorable_sous_reserves_fabrication'||field('autorisation_publication')!=='preproduction_uniquement'||field('statut_editorial')!=='prepublication'||! /name="robots"\s+content="noindex,nofollow"/.test(html))errors.push('Regard croisé '+e.version+' : statut ou non-indexation incorrect.');
  const hero=html.match(/<meta\b[^>]*name="sda-source-illustration"[^>]*>/)?.[0];
  if(e.hero?(!hero||!hero.includes('content="'+e.hero+'"')||! /data-image-alt="[^"]+"/.test(hero)):!!hero)errors.push('Regard croisé '+e.version+' : visuel incorrect.');
  for(const page of ['media/index.html','media/publications/index.html','media/regards-croises/index.html','media/cycles/'+e.slug.split('/')[0]+'/index.html','media/cycles/'+e.slug.split('/')[0]+'/conversations/C1/index.html'])if(!read(page).includes(href))errors.push('Regard croisé '+e.version+' : navigation incorrecte '+page);
 }
 if(!errors.length)console.log('Regards croisés E02 : 215 paragraphes, 46 références, 91 hyperliens et statuts vérifiés.');
 }


// E04.6 — accessibilité de l'image agricole et sommaires des analyses, hors corps figés.
{
 const alt="Dans un verger de pommiers, un consultant en costume présente des graphiques sur un tableau tandis qu’un arboriculteur l’observe, les bras croisés.";
 const luc=read('media/articles/agriculture/agr-c1-a02-chronique-vergers/index.html');
 const decode=s=>s.replace(/&#(x[0-9a-f]+|\d+);/gi,(_,v)=>String.fromCodePoint(v[0].toLowerCase()==='x'?parseInt(v.slice(1),16):Number(v))).replace(/&apos;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 const hero=luc.match(/<meta\b[^>]*name="sda-source-illustration"[^>]*>/)?.[0]??'';
 if(!decode(hero).includes('data-image-alt="'+alt+'"'))errors.push('Luc Sapousse : texte alternatif absent ou incorrect.');
 for(const [slug,count] of [['industrie/ind-c1-cst-regard-croise-01-brouillon',10],['immobilier/imm-c1-rc-regard-01',13]]){
  const html=read('media/articles/'+slug+'/index.html');
  const toc=html.match(/<nav\b[^>]*class="analysis-toc"[^>]*>([\s\S]*?)<\/nav>/)?.[1]??'';
  const story=html.match(/<article\b[^>]*data-article-id="[^"]+"[^>]*>([\s\S]*?)<\/article>/)?.[1]??'';
  const targets=[...story.matchAll(/<h[23]\b[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/h[23]>/g)].map(m=>[decode(m[1]),decode(m[2].replace(/<[^>]*>/g,''))]);
  const links=[...toc.matchAll(/<a\b[^>]*href="#([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map(m=>[decodeURIComponent(decode(m[1])),decode(m[2].replace(/<[^>]*>/g,''))]);
  const normalize=arr=>arr.map(([id,label])=>[id,label.replace(/’/g,"'")]);
  if(!toc.includes('<details')||!toc.includes('<summary')||targets.length!==count||new Set(targets.map(x=>x[0])).size!==count||JSON.stringify(normalize(links))!==JSON.stringify(normalize(targets)))errors.push('Sommaire non concordant : '+slug+' '+JSON.stringify({targets,links}));
 }
 // V6 : le sommaire devient un outil commun aux fictions et analyses ; pour les
 // anciens rendus, les ancres sont construites à partir des intertitres du HTML.
 if(!read('media/articles/industrie/ind-c1-cst-03-brouillon/index.html').includes('data-reading-design="contrast-v6"'))errors.push('Outils de lecture absents dans une fiction.');
 if(!errors.length)console.log('E04.6 : alt Luc Sapousse, 5 polices locales et 23 ancres analytiques vérifiés.');
}

if(errors.length){console.error(errors.join('\n'));process.exit(1);}
console.log('Recette préproduction réussie : '+required.length+' chemins clés et '+articleCount+' articles ; indexation désactivée.');

// Déclencheur technique Cloudflare Pages — nouvelle tentative après suppression du déploiement bloqué du 9 novembre 2026.
