import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>fs.readFileSync(p,'utf8');
const css=JSON.parse(read('src/lib/ux87-visual.ts').match(/export const ux87Visual = (.*);/)[1]);
const shared=read('src/lib/article-style.ts');
assert(shared.includes('+ ux87Visual'));
for(const [k,v] of Object.entries({reportage:'#386458',interview:'#e8dfd0',decryptage:'#283e58',analysis:'#242522',thought:'#f1c74c'}))assert(css.includes('--sda-format-'+k+':'+v));
assert(css.includes('hyphens:none!important'));
assert(css.includes("var(--sda-title-card)"));
assert(css.includes('.conversation-result.su86-subject.su86-featured{grid-column'));
const html=read('dist/media/conversations/index.html');
assert(html.includes('name="sda-design-revision" content="ux-v8.7"'));
assert(html.includes('id="su87-breath-pool"'));
if(html.includes('name="sda-ux-revision" content="v9-paquet4.1"')){
 const books=[...html.matchAll(/<a\b[^>]*data-v941-collection="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)];
 assert(books.length>0,'Recueils contextuels absents');
 for(const [tag,id,body] of books){assert(tag.includes('href="/media/punchlines/recueils/'));assert(body.includes('v941-collection-label')&&body.includes('v941-collection-meta')&&body.includes('Découvrir le recueil'));assert(/<strong>[^<]+<\/strong>/.test(body));}
}else assert(html.includes('class="su87-book"'));
assert(html.includes('aria-label="Formats disponibles"'));
assert(!html.includes('id="conversation-search"'));
const main=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
assert(main);
assert(!/<img\b/i.test(main));
assert(!/<i data-format=/i.test(main),'Ancienne légende graphique');
const subjects=[...main.matchAll(/data-subject-id="([^"]+)"/g)].map(m=>m[1]);
assert.equal(subjects.length,new Set(subjects).size);
for(const route of ['media/index.html','media/cycles/industrie/index.html','media/punchlines/index.html'])assert(read('dist/'+route).includes('--sda-format-thought:#f1c74c'),'Charte commune absente : '+route);
console.log('V8.7 : charte partagée, palette, composition, unicité et absence de légendes anciennes.');
