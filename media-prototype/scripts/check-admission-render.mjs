import fs from 'node:fs';
import assert from 'node:assert/strict';
import {parse} from 'yaml';
import {admissions} from './admissions.mjs';
import {formatPageUrl} from '../src/lib/editorial-formats.mjs';
import {reviewedGrandInterviewDialogues} from '../src/lib/grand-interview-dialogue.mjs';
import {petimplonSpeakers,petimplonDocumentaryIntro} from '../src/lib/petimplon-lola-v13.mjs';
import {frozenBibliographies,nativeBibliographyLinks} from '../src/lib/frozen-bibliographies.mjs';

const decode=s=>s.replace(/&#(x[0-9a-f]+|\d+);/gi,(_,v)=>String.fromCodePoint(v[0].toLowerCase()==='x'?parseInt(v.slice(1),16):Number(v))).replace(/&apos;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&nbsp;/g,'\u00a0').replace(/&amp;/g,'&');
const plain=s=>decode(s.replace(/<[^>]*>/g,'')).trim();
for(const a of admissions){
 const id=a.path.slice(0,-3),href='/media/articles/'+id+'/';
 const md=fs.readFileSync('../content/articles/'+a.path,'utf8').replace(/\r\n/g,'\n');
 const [,front,body]=md.match(/^---\n([\s\S]*?)\n---\n\n([\s\S]*)$/);
 const d=parse(front);
 const html=fs.readFileSync('dist'+href+'index.html','utf8');
 const story=html.match(/<article\b[^>]*data-article-id="[^"]+"[^>]*>([\s\S]*?)<\/article>/i)?.[1];
 assert(story,'Corps public absent : '+id);
 const actual=[...story.matchAll(/<(p|h2)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m=>(m[1]==='h2'?'## ':'')+plain(m[2]));
 assert.deepEqual(actual,body.trim().split(/\n\n+/),'Texte intégral rendu différent : '+id);
 if(a.format==='petit-entretien'){
  assert.equal(plain(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]??''),d.title);
  assert.equal(plain(html.match(/<p class="lead">([\s\S]*?)<\/p>/)?.[1]??''),d.summary);
  assert(html.includes('Fiction satirique · Interview'));
  assert(html.includes('data-editorial-format="petit-entretien"'));
  assert.equal(decode(html).split(d.source_notice).length-1,1,'Notice dupliquée ou absente');
  if(a.collectionPolicy==='none'){
   const actualTurns=[...story.matchAll(/data-explicit-turn="(\d+)" data-explicit-speaker="([^"]+)"/g)].map(m=>[Number(m[1]),decode(m[2])]);
   assert.deepEqual(actualTurns,Object.entries(petimplonSpeakers).map(([i,n])=>[Number(i),n]),'Attributions E07.6');
   assert.equal(actualTurns.length,49);
   assert(html.includes('Repères documentaires')&&decode(html).includes(petimplonDocumentaryIntro));
   assert(!decode(html).includes('Note interne — hors publication'));
   assert(!html.includes('/media/punchlines/recueils/'+id+'/'),'Recueil non autorisé');
   assert(!html.includes('data-thought-source="'+id+'"'),'Pensée non autorisée');
  }else{
   assert.equal([...story.matchAll(/data-explicit-turn="/g)].length,75,'Répliques');
  assert.equal([...story.matchAll(/data-explicit-speaker="Emma"/g)].length,38,'Emma');
  assert.equal([...story.matchAll(/data-explicit-speaker="Armand"/g)].length,37,'Armand');
  }
  assert.equal([...story.matchAll(/<h2\b/g)].length,a.headings);
  assert(html.includes('name="robots" content="noindex,nofollow"'));
  for(const r of d.references_documentaires)assert(decode(html).includes(r.url),'Référence publique absente');
  for(const route of ['media/publications/index.html','media/cycles/'+a.cycle+'/index.html','media/cycles/'+a.cycle+'/conversations/'+a.conversation+'/index.html','media/cycles/'+a.cycle+'/contextes/'+a.context+'/index.html','media/lectures/'+a.perspective+'/index.html','media/auteurs/'+(a.author==='Lola Genzed'?'lola-genzed':'emma-santhune')+'/index.html'])assert(fs.readFileSync('dist/'+route,'utf8').includes(href),'Navigation absente : '+route);
  console.log('Interview admise : '+id+', '+(a.paragraphs-5)+' paragraphes, '+[...story.matchAll(/data-explicit-turn="/g)].length+' répliques, références et navigation vérifiées.');
  continue;
 }
 const reviewed=reviewedGrandInterviewDialogues[id];
 assert(reviewed,'Grand Entretien admis sans attribution des locuteurs validée : '+id);
 if(reviewed){
  assert.equal(a.version,reviewed.version,'Attribution à revalider');
  const expectedTurns=[],expectedContinuations=[];
  for(const [offset,sequence] of Object.entries(reviewed.groups)){
   for(let j=0;j<sequence.length;j++){
    const symbol=sequence[j],index=Number(offset)+j;
    if(symbol==='C')expectedContinuations.push(index);
    else expectedTurns.push({index,name:reviewed.names[symbol],kind:symbol===reviewed.journalist?'question':'answer'});
   }
  }
  const actualTurns=[...story.matchAll(/<div class="interview-turn interview-(question|answer)" data-grand-turn="(\d+)"><span class="interview-speaker">([\s\S]*?)<\/span>/g)].map(m=>({index:Number(m[2]),name:plain(m[3]),kind:m[1]}));
  assert.deepEqual(actualTurns,expectedTurns,'Locuteurs ou style des dialogues incorrects');
  assert.equal(actualTurns.length,reviewed.turns);
  assert.deepEqual([...story.matchAll(/data-grand-continuation="(\d+)"/g)].map(m=>Number(m[1])),expectedContinuations,'Continuations différentes');
  assert.equal(expectedContinuations.length,reviewed.continuations);
  assert.equal([...story.matchAll(/data-grand-dialogue="reviewed"/g)].length,Object.keys(reviewed.groups).length);
  assert.equal([...story.matchAll(/<span hidden aria-hidden="true" class="grand-dialogue-source-prefix">/g)].length,reviewed.turns,'Préfixes source absents ou visibles');
  console.log('E07.5 : '+actualTurns.length+' répliques attribuées, '+expectedContinuations.length+' continuations, '+Object.keys(reviewed.groups).length+' séquences ; style Petits Entretiens.');
 }
 assert.equal(plain(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]??''),d.title);
 assert.equal(plain(html.match(/<p class="lead">([\s\S]*?)<\/p>/)?.[1]??''),d.summary);
 // Source signature stays frozen for the manuscript fingerprint; the collection label is presentation metadata.
 assert.equal(plain(html.match(/<p class="micro grand-interview-byline">([\s\S]*?)<\/p>/)?.[1]??''),a.author+' — '+(a.format==='benchmark'?'Benchmarks':a.format==='perspective'?'Perspectives':'Décryptages'));
 assert(html.includes('Fiction satirique · '+(a.format==='benchmark'?'Benchmark':a.format==='perspective'?'Perspective':'Décryptage')),'Libellé public Décryptage absent : '+id);
 const notice=html.match(/<p class="small grand-interview-notice"[^>]*>([\s\S]*?)<\/p>/)?.[1];
 assert.equal(plain(notice??''),d.source_notice);
 assert.equal(decode(html).split(d.source_notice).length-1,1,'Notice dupliquée ou absente');
 const leadPosition=html.indexOf('<p class="lead">'),noticePosition=html.indexOf('<p class="small grand-interview-notice"'),bodyPosition=html.indexOf('<article ');
 assert(leadPosition>=0&&noticePosition>leadPosition&&bodyPosition>noticePosition,'Notice hors séquence chapô / notice / corps');
 assert(html.includes('data-editorial-format="'+(a.format??'grand-entretien-approfondi')+'"'));
 assert(html.includes('name="robots" content="noindex,nofollow"'));
 assert(!/ANNEXE INTERNE|FICHE DE CLASSEMENT CMS — HORS TEXTE PUBLIC|REGISTRE ÉDITORIAL INTERNE — HORS PUBLICATION/.test(decode(html)));
 assert(!html.includes('const speaker=turn%2'),'Attribution automatique active');
 const toc=html.match(/<nav class="analysis-toc"[^>]*>([\s\S]*?)<\/nav>/)?.[1]??'';
 const tocLinks=[...toc.matchAll(/href="#([^"]+)"/g)].map(m=>m[1]);
 assert.equal(tocLinks.length,a.headings,'Sommaire incomplet');
 assert.equal(new Set(tocLinks).size,a.headings,'Ancres dupliquées');
 for(const anchor of tocLinks)assert(story.includes('id="'+anchor+'"'),'Ancre sans intertitre : '+anchor);
 const references=html.match(/<section\b(?=[^>]*\baria-labelledby="ge-sources")[^>]*>([\s\S]*?)<\/section>/)?.[1]??'';
 assert(references,'Section documentaire absente : '+id);
 if(references.includes('<details>'))assert(references.includes('Consulter les '+a.references+' sources'),'Compteur documentaire inexact : '+id);
 if(frozenBibliographies[id]){const rendered=[...references.matchAll(/<(p|h2|h3)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m=>({kind:m[1],text:plain(m[2])}));assert.deepEqual(rendered,frozenBibliographies[id],'Bibliographie publique intégrale différente');}else assert.equal([...references.matchAll(/<li>/g)].length,a.references,'Références rendues incomplètes');
 for(const r of d.references_documentaires)assert(decode(references).includes(r.url),'Référence absente');
 if(a.referenceLinks){
  const expectedLinks=nativeBibliographyLinks[id].flatMap(p=>p.filter(s=>s.url).map(s=>s.url));
  assert.equal(expectedLinks.length,a.referenceLinks,'Nombre de liens source');
  const actualLinks=[...references.matchAll(/<a href="([^"]+)"/g)].map(m=>decode(m[1]));
  assert.deepEqual(actualLinks,expectedLinks,'Destinations natives modifiées');
  if(a.collectionPolicy==='none'){
   assert(!html.includes('/media/punchlines/recueils/'+id+'/'),'Recueil non autorisé');
   assert(!html.includes('data-thought-source="'+id+'"'),'Pensée non autorisée');
  }else if(a.path.includes('vincent-roulemapoule'))assert(html.includes('/media/punchlines/recueils/'+id+'/'),'Recueil historique absent');
 }
 for(const page of ['media/publications/index.html','media/cycles/'+a.cycle+'/index.html','media/cycles/'+a.cycle+'/conversations/'+a.conversation+'/index.html','media/cycles/'+a.cycle+'/contextes/'+a.context+'/index.html',formatPageUrl(a.format??'grand-entretien-approfondi').slice(1)+'index.html','media/lectures/'+a.perspective+'/index.html']){
  assert(fs.readFileSync('dist/'+page,'utf8').includes(href),'Navigation absente : '+page);
 }
 const author=html.match(/grand-interview-byline"><a href="([^"]+)"/)?.[1];
 assert(author?.startsWith('/media/auteurs/'),'Lien auteur absent');
 assert(fs.readFileSync('dist'+author+'index.html','utf8').includes(href),'Catalogue auteur incomplet');
 console.log('E07.2 rendu exact : '+id+', sommaire, notice, références et navigation vérifiés.');
}
console.log('E07.2 : '+admissions.length+' Grand(s) Entretien(s) admis à la recette statique.');
