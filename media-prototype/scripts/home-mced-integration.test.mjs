import test from 'node:test';
import assert from 'node:assert/strict';
import {planEdition,commitEdition} from '../src/lib/home-mced-engine.mjs';
import {normalize,metrics,formats} from '../src/lib/home-mced-diversity.mjs';
const cycles=['industrie','agriculture','immobilier','banque-financement','commerce','sante','mobilites','emploi-travail','culture-medias','eau-ressources'];
const eligible=cycles.map((cycle,i)=>({id:'article-'+i,data:{cycle,traitement_editorial:formats[i%5],signature_auteur:'Auteur '+i%6,perspective_principale:'Perspective '+i%8,conversation:'C1',contexte:'U1'}}));
const slots=['headline',...Array(9).fill('additionalReadings')];
const plan=planEdition({eligible,date:'2026-12-18',slots});
test('R02 unique admitted cards and section capacities',()=>{
 assert.equal(plan.cards.length,10);
 assert.equal(new Set(plan.cards.map(c=>c.id)).size,10);
 assert(plan.cards.every(c=>eligible.some(a=>a.id===c.id)));
 assert.equal(plan.cards.filter(c=>c.section==='headline').length,1);
});
test('R03 balanced feasible corpus',()=>{assert.equal(plan.report.balanced,true);assert.equal(plan.report.ep,5);assert.equal(plan.report.enp,5);});
test('R04 five formats represented',()=>assert.equal(plan.report.formats,5));
test('R05-R07 diversity metrics reflect selected cards',()=>{
 const m=metrics(eligible.map(normalize));
 assert.equal(plan.report.cycles,m.cycles);assert.equal(plan.report.perspectives,8);assert.equal(plan.report.authors,6);
});
test('insufficient stock is reported, not silently accepted',()=>{
 const p=planEdition({eligible:eligible.slice(0,2),date:'2026-12-18',slots});
 assert.equal(p.cards.length,2);assert(p.warnings.includes('Mixité cible non atteinte'));assert(p.warnings.includes('Cinq formats non représentés'));
});
test('R10 history requires explicit validation',()=>assert.throws(()=>commitEdition([],plan),/not validated/));
