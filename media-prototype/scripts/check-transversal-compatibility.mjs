// 3F.2a : contrôle de correspondance uniquement, aucun contrat de qualification 3F.2b/2c.
import assert from 'node:assert/strict';
import {test} from 'node:test';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {relationId,defineRelation} from '../src/lib/editorial-relations.mjs';
import {ownerCycleFromPublicAlias} from '../src/lib/subject-identity.mjs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const d=JSON.parse(read('content/programmation/compatibilite-rattachements-transversaux-v90.json'));
const source=JSON.parse(d.source.snapshot_utf8);
const subjects=JSON.parse(read('content/rubriques/sujets-contextualises-v90.json'));
const expectedRef='https://github.com/hocinereguida-byte/enplateau-site/blob/1e13853df076b01396fe3c1de74cb2118732b792/content/programmation/rattachements-transversaux.json';
const originalBlob='5ea266cfb349c0a6eb2b2561cb6d1aaafde737b2';
const blob=text=>{const b=Buffer.from(text,'utf8');return createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');};
function originalRows(s){
 return s.articles.flatMap((a,i)=>[['perspectives','perspective','article_perspective_secondaire'],['cycles','cycle','article_cycle_associe']].flatMap(([field,kind,type])=>Object.entries(a[field]).map(([id,motif])=>({type,from:{kind:'article',id:a.id},to:{kind,id},motif,repere:'/articles/'+i+'/'+field+'/'+id}))));
}
test('source PR 74 épinglée, empreinte Git et octets exacts',()=>{
 assert.equal(d.source.pull_request,74);assert.equal(d.source.commit,'1e13853df076b01396fe3c1de74cb2118732b792');assert.equal(d.source.path,'content/programmation/rattachements-transversaux.json');
 assert.equal(d.source.reference,expectedRef);assert.equal(d.source.blob_git,originalBlob);
 assert.equal(Buffer.byteLength(d.source.snapshot_utf8,'utf8'),12599);
 assert.equal(blob(d.source.snapshot_utf8),originalBlob);
 assert.equal(source.schema,1);assert.equal(source.date,'2026-12-01');assert.equal(d.source.date,source.date);
});
test('83 correspondances exactes : 60 perspectives et 23 cycles',()=>{
 const rows=originalRows(source);
 assert.equal(rows.length,83);assert.equal(d.relations.length,83);
 assert.deepEqual(d.counts,{articles:35,article_perspective_secondaire:60,article_cycle_associe:23,total:83});
 for(const type of ['article_perspective_secondaire','article_cycle_associe'])assert.equal(d.relations.filter(r=>r.type===type).length,d.counts[type]);
 assert.deepEqual(d.relations.map(r=>({type:r.type,from:r.from,to:r.sourceTarget,motif:r.provenance.motif,repere:r.provenance.repere})),rows);
});
test('identités permanentes 3A, aucun doublon ni substitution de cible',()=>{
 const ids=new Set();
 for(const r of d.relations){
  assert.equal(r.id,relationId(r.type,r.from,r.to));
  assert(!ids.has(r.id));ids.add(r.id);
  const {sourceTarget,...canonical}=r;
  assert.equal(r.to.kind,sourceTarget.kind);
  assert.equal(r.to.id,sourceTarget.kind==='cycle'?ownerCycleFromPublicAlias(sourceTarget.id):sourceTarget.id);
  assert.deepEqual(defineRelation(canonical),{...canonical,family:'transversale'});
 }
 assert.equal(ids.size,83);
 const aliases=d.relations.filter(r=>r.to.id!==r.sourceTarget.id);
 assert.equal(aliases.length,3);
 assert(aliases.every(r=>r.sourceTarget.id==='numerique'&&r.to.id==='numerique-telecom'&&r.to.kind==='cycle'));
 assert.deepEqual(d.source.alias_mapping,{numerique:'numerique-telecom',authority:'media-prototype/src/lib/subject-identity.mjs#ownerCycleFromPublicAlias'});
});
test('35 articles V9 concordants, deux regards croisés sans association',()=>{
 const ids=subjects.sujets.flatMap(s=>[...s.contributions.map(c=>c.article_id),...(s.cloture.analysis_id?[s.cloture.analysis_id]:[])]);
 const analyses=subjects.sujets.map(s=>s.cloture.analysis_id).filter(Boolean);
 assert.equal(ids.length,35);assert.equal(source.articles.length,35);
 assert.deepEqual(source.articles.map(a=>a.id).sort(),ids.sort());
 assert.equal(analyses.length,2);
 for(const id of analyses){const a=source.articles.find(a=>a.id===id);assert.deepEqual(a.perspectives,{});assert.deepEqual(a.cycles,{});assert(!d.relations.some(r=>r.from.id===id));}
 assert.equal(new Set(d.relations.map(r=>r.from.id)).size,33);
});
test('motifs et provenance exacts, statut candidat et absence de visa',()=>{
 assert.equal(d.source.source_status_field,null);
 for(const a of source.articles)assert(!Object.hasOwn(a,'status')&&!Object.hasOwn(a,'statut'));
 for(const r of d.relations){
  assert.equal(r.status,'candidate');assert.equal(r.visa,null);assert.equal(r.provenance.nature,'registre_historique');
  assert.equal(r.provenance.reference,expectedRef);assert.equal(r.provenance.version,d.source.commit);
  assert.equal(r.provenance.date,source.date);assert(r.provenance.motif.trim());
  const ptr=r.provenance.repere.split('/').slice(1);const original=ptr.reduce((o,k)=>o[k],source);
  assert.equal(original,r.provenance.motif);
 }
});
test('préservation du registre historique et aucune activation',()=>{
 assert.equal(d.usage,'correspondance_technique_sans_activation');
 assert(!fs.existsSync(new URL('../../content/programmation/rattachements-transversaux.json',import.meta.url)));
 assert.equal(d.relations.filter(r=>r.status==='valide'||r.visa!==null).length,0);
 console.log('3F.2a : empreinte source exacte ; 83 candidats, 60 perspectives, 23 cycles, zéro visa et zéro association nouvelle.');
});
