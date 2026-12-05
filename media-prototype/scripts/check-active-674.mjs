import fs from 'node:fs';import assert from 'node:assert/strict';
const {items}=JSON.parse(fs.readFileSync('../content/punchlines/preprod.json','utf8'));
const ids=JSON.parse(fs.readFileSync('src/lib/punchline-identities.ts','utf8').match(/permanentIds: Record<string,string> = (\{[\s\S]*?\});/)[1]);
assert.equal(items.length,692);assert.equal(new Set(items.map(p=>p.text)).size,692);assert.equal(new Set(items.map(p=>ids[p.key])).size,692);assert.equal(new Set(items.map(p=>p.collectionId)).size,36);
const read=r=>fs.readFileSync('dist'+r+'index.html','utf8');
const cat=read('/media/punchlines/');assert.equal([...cat.matchAll(/data-punchline="([^"]+)"/g)].length,692);assert.equal([...cat.matchAll(/data-collection="([^"]+)"/g)].length,36);
for(const p of items){const route='/media/punchlines/'+ids[p.key]+'/';const html=read(route);assert(html.includes('data-permanent-id="'+ids[p.key]+'"'));assert(html.includes('data-punchline="'+p.key+'"'));assert(html.includes('/media/punchlines/recueils/'+p.articleId+'/'));}
for(const id of new Set(items.map(p=>p.articleId))){const route='/media/punchlines/recueils/'+id+'/';const html=read(route);assert.equal([...html.matchAll(/data-punchline="([^"]+)"/g)].length,items.filter(p=>p.articleId===id).length);assert(read('/media/articles/'+id+'/').includes(route));}
console.log('692 pensées, 36 recueils, liens et identifiants contrôlés.');
