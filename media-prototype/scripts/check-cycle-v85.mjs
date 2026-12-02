import fs from 'node:fs';
import assert from 'node:assert/strict';
import {groupCycleArticles,allowedAnalysis,closedContexts,alternateArticles} from '../src/lib/cycle-composition-v85.mjs';
// Scénario de croissance : un sujet décliné dans trois familles, un second dans deux.
const fixture=(id,conversation,contexte,famille_decisionnelle,format='entretien',cycle='agriculture')=>({id,data:{cycle,conversation,contexte,famille_decisionnelle,format}});
const a=fixture('a','C1','U1','F1'),b=fixture('b','C1','U1','F2'),c=fixture('c','C1','U2','F3'),d=fixture('d','C2','U3','F1'),e=fixture('e','C2','U3','F2'),legacy=fixture('f','C2','U4',undefined);
const grouped=groupCycleArticles([a,b,c,d,e,legacy,a,fixture('premature','C1','U1','F1','regard-croise')]);
assert.equal(grouped.length,2);
assert.equal(grouped[0].items.length,3);
assert.equal(grouped[0].contexts.length,2);
assert.equal(grouped[0].contexts[0].familyGroups.length,2);
assert.equal(grouped[0].contexts[1].familyGroups[0].family,'F3');
assert.equal(grouped[1].contexts[1].familyGroups[0].family,null);
for(const cl of closedContexts){
 const valid=fixture(cl.analysisId,cl.conversation,cl.context,undefined,'regard-croise',cl.cycle);
 assert(allowedAnalysis(valid));
 assert(!allowedAnalysis({...valid,data:{...valid.data,contexte:'other'}}));
 assert(!allowedAnalysis({...valid,id:'unapproved-analysis'}));
}
assert.deepEqual(alternateArticles([a,b,c],x=>x.data.format,x=>x.data.famille_decisionnelle).map(x=>x.id).sort(),['a','b','c']);
const root='dist/media/cycles';
const pages=fs.readdirSync(root,{withFileTypes:true}).filter(x=>x.isDirectory()&&fs.existsSync(root+'/'+x.name+'/index.html'));
let checked=0;
for(const page of pages){
 const html=fs.readFileSync(root+'/'+page.name+'/index.html','utf8');
 if(!html.includes('data-cycle-page='))continue;
 checked++;
 const main=html.match(/<main\b[^>]*data-cycle-page="[^"]+"[^>]*>([\s\S]*?)<\/main>/)?.[1];
 assert(main,'Gabarit absent : '+page.name);
 assert(html.includes('name="sda-cycle-revision" content="ux-v8.5"'));
 const ids=[...main.matchAll(/data-cycle-article="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length,'Article répété : '+page.name);
 const rec=[...main.matchAll(/data-cycle-collection="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(rec).size,rec.length,'Recueil répété');
 assert.equal(main.includes('id="cy85-recueils"'),rec.length>0,'Recueils : section vide');
 assert(!/<img\b/i.test(main),'Photo dans le cycle');
 const analysis=[...main.matchAll(/<article\b[^>]*data-cycle-analysis[^>]*>/g)].map(m=>m[0].match(/data-cycle-article="([^"]+)"/)?.[1]);
 assert.deepEqual(analysis.sort(),closedContexts.filter(c=>c.cycle===page.name).map(c=>c.analysisId).sort(),'Analyse hors clôture ou manquante : '+page.name);
 for(const m of main.matchAll(/href="(\/media\/[^"]+)"/g)){
  const route=m[1].split(/[?#]/)[0];
  assert(fs.existsSync('dist'+route+'index.html'),'Lien cycle rompu : '+route);
 }
}
assert.equal(checked,20,'Vingt cycles attendus');
console.log('V8.5 : vingt cycles, unicité, familles multiples, clôtures indépendantes, liens et absence de sections vides.');
