import fs from 'node:fs';
import assert from 'node:assert/strict';
import {reviewedGrandInterviewDialogues} from '../src/lib/grand-interview-dialogue.mjs';
const id="culture-medias/cul-c5-u2-fin-01-caroline-guicheton", spec=reviewedGrandInterviewDialogues[id];
const html=fs.readFileSync(process.argv[2],'utf8');
const body=fs.readFileSync('../content/articles/'+id+'.md','utf8').match(/^---\n[\s\S]*?\n---\n\n([\s\S]*)$/)[1].trim().split(/\n\n+/);
const decode=s=>s.replace(/&#(x[0-9a-f]+|\d+);/gi,(_,v)=>String.fromCodePoint(v[0].toLowerCase()==='x'?parseInt(v.slice(1),16):Number(v))).replace(/&apos;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&nbsp;/g,'\u00a0').replace(/&amp;/g,'&');
const plain=s=>decode(s.replace(/<[^>]*>/g,'')).trim();
const story=html.match(/<article\b[^>]*data-article-id="[^"]+"[^>]*>([\s\S]*?)<\/article>/i)?.[1];
assert(story);
assert.deepEqual([...story.matchAll(/<(p|h2)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m=>(m[1]==='h2'?'## ':'')+plain(m[2])),body);
const expected=[],continuations=[];
for(const [start,seq] of Object.entries(spec.groups))for(let j=0;j<seq.length;j++){const v=seq[j],i=Number(start)+j;if(v==='C')continuations.push(i);else expected.push([i,spec.names[v],v===spec.journalist?'question':'answer'])}
assert.deepEqual([...story.matchAll(/<div class="interview-turn interview-(question|answer)" data-grand-turn="(\d+)"><span class="interview-speaker">([\s\S]*?)<\/span>/g)].map(m=>[Number(m[2]),plain(m[3]),m[1]]),expected);
assert.deepEqual([...story.matchAll(/data-grand-continuation="(\d+)"/g)].map(m=>Number(m[1])),continuations);
assert(html.includes('name="robots" content="noindex,nofollow"')&&html.includes('data-editorial-format="grand-entretien-approfondi"')&&!html.includes('ANNEXE INTERNE'));
assert.equal([...html.matchAll(/<nav class="analysis-toc"[^>]*>([\s\S]*?)<\/nav>/g)][0][1].match(/href="#/g).length,8);
console.log('Caroline V2.5 : texte et 242 attributions, 3 continuations, 8 intertitres vérifiés sur Cloudflare.');
