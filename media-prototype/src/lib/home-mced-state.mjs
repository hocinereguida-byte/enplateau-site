import {commitEdition} from './home-mced-engine.mjs';
import {config} from './home-mced-config.mjs';
export function advanceState(state,plan,{validated=false}={}){
 const history=commitEdition(state?.history??[],plan,{validated});
 const cutoff=new Date(Date.parse(plan.edition.date+'T00:00:00Z')-config.historyDays.heritage*86400000).toISOString().slice(0,10);
 return {version:1,previous:{date:plan.edition.date,sections:structuredClone(plan.sections),subjectState:structuredClone(plan.subjectState)},history:history.filter(e=>e.date>=cutoff&&e.date<=plan.edition.date)};
}
export function readState(raw){
 if(raw==null)return {version:1,previous:null,history:[]};
 if(raw.version!==1||!Array.isArray(raw.history))throw Error('Invalid MCED state');
 return structuredClone(raw);
}
