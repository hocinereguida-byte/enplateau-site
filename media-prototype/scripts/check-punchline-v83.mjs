import fs from 'node:fs';
import assert from 'node:assert/strict';
const corpus=JSON.parse(fs.readFileSync('../content/punchlines/preprod.json','utf8')).items;
const source=fs.readFileSync('src/lib/punchline-identities.ts','utf8');
const ids=JSON.parse(source.match(/permanentIds: Record<string,string> = (\{[\s\S]*?\});/)[1]);
assert.equal(Object.keys(ids).length,corpus.length);
assert.equal(new Set(Object.values(ids)).size,corpus.length);
const read=route=>fs.readFileSync('dist'+route+'index.html','utf8');
const catalogue=read('/media/punchlines/');
const tags=[...catalogue.matchAll(/<article\b[^>]*data-punchline="[^"]+"[^>]*>/g)].map(m=>{const attr=k=>m[0].match(new RegExp(k+'="([^"]*)"'))?.[1];return {key:attr('data-punchline'),id:attr('data-permanent-id'),source:attr('data-article-id')};});
assert.equal(tags.length,corpus.length);
assert.equal(new Set(tags.map(x=>x.key)).size,corpus.length);
for(const p of corpus){
 const id=ids[p.key];assert(id&&/^p\d+$/.test(id),'Identifiant absent : '+p.key);
 assert(tags.some(t=>t.key===p.key&&t.id===id&&t.source===p.articleId),'Identité de carte incorrecte');
 const html=read('/media/punchlines/'+id+'/');
 assert(html.includes('name="robots" content="noindex,nofollow"'),'Indexation interdite');
 assert(html.includes('data-permanent-id="'+id+'"'),'Identifiant absent du permalien');
 assert(html.includes('data-punchline="'+p.key+'"'),'Pensée incorrecte sur le permalien');
 assert(html.includes('href="/media/punchlines/recueils/'+p.articleId+'/"'),'Recueil absent du permalien');
}
for(const articleId of new Set(corpus.map(p=>p.articleId))){
 const html=read('/media/punchlines/recueils/'+articleId+'/');
 assert(html.includes('name="robots" content="noindex,nofollow"'),'Indexation interdite');
 assert.deepEqual([...html.matchAll(/data-punchline="([^"]+)"/g)].map(m=>m[1]).sort(),corpus.filter(p=>p.articleId===articleId).map(p=>p.key).sort(),'Contenu du recueil incorrect');
 assert(html.includes('href="/media/articles/'+articleId+'/"'),'Article source absent');
}
for(const mode of ['discover','explore','collections'])assert(catalogue.includes('data-pl83-mode="'+mode+'"'),'Mode absent');
for(const facet of ['author','sector','subject','perspective'])assert(catalogue.includes('data-facet-key="'+facet+'"'),'Facette absente');
for(const action of ['copy','share','save'])assert(catalogue.includes('data-pl83-action="'+action+'"'),'Commande absente');
assert(catalogue.includes('id="pl83-more"'),'Chargement progressif absent');
assert(catalogue.includes('name="sda-punchline-revision" content="ux-v8.3"'),'Révision absente');
console.log('V8.3 : '+corpus.length+' identifiants et permaliens, '+new Set(corpus.map(p=>p.articleId)).size+' recueils, trois modes et garde-fous de diffusion.');
