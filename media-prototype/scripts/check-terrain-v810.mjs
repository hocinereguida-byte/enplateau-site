import fs from 'node:fs';import assert from 'node:assert/strict';
const html=fs.readFileSync('dist/media/cycles/index.html','utf8');
const main=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
assert(main&&html.includes('name="sda-terrain-directory-revision" content="ux-v8.10"'));
const terrains=[...main.matchAll(/data-terrain-id="([^"]+)"/g)].map(m=>m[1]);assert.equal(terrains.length,20);assert.equal(new Set(terrains).size,20);
const families=[...main.matchAll(/data-terrain-family="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(families).size,6);
const corpus=JSON.parse(fs.readFileSync('../content/punchlines/preprod.json','utf8')).items;
const keys=[...main.matchAll(/data-terrain-punchline="([^"]+)"/g)].map(m=>m[1]);assert.equal(keys.length,new Set(keys).size);assert(keys.length>0&&keys.length<=6);assert(keys.every(k=>corpus.some(p=>p.key===k)));
assert(!/<img\b/i.test(main));
for(const m of main.matchAll(/href="(\/media\/[^"]+)"/g)){const route=m[1].split(/[?#]/)[0];assert(fs.existsSync('dist'+route+'index.html'),'Lien annuaire rompu : '+route);}
console.log('V8.10 : six univers, vingt terrains, pensées uniques et liens contrôlés.');
