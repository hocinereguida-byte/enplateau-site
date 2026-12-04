import fs from 'node:fs';import assert from 'node:assert/strict';
const html=fs.readFileSync('dist/media/lectures/index.html','utf8');
const main=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
assert(main&&html.includes('name="sda-angle-directory-revision" content="ux-v8.11"'));
const codes=[...main.matchAll(/data-angle-directory="([^"]+)"/g)].map(m=>m[1]);assert.equal(codes.length,8);assert.equal(new Set(codes).size,8);
const corpus=JSON.parse(fs.readFileSync('../content/punchlines/preprod.json','utf8')).items;
const keys=[...main.matchAll(/data-angle-punchline="([^"]+)"/g)].map(m=>m[1]);assert.equal(keys.length,new Set(keys).size);assert(keys.length>0&&keys.length<=3);assert(keys.every(k=>corpus.some(p=>p.key===k)));
assert(!/<img\b/i.test(main));assert(!main.includes('UN ANGLE MORT'));
for(const m of main.matchAll(/href="(\/media\/[^"]+)"/g)){const route=m[1].split(/[?#]/)[0];assert(fs.existsSync('dist'+route+'index.html'),'Lien angles rompu : '+route);}
for(const code of codes){const detail=fs.readFileSync('dist/media/lectures/'+code+'/index.html','utf8');const ids=[...detail.matchAll(/data-perspective-punchline="([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size,'Pensée répétée : '+code);assert(ids.every(k=>corpus.some(p=>p.key===k)));}
console.log('V8.11 : huit angles, pensées uniques, liens et dossiers vérifiés.');

 // Les cartes des perspectives utilisent le composant commun et gardent les clés de sélection.
 const angleCardCheck=(page,count,detail=false)=>{
  const cards=[...page.matchAll(/<article\b[^>]*data-card-revision="ux-punchline-v1"[^>]*>([\s\S]*?)<\/article>/g)];
  assert.equal(cards.length,count,'Nombre de cartes harmonisées');
  for(const [,body] of cards){
   assert(body.includes('class="pl83-label pl83-format">PUNCHLINE</p>'));
   assert.deepEqual([...body.matchAll(/data-context-step="([^"]+)"/g)].map(m=>m[1]),['context','article','collection','permalink']);
   if(detail)assert(body.includes('Éclairage issu d’un article de cette perspective')||body.includes('Rattachement validé à cette perspective'),'Qualification absente');
  }
 };
 angleCardCheck(main,keys.length);
 for(const code of codes){
  const detail=fs.readFileSync('dist/media/lectures/'+code+'/index.html','utf8');
  const ids=[...detail.matchAll(/data-perspective-punchline="([^"]+)"/g)];
  angleCardCheck(detail,ids.length,true);
 }
 console.log('Perspectives : composant Punchline commun et qualification éditoriale explicite.');
