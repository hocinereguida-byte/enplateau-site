import assert from 'node:assert/strict';
import {test,after} from 'node:test';
import fs from 'node:fs';
import {parse} from 'yaml';
import {createServer} from 'vite';
import {createSubjectAnalysisIndex} from '../src/lib/subject-analysis-relations.mjs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const json=p=>JSON.parse(read(p));
const registry=json('content/rubriques/sujets-contextualises-v90.json');
const angles=json('content/programmation/angles.json');
const compatibility=json('content/rubriques/compatibilite-routes-sujets-v90.json');
const dossiers=json('content/rubriques/dossiers-publics-v88.json');
const ids=registry.sujets.flatMap(s=>[...s.contributions.map(c=>c.article_id),...(s.cloture.analysis_id?[s.cloture.analysis_id]:[])]);
const articles=ids.map(id=>({id,data:parse(read('content/articles/'+id+'.md').match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)[1])}));
const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,watch:null},appType:'custom'});
after(()=>server.close());
const {isPublic,validClassification}=await server.ssrLoadModule('/src/lib/editorial.ts');
const now=new Date('2026-12-05T12:00:00+01:00');
const policy={isAdmitted:d=>isPublic(d,now),hasValidClassification:validClassification};
const config={registry,angles,compatibility,dossiers,articles,policy};
const create=overrides=>createSubjectAnalysisIndex({...config,...overrides});
const ind='industrie|C1|CST',imm='immobilier|C1|territoire-reconversion';
const rc='industrie/ind-c1-cst-regard-croise-01-brouillon',otherRc='immobilier/imm-c1-rc-regard-01';
const story='industrie/ind-c1-cst-01-brouillon';
const deep='industrie/ind-c4-rss-04-philippe-lardelaguere';
const change=(id,fields)=>articles.map(a=>a.id===id?{...a,data:{...a.data,...fields}}:a);
const ref=(kind,id)=>({kind,id});
test('deux clôtures exactes, dix histoires, douze relations propriétaires historiques projetées',()=>{
 const x=create();assert.equal(x.groups().length,2);assert.equal(x.all().length,12);
 assert.deepEqual(x.groups().map(g=>g.subjectId).sort(),[imm,ind]);
 for(const [sid,id] of [[ind,rc],[imm,otherRc]]){
  const g=x.forSubject(sid);assert.equal(g.analysisId,id);assert.equal(g.storyIds.length,5);assert.equal(g.registeredDecryptageIds.length,0);
  assert.equal(g.closureStatus,'cloture_historique_confirmee');assert(g.analysisAvailable);assert.equal(g.routeActive,false);assert.equal(g.presentationReady,false);
  assert.equal(x.availableContributionsForAnalysis(id).storyIds.length,5);
 }
 assert.equal(x.all().filter(e=>e.type==='analyse_sujet').length,2);
 assert.equal(x.all().filter(e=>e.type==='fiction_sujet').length,10);
 assert(x.all().every(e=>e.family==='proprietaire'));
 console.log('3C : 2 clôtures historiques, 10 histoires contributrices, 12 relations propriétaires projetées, 0 nouveau binôme.');
});
test('réciprocité par le sujet, jamais une arête directe RC-histoire',()=>{
 const x=create();
 for(const g of x.groups()){
  const inverse=x.linksFor(ref('subject',g.subjectId));assert.equal(inverse.length,6);
  for(const id of [g.analysisId,...g.storyIds]){
   const forward=x.linksFor(ref('article',id));assert.equal(forward.length,1);assert.equal(forward[0].other.id,g.subjectId);
   assert.equal(forward[0].relation,inverse.find(l=>l.other.id===id).relation);
   assert.equal(forward[0].direction,'directe');
   if(id!==g.analysisId)assert.deepEqual(x.availableAnalysisForArticle(id),{analysisId:g.analysisId,subjectId:g.subjectId});
  }
 }
 assert.equal(x.availableAnalysisForArticle(rc),null);
 assert(x.all().every(e=>e.to.kind==='subject'));
});
test('sources, versions et statuts matriciels indépendants',()=>{
 const x=create();
 for(const e of x.all()){
  assert.equal(e.status,'valide');assert(e.provenance.reference.includes('4ac39bc'));
  const link=x.linksFor(e.from)[0];
  if(e.type==='analyse_sujet'){assert.equal(link.self.matrixStatus,'hors_matrice');assert.equal(e.visa.date,'2026-12-02');assert(e.provenance.repere.includes(e.to.id));}
  else {assert.equal(link.self.matrixStatus,'a_valider');assert.equal(e.provenance.nature,'registre_historique');assert(e.visa.reference.endsWith('/47474402089'));assert(e.visa.par.includes('technique'));}
 }
 for(const g of x.groups()){assert.equal(g.contributionDocuments.length,5);assert(g.closureDocument.source_document_version);}
});
test('retrait du Regard croisé : clôture et propriété conservées, accès suspendus',()=>{
 const x=create({articles:change(rc,{published:false})});
 assert.equal(x.all().length,12);assert.equal(x.forSubject(ind).analysisAvailable,false);
 assert.equal(x.forSubject(ind).closureStatus,'cloture_historique_confirmee');
 assert.equal(x.availableAnalysisForArticle(story),null);assert.equal(x.availableContributionsForAnalysis(rc),null);
 assert.equal(x.availableContributionsForAnalysis(otherRc).storyIds.length,5);
});
test('retrait d’une histoire : autres contributions admises, aucune disparition historique',()=>{
 const x=create({articles:change(story,{published:false})});
 assert.equal(x.forSubject(ind).storyIds.length,5);assert.equal(x.availableContributionsForAnalysis(rc).storyIds.length,4);
 assert(!x.availableContributionsForAnalysis(rc).storyIds.includes(story));assert.equal(x.availableAnalysisForArticle(story),null);
 assert.equal(x.linksFor(ref('article',story))[0].self.admission,'non_admise');
 assert.equal(x.linksFor(ref('article',story))[0].self.matrixStatus,'a_valider');
});
test('classification indépendante : relation historique intacte, contenu non sélectionné',()=>{
 const x=create({policy:{...policy,hasValidClassification:d=>d.code_editorial!=='IND-C1-CST-01'&&validClassification(d)}});
 assert.equal(x.all().length,12);assert.equal(x.availableAnalysisForArticle(story),null);
 assert.equal(x.availableContributionsForAnalysis(rc).storyIds.length,4);
});
test('triplet, référence documentaire ou format divergent bloquent la projection',()=>{
 assert.throws(()=>create({articles:change(rc,{contexte:'RSS'})}));
 assert.throws(()=>create({articles:change(story,{conversation:'C4'})}));
 assert.throws(()=>create({articles:change(story,{source_document_version:'V999'})}),/documentaire divergente/);
 assert.throws(()=>create({articles:change(rc,{validation_document_url:'https://example.invalid/visa'})}),/documentaire divergente/);
 assert.throws(()=>create({articles:change(rc,{format:'chronique'})}));
});
test('fausse clôture, provenance altérée, absence ou doublon refusés',()=>{
 let r=structuredClone(registry);r.sujets.find(s=>s.id===ind).cloture.analysis_id=deep;assert.throws(()=>create({registry:r}));
 r=structuredClone(registry);r.sujets.find(s=>s.id===ind).cloture.date_arbitrage='2026-12-03';assert.throws(()=>create({registry:r}),/provenance de clôture/);
 let d=structuredClone(dossiers);d.contributions[20].contexte='RSS';assert.throws(()=>create({dossiers:d}),/provenance historique/);
 assert.throws(()=>create({articles:articles.filter(a=>a.id!==rc)}));
 assert.throws(()=>create({articles:[...articles,articles[0]]}));
});
test('aucune extension à la conversation, au secteur ou à un Décryptage voisin',()=>{
 const x=create();assert.equal(x.forSubject('industrie|C4|RSS'),null);
 assert.equal(x.forArticle(deep),null);assert.equal(x.availableAnalysisForArticle(deep),null);
 assert.equal(x.availableContributionsForAnalysis(story),null);
 assert(x.groups().every(g=>x.availableContributionsForAnalysis(g.analysisId).decryptagePairs.length===0));
 assert.throws(()=>x.forSubject('industrie|C1'));
 assert.throws(()=>create({decisions:[{angleId:'IND-C4-RSS-04'}]}),/sans paire exacte/);
});
test('lecture déterministe et immutable, aucune modification du corpus',()=>{
 const before=JSON.stringify(config);const x=create(),y=create({articles:[...articles].reverse()});
 assert.deepEqual(x.groups(),y.groups());assert.deepEqual(x.all(),y.all());assert.equal(JSON.stringify(config),before);
 assert(Object.isFrozen(x.groups()[0].storyIds));assert(Object.isFrozen(x.all()[0].provenance));
 assert.throws(()=>x.groups()[0].storyIds.push(deep),TypeError);
 assert.equal(registry.sujets.length,25);assert.equal(registry.inventaire_a_instruire.length,10);
});
