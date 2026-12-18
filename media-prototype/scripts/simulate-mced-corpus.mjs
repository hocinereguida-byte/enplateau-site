import fs from 'node:fs';
import assert from 'node:assert/strict';
import {planEdition} from '../src/lib/home-mced-engine.mjs';
import {advanceState,readState} from '../src/lib/home-mced-state.mjs';
const [source,destination,start]=process.argv.slice(2);
if(!source||!destination||!start)throw Error('Usage: simulate-mced-corpus INPUT OUTPUT YYYY-MM-DD');
const corpus=JSON.parse(fs.readFileSync(source,'utf8'));
const slots=['headline','secondaryArticles','secondaryArticles','subject','elsewhere','elsewhere','additionalReadings','additionalReadings','additionalReadings','additionalReadings'];
const allowed=new Set(corpus.eligible.map(a=>a.id)),counts={},warnings={},daily=[];
let state=readState(null);
for(let i=0;i<90;i++){
 const date=new Date(Date.parse(start+'T00:00:00Z')+i*86400000).toISOString().slice(0,10);
 const p=planEdition({...corpus,date,slots,previous:state.previous,history:state.history});
 assert.equal(new Set(p.cards.map(c=>c.id)).size,p.cards.length);
 assert(p.cards.every(c=>allowed.has(c.id)));
 for(const s of new Set(slots))assert(p.cards.filter(c=>c.section===s).length<=slots.filter(x=>x===s).length);
 for(const c of p.cards)counts[c.id]=(counts[c.id]??0)+1;
 for(const w of p.warnings)warnings[w]=(warnings[w]??0)+1;
 daily.push({date,report:p.report,sections:p.sections,warnings:p.warnings});
 state=advanceState(state,p,{validated:true});
}
const report={days:daily.length,eligible:allowed.size,exposed:Object.keys(counts).length,unexposed:[...allowed].filter(id=>!counts[id]),balancedDays:daily.filter(d=>d.report.balanced).length,fiveFormatDays:daily.filter(d=>d.report.formats===5).length,counts,warnings,daily};
fs.writeFileSync(destination,JSON.stringify(report,null,2));
console.log(JSON.stringify({...report,daily:undefined,counts:undefined},null,2));
