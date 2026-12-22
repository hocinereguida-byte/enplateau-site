import fs from 'node:fs';
import assert from 'node:assert/strict';
import {historicalHomeFixture} from './fixtures/home-v9.mjs';
import {homeEdition51 as edition} from '../src/lib/home-edition-51-config.mjs';
import {planHome51} from '../src/lib/home-edition-51.mjs';
import {formatOf} from '../src/lib/editorial-formats.mjs';
import {unexposedThoughts} from '../src/lib/home-edition-v9.mjs';
const html=fs.readFileSync('dist/media/index.html','utf8'),main=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1];assert(main);
const {data,corpus,ids,subjects,exposure}=historicalHomeFixture(),exposed=[...exposure.values()];
const plan=planHome51(data,corpus,subjects,exposed);
const attr=(tag,k)=>tag.match(new RegExp(k+'="([^"]*)"'))?.[1]??'';
const decode=s=>s.replace(/&#(x[0-9a-f]+|\d+);/gi,(_,v)=>String.fromCodePoint(v[0].toLowerCase()==='x'?parseInt(v.slice(1),16):Number(v))).replace(/&apos;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
const stable=html.includes('name="sda-ux-revision" content="v9-paquet5.2"');
const cards=[...main.matchAll(/<(?:article|a)\b[^>]*data-home-content-kind="[^"]+"[^>]*>/g)].map(m=>({tag:m[0],kind:attr(m[0],'data-home-content-kind'),id:attr(m[0],'data-home-content-id'),source:attr(m[0],'data-home-source'),placement:attr(m[0],'data-home-placement')}));
assert(cards.every(c=>c.id&&c.source&&c.placement));assert.equal(new Set(cards.map(c=>c.kind+'|'+c.id)).size,cards.length,'Contenu répété');
const groups=new Map();
for(const c of cards){const a=groups.get(c.source)??[];a.push(c);groups.set(c.source,a);}
for(const [id,a] of groups)if(a.length>1){assert(a.every(c=>c.placement==='theme'),'Source répétée '+id);assert.deepEqual(a.map(c=>c.kind).sort(),['article','punchline','recueil']);}
assert.deepEqual([...main.matchAll(/data-v9-home-section="([^"]+)"/g)].map(m=>m[1]),['identity','headline','subject','meditate','elsewhere','more','sectors','authors','news']);
const mced=main.includes('data-home-conversation-state=');
const headline=cards.filter(c=>c.placement==='une');assert.equal(headline.length,mced?4:5);if(!mced)assert.equal(headline[0].id,edition.featured.id);assert.equal(plan.featured.id,edition.featured.id);assert.equal(plan.featured.data.title,edition.featured.title);assert.equal(formatOf(plan.featured.data),edition.featured.format);
assert.equal(cards.filter(c=>c.tag.includes('data-ux7-card="lead"')).length,1);if(!mced)assert.equal(new Set(headline.map(c=>attr(c.tag,'data-ux-format'))).size,5);
const cross=cards.filter(c=>c.placement==='elsewhere');assert.equal(cross.length,2);if(!mced)assert.deepEqual(cross.map(c=>c.id),edition.elsewhere.articles.map(a=>a.id));assert.equal(plan.cross.length,2);
if(!mced)assert(main.includes(edition.elsewhere.title));
for(const [i,a] of plan.cross.entries()){assert.equal(a.data.title,edition.elsewhere.articles[i].title);assert.equal(formatOf(a.data),edition.elsewhere.articles[i].format);}
assert.equal(planHome51(data,corpus,subjects,exposed,{...edition,elsewhere:{...edition.elsewhere,approved:false}}).cross.length,0);
assert.equal(planHome51(data,corpus,subjects,exposed,{...edition,elsewhere:{...edition.elsewhere,articles:[edition.elsewhere.articles[0],{...edition.elsewhere.articles[1],title:'inexact'}]}}).cross.length,0);
assert.equal(planHome51(data,corpus,subjects,exposed,{...edition,featured:edition.decryptage}).featured.id,edition.decryptage.id);
const stock=new Map(corpus.map(p=>[p.key,p])),allowed=new Set(unexposedThoughts(corpus,exposed).map(p=>p.key));
const quotes=cards.filter(c=>c.kind==='punchline');if(mced){assert.equal(quotes.length,2);assert(quotes.every(c=>stock.has(c.id)));}else{assert.deepEqual(quotes.map(c=>c.id),[edition.headlineThought,edition.preferredThoughtKey]);assert(quotes.every(c=>allowed.has(c.id)));}
const books=cards.filter(c=>c.kind==='recueil');if(!mced)assert.deepEqual(books.map(c=>c.source),[plan.themeId,...edition.collectionSources]);assert.equal(books.length,4);
for(const c of books){assert.equal(c.id,stock.get(corpus.find(p=>p.articleId===c.source).key).collectionId);assert(c.tag.includes('href="/media/punchlines/recueils/'+c.source+'/'));assert(c.tag.includes('v951-book'));}
const articles=[...main.matchAll(/<article\b[^>]*data-home-content-kind="article"[^>]*>([\s\S]*?)<\/article>/g)];
assert.equal(articles.length,cards.filter(c=>c.kind==='article').length);
for(const [tag,body] of articles){const id=attr(tag,'data-home-content-id'),a=data.find(x=>x.id===id);assert(a,id);const format=formatOf(a.data),fiction=format!=='regard-croise';assert.equal(attr(tag,'data-home-fiction'),String(fiction));assert(body.includes(fiction?'FICTION SATIRIQUE':stable?'SITUATIONS RÉELLES':'ANALYSE NON FICTIONNELLE'));const h=body.match(/<h3><a[^>]*>([\s\S]*?)<\/a><\/h3>/)?.[1];assert.equal(decode(h),a.data.title,id);assert(fs.existsSync('dist/media/articles/'+id+'/index.html'));}
assert.equal(cards.filter(c=>c.placement==='more').length,mced?4:5);
if(mced){assert.equal([...main.matchAll(/data-home-conversation-state="[^"]+"/g)].length,3);assert.equal(groups.size,cards.length,'Source MCED répétée');}else{assert(main.includes('data-home-subject="'+edition.subjectId+'"'));assert(main.includes('href="/media/cycles/ess/conversations/C2/#ctx-C2-U1"'));}
assert(!/SUJET CONTEXTUALISÉ|Question générale :|sda-v5-conversation-number|data-home-door=|sda-v6-perspective-card/.test(main));
assert.equal([...main.matchAll(/data-home-sector="[^"]+"/g)].length,20);assert.equal([...main.matchAll(/data-home-family="[^"]+"/g)].length,6);
assert.equal([...main.matchAll(/data-home-author="[^"]+"/g)].length,6);for(const s of Object.values(edition.profiles))assert(decode(main).includes(s),s);
assert(!/<img\b/i.test(main));assert(html.includes('name="robots" content="noindex,nofollow"'));
const quoteBodies=[...main.matchAll(/<article\b[^>]*data-card-revision="ux-punchline-v1"[^>]*>([\s\S]*?)<\/article>/g)];assert.equal(quoteBodies.length,2);
for(const [tag,body] of quoteBodies){const key=attr(tag,'data-punchline');assert.equal(attr(tag,'data-permanent-id'),ids[key]);assert.equal(decode(attr(tag,'data-copy-text')),stock.get(key).text);assert(body.includes('class="pl83-label pl83-format">PENSÉE</p>'));assert.deepEqual([...body.matchAll(/data-context-step="([^"]+)"/g)].map(m=>m[1]),['context','article','collection','permalink']);for(const action of ['save','copy','share'])assert(body.includes('data-pl83-action="'+action+'"'));}
assert(html.includes('id="pl83-toast"'));assert(html.includes('v951-footer'));
console.log('5.1 : '+cards.length+' contenus distincts, '+articles.length+' articles aux titres exacts, 2 pensées et 4 recueils ; Santé, rapprochement autorisé, 6 portraits et 20 secteurs vérifiés.');

if(stable){
 const fictionCards=articles.filter(([tag])=>attr(tag,'data-home-fiction')==='true').map(([tag])=>data.find(x=>x.id===attr(tag,'data-home-content-id')));
 const signatures=new Map(),sectors=new Map();
 for(const a of fictionCards){const n=String(a.data.signature_auteur??'').replace(/^Jean Toksic$/i,'Jean Toksik');assert(n);signatures.set(n,(signatures.get(n)??0)+1);sectors.set(a.data.cycle,(sectors.get(a.data.cycle)??0)+1);}
 const counts=m=>Object.fromEntries([...m.entries()].sort());
 assert(signatures.size>=4,'Diversité des signatures insuffisante');assert(sectors.size>=5,'Diversité des secteurs insuffisante');
 const headlineSources=headline.map(c=>data.find(x=>x.id===c.source));assert(headlineSources.every(Boolean));const headSectors=new Set(headlineSources.map(a=>a.data.cycle));assert(headSectors.size>=3);
 for(const label of [...(!mced||articles.some(([tag])=>attr(tag,'data-home-fiction')==='false')?['SITUATIONS RÉELLES']:[]),'D’autres lectures','Toutes les publications','Rencontrer les six signatures','Recevoir nos publications','Le monde ne manque pas de contradictions. Votre boîte mail non plus.','Retrouvez nos histoires, nos analyses et quelques pensées qui méritent qu’on s’y arrête.'])assert(decode(main).includes(label),label);
 assert(!/ANALYSE NON FICTIONNELLE|Encore quelques histoires|Toutes les lectures|Tous les auteurs|Découvrir la newsletter/.test(main));
 assert(main.includes('v952-news-panel'));assert.equal([...main.matchAll(/class="v952-sector-links"/g)].length,6);
 console.log('5.2 diversité '+JSON.stringify({fictionSignatures:counts(signatures),fictionSectors:counts(sectors),headlineSectors:[...headSectors]}));
}
