// 3F.3a — vérification des preuves documentaires, pas de validation éditoriale.
import assert from 'node:assert/strict';
import {test} from 'node:test';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {parse} from 'yaml';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'),json=p=>JSON.parse(read(p));
const audit=json('docs/audit-rattachements-transversaux-v90-3f3a.json'),parts=audit.parts.map(json),compat=json('content/programmation/compatibilite-rattachements-transversaux-v90.json'),subjects=json('content/rubriques/sujets-contextualises-v90.json');
const groups=Object.fromEntries(['concordance','reserve','divergence'].map(k=>[k,parts.flatMap(p=>p.groups[k])])),rows=Object.values(groups).flat(),byId=new Map(compat.relations.map(r=>[r.id,r]));
const blob=text=>{const b=Buffer.from(text,'utf8');return createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');};
test('83 fiches uniques, 33 manuscrits, catégories documentaires séparées',()=>{
 assert.equal(rows.length,83);assert.equal(new Set(rows.map(r=>r.relationId)).size,83);assert.equal(new Set(rows.map(r=>r.articleId)).size,33);
 for(const p of parts){assert.deepEqual(Object.keys(p.groups),['concordance','reserve','divergence']);assert.equal(p.baselineCommit,audit.baselineCommit);assert.equal(p.pr74Commit,audit.pr74Commit);assert.equal(p.sourceBlob,audit.sourceBlob);for(const [k,v] of Object.entries(p.groups))assert.equal(p.totals[k],v.length);}
 for(const [k,v] of Object.entries(groups)){assert.equal(audit.totals[k],v.length);assert(v.every(r=>r.qualification===k));}
 assert.equal(rows.filter(r=>r.type==='article_perspective_secondaire').length,60);assert.equal(rows.filter(r=>r.type==='article_cycle_associe').length,23);
 assert.deepEqual([...byId.keys()].sort(),rows.map(r=>r.relationId).sort());
});
test('motifs, destinations, identifiants, provenance et statut strictement préservés',()=>{
 for(const r of rows){const o=byId.get(r.relationId);assert.equal(r.type,o.type);assert.equal(r.articleId,o.from.id);assert.equal(r.originalMotif,o.provenance.motif);assert.deepEqual(r.sourceProvenance,o.provenance);assert.deepEqual(r.sourceTarget,o.sourceTarget);assert.deepEqual(r.canonicalTarget,o.to);assert.equal(r.status,'candidate');assert.equal(o.status,'candidate');assert.equal(r.visa,null);assert.equal(o.visa,null);}
 assert.equal(audit.usage,'audit_documentaire_sans_arbitrage');
});
test('empreintes des 33 manuscrits et versions exactes, concordance PR74',()=>{
 const docs=new Map(subjects.sujets.flatMap(s=>s.contributions.map(c=>[c.article_id,{subjectId:s.id,...c.document}])));
 assert.equal(docs.size,33);
 for(const r of rows){const d=docs.get(r.articleId),m=r.manuscript;assert.equal(m.path,d.fichier);assert.equal(m.subjectId,d.subjectId);assert.equal(m.version,d.source_document_version);assert.equal(m.document,d.source_document_url);assert.equal(m.blob_git,d.blob_git);assert.equal(m.pr74_blob_git,m.blob_git);
 const raw=read(m.path);assert.equal(blob(raw),m.blob_git);assert.equal(parse(raw.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)[1]).source_document_version,m.version);}
});
test('chaque justification individuelle renvoie à des passages exacts',()=>{
 for(const r of rows){const lines=read(r.manuscript.path).replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/,'').split('\n').filter(l=>l.trim());assert(r.justification.length>=45);assert(r.evidence.length>=2);assert.equal(new Set(r.evidence.map(e=>e.paragraph)).size,r.evidence.length);for(const e of r.evidence)assert.equal(lines[e.paragraph-1],e.excerpt);}
});
test('référentiels historiques et provenance PR74 non modifiés',()=>{
 assert.equal(audit.pr74Commit,compat.source.commit);assert.equal(audit.sourceBlob,compat.source.blob_git);
 for(const r of audit.references)assert.equal(blob(read(r.path)),r.blob_git);
 assert.equal(blob(compat.source.snapshot_utf8),audit.sourceBlob);
});
test('aucune promotion, aucun nouvel angle ni ajout de rapprochement',()=>{
 assert(rows.every(r=>r.status==='candidate'&&r.visa===null));assert.equal(compat.relations.length,83);
 assert(rows.every(r=>r.sourceTarget.kind==='cycle'||r.sourceTarget.kind==='perspective'));
 console.log('3F.3a : '+JSON.stringify(audit.totals)+' ; preuves textuelles exactes, aucune promotion.');
});
