import fs from 'node:fs';
import assert from 'node:assert/strict';
const json=p=>JSON.parse(fs.readFileSync('../'+p,'utf8'));
const r=json('content/rubriques/sujets-contextualises-v90.json'),c=json('content/rubriques/compatibilite-routes-sujets-v90.json'),p=json('content/punchlines/corpus-actif-674.json');
const read=route=>fs.readFileSync('dist'+route+'index.html','utf8');
const ids=(s,name)=>[...s.matchAll(new RegExp(name+'="([^"]+)"','g'))].map(m=>m[1]);
const unique=xs=>assert.equal(xs.length,new Set(xs).size);
const sorted=xs=>[...xs].sort();
const expected=s=>[...s.contributions.map(x=>x.article_id),...(s.cloture.analysis_id?[s.cloture.analysis_id]:[])];
const catalogue=read('/media/conversations/'),subjects=ids(catalogue,'data-subject-id');
assert.deepEqual(sorted(subjects),sorted(r.sujets.map(s=>s.id)));unique(subjects);
assert.equal(subjects.length,25);
for(const s of r.sujets){
 const generic=c.anciennes_routes_conversations.find(x=>x.subject_ids.includes(s.id)),context=c.anciennes_routes_contextes.find(x=>x.subject_ids.includes(s.id));
 const page=read(generic.path);
 assert(catalogue.includes('href="'+generic.path+'#ctx-'+s.contexte+'"'));
 assert(page.includes('id="ctx-'+s.contexte+'"'));assert(page.includes('data-v9-conversation-subject="'+s.id+'"'));
 const cp=read(context.path);assert(cp.includes('data-v9-context-subject="'+s.id+'"'));
 assert.deepEqual(sorted(ids(cp,'data-context-article')),sorted(context.subject_ids.flatMap(id=>expected(r.sujets.find(s=>s.id===id)))));
 assert.equal(ids(cp,'data-context-collection').length,context.subject_ids.flatMap(id=>expected(r.sujets.find(s=>s.id===id))).length);
 assert(!fs.existsSync('dist'+c.routes_canoniques_proposees.find(x=>x.subject_id===s.id).path+'index.html'));
}
for(const row of c.anciennes_routes_conversations){const h=read(row.path);assert.deepEqual(sorted(ids(h,'data-subject-article')),sorted(row.subject_ids.flatMap(id=>expected(r.sujets.find(s=>s.id===id)))));unique(ids(h,'data-subject-recueil'));}
let sectorArticles=0,sectorSubjects=0,sectorCollections=0;
for(const row of c.anciennes_routes_secteurs){const h=read(row.path),code=row.path.split('/')[3],cycle=code==='numerique'?'numerique-telecom':code;const owners=r.sujets.filter(s=>s.cycle===cycle);
 assert.deepEqual(sorted(ids(h,'data-v9-sector-subject')),sorted(owners.map(s=>s.id)));assert.deepEqual(sorted(ids(h,'data-cycle-article')),sorted(owners.flatMap(expected)));
 unique(ids(h,'data-cycle-collection'));sectorArticles+=ids(h,'data-cycle-article').length;sectorSubjects+=ids(h,'data-v9-sector-subject').length;sectorCollections+=ids(h,'data-cycle-collection').length;
}
assert.deepEqual([sectorArticles,sectorSubjects,sectorCollections],[35,25,35]);
assert.equal(p.items.length,674);
console.log('Paquet 4 : 20 secteurs, 25 sujets contextualisés, 35 publications, 35 recueils historiques, 25 routes prospectives inactives ; correspondances et ancres exactes.');
