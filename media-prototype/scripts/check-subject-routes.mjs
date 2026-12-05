import assert from 'node:assert/strict';
import {test} from 'node:test';
import fs from 'node:fs';
import {canonicalSubjectPath,parseCanonicalSubjectPath,legacyContextPath,legacyConversationPath,classifyLegacyContext,createSubjectRouteContract} from '../src/lib/subject-routes.mjs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const json=p=>JSON.parse(read(p));
const r=json('content/rubriques/sujets-contextualises-v90.json');
const a=json('content/programmation/angles.json');
const c=json('content/rubriques/compatibilite-routes-sujets-v90.json');
const contract=createSubjectRouteContract(r,a,c);
test('25 routes prospectives uniques, réversibles et distinctes des identifiants',()=>{
 const paths=r.sujets.map(s=>contract.canonicalPath(s.id));
 assert.equal(paths.length,25);assert.equal(new Set(paths).size,25);
 for(const s of r.sujets){const p=contract.canonicalPath(s.id);assert.equal(p,canonicalSubjectPath(s.id));assert.equal(parseCanonicalSubjectPath(p),s.id);assert.equal(contract.resolveCanonicalPath(p).id,s.id);}
 assert.equal(contract.canonicalPath('industrie|C2|CST'),null);
 assert.equal(contract.resolveCanonicalPath('/media/cycles/industrie/conversations/C2/CST/'),null);
});
test('35 contextes historiques : 25 correspondances certaines et 10 non attribuées',()=>{
 assert.equal(c.anciennes_routes_contextes.length,35);
 assert.equal(c.anciennes_routes_contextes.filter(x=>x.statut==='correspondance_certaine').length,25);
 assert.equal(c.anciennes_routes_contextes.filter(x=>x.statut==='a_instruire').length,10);
 for(const x of c.anciennes_routes_contextes){
  assert.equal(x.path,legacyContextPath(x.cycle,x.contexte));assert.equal(contract.legacyRoute(x.path).action,'conserver');
  if(x.statut==='a_instruire'){assert.deepEqual(x.subject_ids,[]);assert.equal(x.destination_proposee,null);}
  else assert.equal(contract.resolveCanonicalPath(x.destination_proposee).id,x.subject_ids[0]);
 }
});
test('22 regroupements génériques préservés, aucune redirection même si un seul sujet',()=>{
 assert.equal(c.anciennes_routes_conversations.length,22);
 for(const x of c.anciennes_routes_conversations){assert.equal(x.path,legacyConversationPath(x.cycle,x.conversation));assert.equal(x.destination_proposee,null);assert.equal(x.action,'conserver');}
 assert.equal(contract.legacyRoute(legacyConversationPath('agriculture','C1')).subject_ids.length,3);
 assert.equal(contract.legacyRoute(legacyConversationPath('culture-medias','C5')).subject_ids.length,2);
});
test('ambiguïté future simulée : contexte partagé par deux conversations',()=>{
 const fixture=[{cycle:'industrie',conversation:'C1',contexte:'CST'},{cycle:'industrie',conversation:'C2',contexte:'CST'},{cycle:'immobilier',conversation:'C1',contexte:'CST'}];
 assert.deepEqual(classifyLegacyContext(fixture,'industrie','CST'),{statut:'ambigue',subject_ids:['industrie|C1|CST','industrie|C2|CST'],destination_proposee:null});
});
test('alias numérique : identité propriétaire, nouvelles routes publiques, anciennes routes intactes',()=>{
 const id='numerique-telecom|C4|C4-U1',p='/media/cycles/numerique/conversations/C4/C4-U1/';
 assert.equal(contract.canonicalPath(id),p);assert.equal(parseCanonicalSubjectPath(p),id);
 assert.equal(contract.legacyRoute('/media/cycles/numerique-telecom/contextes/C4-U1/').destination_proposee,p);
 assert.equal(contract.legacyRoute('/media/cycles/numerique-telecom/conversations/C4/').destination_proposee,null);
 assert.equal(contract.legacyRoute('/media/cycles/numerique/').action,'conserver');
 assert.equal(contract.legacyRoute('/media/cycles/numerique-telecom/'),null);
 assert.equal(parseCanonicalSubjectPath('/media/cycles/numerique-telecom/conversations/C4/C4-U1/'),null);
});
test('pas de normalisation silencieuse ni de chemin dangereux',()=>{
 const p='/media/cycles/industrie/conversations/C1/CST/';
 for(const x of [null,p.slice(0,-1),p+'?x=1',p+'#a','https://example.com'+p,p.replace('CST','%43ST'),p.replace('CST','..'),p.replace('CST','CST\n'),p.replace('CST','CST|U1'),p.replace('CST','cst')]){
  assert.equal(contract.resolveCanonicalPath(x),null);
 }
});
test('inventaire exact des secteurs et contextes du code Astro historique',()=>{
 const e=read('media-prototype/src/lib/editorial.ts');
 const sectors=JSON.parse(e.match(/export const cycleCatalogue = (\[[\s\S]*?\n\]) as const;/)[1]);
 const contexts=Function('return '+e.match(/export const contexts:[\s\S]*? = (\{[\s\S]*?\n\});/)[1])();
 assert.deepEqual(c.anciennes_routes_secteurs.map(x=>x.path).sort(),sectors.map(x=>'/media/cycles/'+x.code+'/').sort());
 assert.deepEqual(c.anciennes_routes_contextes.map(x=>x.path).sort(),Object.entries(contexts).flatMap(([cycle,g])=>Object.keys(g).map(x=>legacyContextPath(cycle,x))).sort());
 const old=json('content/rubriques/dossiers-publics-v88.json');
 assert.deepEqual(c.anciennes_routes_conversations.map(x=>x.path).sort(),[...new Set(old.contributions.map(x=>legacyConversationPath(x.cycle,x.conversation)))].sort());
 assert.equal(c.annuaire_historique.path,'/media/conversations/');assert.equal(c.index_secteurs.path,'/media/cycles/');
 assert.equal(c.redirections_actives.length,0);
});
test('collision, fausse correspondance, redirection ou route manquante bloquent le contrat',()=>{
 const clone=()=>structuredClone(c);
 let x=clone();x.routes_canoniques_proposees[1].path=x.routes_canoniques_proposees[0].path;assert.throws(()=>createSubjectRouteContract(r,a,x));
 x=clone();x.anciennes_routes_contextes.find(y=>y.statut==='a_instruire').destination_proposee=x.routes_canoniques_proposees[0].path;assert.throws(()=>createSubjectRouteContract(r,a,x));
 x=clone();x.anciennes_routes_conversations[0].action='rediriger';assert.throws(()=>createSubjectRouteContract(r,a,x));
 x=clone();x.anciennes_routes_contextes.pop();assert.throws(()=>createSubjectRouteContract(r,a,x));
 x=clone();x.redirections_actives.push({from:'/a/',to:'/b/'});assert.throws(()=>createSubjectRouteContract(r,a,x));
});
