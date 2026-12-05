import fs from 'node:fs';
import {allocateContextualThoughts} from '../../src/lib/contextual-thought-exposure.mjs';
import {planHomeV9} from '../../src/lib/home-edition-v9.mjs';
import {finalManuscripts} from '../../src/lib/home-final-manuscripts.mjs';
import YAML from 'yaml';
const json=p=>JSON.parse(fs.readFileSync(new URL('../../../'+p,import.meta.url),'utf8'));
// Script is run from media-prototype; resolve the repository root explicitly.
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');
export function historicalHomeFixture(articles){
 const root=p=>fs.readFileSync(new URL('../../../'+p,import.meta.url),'utf8');
 const registry=JSON.parse(root('content/rubriques/sujets-contextualises-v90.json'));
 const corpus=JSON.parse(root('content/punchlines/preprod.json')).items;
 const ids=JSON.parse(read('src/lib/punchline-identities.ts').match(/permanentIds: Record<string,string> = (\{[\s\S]*?\});/)[1]);
 const all=registry.sujets.flatMap(s=>[...s.contributions.map(c=>c.article_id),...(s.cloture.analysis_id?[s.cloture.analysis_id]:[])]);
 const data=articles??all.map(id=>{const text=root('content/articles/'+id+'.md').replace(/\r\n/g,'\n');const m=text.match(/^---\n([\s\S]*?)\n---\n\n([\s\S]*)$/);return {id,data:YAML.parse(m[1]),body:m[2]};});
 const subjects=registry.sujets.map(s=>{const sourceIds=[...s.contributions.map(c=>c.article_id),...(s.cloture.analysis_id?[s.cloture.analysis_id]:[])];return {id:s.id,cycle:s.cycle,publicCycle:s.cycle==='numerique-telecom'?'numerique':s.cycle,conversation:s.conversation,items:sourceIds.map(id=>({id})),quotes:corpus.filter(p=>sourceIds.includes(p.articleId))};});
 const exposure=allocateContextualThoughts(subjects,p=>ids[p.key]);
 const plan=planHomeV9(data,corpus,subjects,[...exposure.values()]);
 return {plan,corpus,ids,subjects,exposure,data};
}
