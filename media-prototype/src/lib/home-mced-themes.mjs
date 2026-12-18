// Relations must be explicitly editorially approved; never infer from keywords.
export function thematicCandidates(eligible,maturity,relations=[],previousState){
 const states=['nouvelle','en-cours','finalisee'];
 const start=(states.indexOf(previousState)+1)%3;
 const order=states.slice(start).concat(states.slice(0,start));
 const subjects=maturity.conversations.flatMap(c=>eligible.filter(a=>['cycle','conversation','contexte'].every(k=>a.data[k]===c[k])).map(a=>({id:a.id,state:c.state}))).sort((a,b)=>order.indexOf(a.state)-order.indexOf(b.state));
 const byId=new Map(eligible.map(a=>[a.id,a]));
 const pairs=relations.filter(r=>r.approved===true&&typeof r.title==='string'&&r.title.trim()&&typeof r.rationale==='string'&&r.rationale.trim()&&Array.isArray(r.ids)&&r.ids.length===2&&r.ids.every(id=>byId.has(id))&&byId.get(r.ids[0]).data.cycle!==byId.get(r.ids[1]).data.cycle);
 return {subjects,pairs};
}
