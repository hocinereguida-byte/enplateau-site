import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
const root='dist/media/articles';
const visit=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?visit(path.join(d,e.name)):e.name==='index.html'?[path.join(d,e.name)]:[]);
const corpus=JSON.parse(fs.readFileSync('../content/punchlines/preprod.json','utf8')).items;
const files=visit(root);assert(files.length>0);
for(const file of files){const h=fs.readFileSync(file,'utf8');
assert(h.includes('name="sda-article-ux-revision" content="ux-v8.12"'),file);
assert(/<div class="reading-stage"><dialog[\s\S]*?<section class="reading-pilot"[\s\S]*?<article\b[^>]*data-article-id=[\s\S]*?<\/article><\/div>/.test(h),'Périmètre lecture : '+file);
const rec=[...h.matchAll(/<a href="([^"]+)" class="recommendation-card"/g)].map(m=>m[1]);assert(rec.length<=5);assert.equal(rec.length,new Set(rec).size);
const thought=h.match(/data-article-thought="([^"]+)" data-thought-source="([^"]+)"/);if(thought)assert(corpus.some(p=>p.key===thought[1]&&p.articleId===thought[2]),file);
assert(h.includes('class="ar812-explore"'),file);
if(h.includes('class="panel ar812-documentation"'))assert(/class="panel ar812-documentation"[\s\S]*?<details><summary>Consulter les \d+ sources/.test(h),file);
}
console.log('V8.12 : '+files.length+' pages articles ; périmètre de lecture, pensées et recommandations contrôlés.');
