import fs from 'node:fs';
import assert from 'node:assert/strict';
import {historicalHomeFixture} from './fixtures/home-v9.mjs';
import {homeEdition} from '../src/lib/home-edition-config.mjs';
import {planHomeV9,partitionHome,unexposedThoughts} from '../src/lib/home-edition-v9.mjs';
const html=fs.readFileSync('dist/media/index.html','utf8'),main=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1];
assert(main);
const {plan,corpus,ids,subjects,exposure,data}=historicalHomeFixture();
const attr=(tag,k)=>tag.match(new RegExp(k+'="([^"]*)"'))?.[1]??'';
const cards=[...main.matchAll(/<(?:article|a)\b[^>]*data-home-content-kind="[^"]+"[^>]*>/g)].map(m=>({tag:m[0],kind:attr(m[0],'data-home-content-kind'),id:attr(m[0],'data-home-content-id'),source:attr(m[0],'data-home-source'),placement:attr(m[0],'data-home-placement')}));
assert(cards.every(c=>c.id&&c.source&&c.placement));
assert.equal(new Set(cards.map(c=>c.kind+'|'+c.id)).size,cards.length,'Contenu répété');
const groups=new Map();
for(const c of cards){const a=groups.get(c.source)??[];a.push(c);groups.set(c.source,a);}
for(const [id,a] of groups)if(a.length>1){assert(a.every(c=>c.placement==='theme'),'Source répétée '+id);assert.deepEqual(a.map(c=>c.kind).sort(),['article','punchline','recueil']);}
const sections=[...main.matchAll(/data-v9-home-section="([^"]+)"/g)].map(m=>m[1]);assert.deepEqual(sections,['identity','headline','subject','meditate','elsewhere','sectors','authors','news']);
const headline=cards.filter(c=>c.placement==='une');
assert.equal(headline.length,5);assert(headline[0].tag.includes('data-ux7-card="lead"'));assert.equal(cards.filter(c=>c.tag.includes('data-ux7-card="lead"')).length,1);
assert.equal(new Set(headline.map(c=>attr(c.tag,'data-ux-format'))).size,5);
const thoughtCards=cards.filter(c=>c.kind==='punchline'),quoteKeys=thoughtCards.map(c=>c.id),stock=new Map(corpus.map(p=>[p.key,p]));
assert.equal(thoughtCards.length,4);assert.deepEqual([...quoteKeys].sort(),[...plan.homePunchlines.map(p=>p.key),plan.thematicQuote.key].sort());
const norm=t=>t.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const allowed=new Set(unexposedThoughts(corpus,[...exposure.values()]).map(p=>p.key));
assert(quoteKeys.every(k=>allowed.has(k)),'Pensée déjà exposée dans les pages 4.1');
assert.equal(new Set(quoteKeys.map(k=>norm(stock.get(k).text))).size,quoteKeys.length);
const books=cards.filter(c=>c.kind==='recueil');assert.deepEqual(books.map(c=>c.source).sort(),[...plan.collectionIds,plan.themeId].sort());
for(const c of books){assert.equal(c.id,stock.get(corpus.find(p=>p.articleId===c.source).key).collectionId);assert(c.tag.includes('href="/media/punchlines/recueils/'+c.source+'/'));assert(c.tag.includes('data-v941-collection="'+c.id+'"'));}
assert(main.includes('data-home-subject="'+homeEdition.subjectId+'"'));
assert(main.includes('href="/media/cycles/ess/conversations/C2/#ctx-C2-U1"'));
assert.equal([...main.matchAll(/data-home-sector="[^"]+"/g)].length,20);assert.equal([...main.matchAll(/data-home-author="[^"]+"/g)].length,6);
assert.equal([...main.matchAll(/data-home-door="[^"]+"/g)].length,6);
assert(!/<img\b/i.test(main));assert(html.includes('name="robots" content="noindex,nofollow"'));
const quoteBodies=[...main.matchAll(/<article\b[^>]*data-card-revision="ux-punchline-v1"[^>]*>([\s\S]*?)<\/article>/g)];
assert.equal(quoteBodies.length,4);
for(const [tag,body] of quoteBodies){const key=attr(tag,'data-punchline');assert.equal(attr(tag,'data-permanent-id'),ids[key]);assert(body.includes('class="pl83-label pl83-format">PENSÉE</p>'));assert.deepEqual([...body.matchAll(/data-context-step="([^"]+)"/g)].map(m=>m[1]),['context','article','collection','permalink']);for(const action of ['save','copy','share'])assert(body.includes('data-pl83-action="'+action+'"'));}
for(const c of cards.filter(c=>c.kind==='article')){assert(fs.existsSync('dist/media/articles/'+c.id+'/index.html'));assert(main.includes('href="/media/articles/'+c.id+'/'));}
assert(html.includes('id="pl83-toast"'));
const alt=subjects.find(s=>s.id!==homeEdition.subjectId&&s.items.some(a=>plan.eligible.some(p=>p.id===a.id)));
const source=alt.items.find(a=>plan.eligible.some(p=>p.id===a.id)).id;
const alternative=planHomeV9(data,corpus,subjects,[...exposure.values()],{...homeEdition,subjectId:alt.id,sourceId:source,preferredThoughtKey:'absent'});
assert.equal(alternative.subject.id,alt.id);assert.equal(alternative.themeId,source);
const invalid=planHomeV9(data,corpus,subjects,[...exposure.values()],{...homeEdition,subjectId:'absent'});assert.equal(invalid.subject,undefined);assert.equal(invalid.themeId,null);
assert.equal(partitionHome([{id:'t',quote:{}},{id:'a',featured:true}],1).headline[0].id,'a');assert.deepEqual(partitionHome([]).headline,[]);
console.log('5 : vedette unique, 5 formats, '+cards.length+' contenus distincts, '+thoughtCards.length+' pensées inédites dans les mises en avant 4.1, '+books.length+' recueils, 20 secteurs, 6 signatures et configuration renouvelable.');
