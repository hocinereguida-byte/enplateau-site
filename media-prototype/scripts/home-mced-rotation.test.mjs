import test from 'node:test';
import assert from 'node:assert/strict';
import {planEdition} from '../src/lib/home-mced-engine.mjs';
import {advanceState,readState} from '../src/lib/home-mced-state.mjs';
import {formats} from '../src/lib/home-mced-diversity.mjs';
const cycles=['industrie','agriculture','immobilier','banque-financement','commerce','sante','mobilites','emploi-travail','culture-medias','eau-ressources'];
const eligible=Array.from({length:20},(_,i)=>({id:'article-'+i,data:{cycle:cycles[i%10],traitement_editorial:formats[i%5],signature_auteur:'Auteur '+i%6,perspective_principale:'Perspective '+i%8,conversation:'C1',contexte:'U1'}}));
test('90 daily editions: admission, uniqueness, balance and durable history',()=>{
 let state=readState(null);const exposed=new Set();
 for(let i=0;i<90;i++){
  const date=new Date(Date.UTC(2026,11,18+i)).toISOString().slice(0,10);
  const plan=planEdition({eligible,date,previous:state.previous,history:state.history,slots:['headline','secondaryArticles','additionalReadings','additionalReadings','additionalReadings','additionalReadings']});
  assert.equal(plan.cards.length,6);assert.equal(new Set(plan.cards.map(c=>c.id)).size,6);
  assert(plan.cards.every(c=>eligible.some(a=>a.id===c.id)));assert(plan.report.balanced);assert.equal(plan.report.formats,5);
  plan.cards.forEach(c=>exposed.add(c.id));
  state=readState(JSON.parse(JSON.stringify(advanceState(state,plan,{validated:true}))));
 }
 assert.equal(state.history.length,90);assert.equal(exposed.size,eligible.length);
});
