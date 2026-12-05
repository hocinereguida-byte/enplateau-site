import assert from 'node:assert/strict';
import {test,after} from 'node:test';
import fs from 'node:fs';
import {parse} from 'yaml';
import {createServer} from 'vite';
import {createSubjectCatalogue,presentationState} from '../src/lib/subject-selection.mjs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const json=p=>JSON.parse(read(p));
const r=json('content/rubriques/sujets-contextualises-v90.json');
const a=json('content/programmation/angles.json');
const c=json('content/rubriques/compatibilite-routes-sujets-v90.json');
const ids=r.sujets.flatMap(s=>[...s.contributions.map(x=>x.article_id),...(s.cloture.analysis_id?[s.cloture.analysis_id]:[])]);
const articles=ids.map(id=>({id,data:parse(read('content/articles/'+id+'.md').match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)[1])}));
// Charger la véritable façade TypeScript et les politiques existantes via Vite SSR,
// sans build Astro, sans navigateur et sans recopier la logique d'admission.
const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,watch:null},appType:'custom'});
after(()=>server.close());
const {selectContextualSubjects}=await server.ssrLoadModule('/src/lib/subject-catalogue.ts');
const {isPublic,validClassification}=await server.ssrLoadModule('/src/lib/editorial.ts');
const now=new Date('2026-12-05T12:00:00+01:00');
const select=xs=>selectContextualSubjects(xs,now);
const find=(result,id)=>result.identifiedSubjects.find(s=>s.id===id);
const decisions=result=>result.identifiedSubjects.flatMap(s=>s.decisions);
const known=articles.find(x=>x.id==='industrie/ind-c1-cst-01-brouillon');
const grand=articles.find(x=>x.id==='industrie/ind-c4-rss-04-philippe-lardelaguere');
const analysis=articles.find(x=>x.id==='industrie/ind-c1-cst-regard-croise-01-brouillon');
const policy={isAdmitted:d=>isPublic(d,now),hasValidClassification:validClassification};
const fixtureSelect=registry=>createSubjectCatalogue(registry,a,c,policy);
test('politiques réelles : 25 sujets, 35 publications admises, aucun visa de présentation V9.0',()=>{
 const result=select(articles);
 assert.equal(articles.length,35);
 assert(articles.every(x=>isPublic(x.data,now)&&validClassification(x.data)));
 assert.equal(result.identifiedSubjects.length,25);
 assert.equal(result.subjectsWithAdmittedContent.length,25);
 assert.equal(result.subjectsReadyForPresentation.length,0);
 assert.equal(result.unassignedContextCount,10);
 assert.equal(decisions(result).filter(x=>x.selected).length,35);
 assert.equal(decisions(result).filter(x=>x.selected&&x.matrixStatus==='a_valider').length,30);
 assert.equal(decisions(result).filter(x=>x.selected&&x.matrixStatus==='valide').length,3);
 assert.equal(decisions(result).filter(x=>x.selected&&x.matrixStatus==='hors_matrice').length,2);
 assert(result.identifiedSubjects.every(s=>s.routeActive===false&&s.question===null&&s.chapo===null));
 console.log('2E : 25 sujets avec contenu admis ; 33 fictions, 2 analyses ; 0 présentation V9.0 validée.');
});
test('admission réelle refusée pour retrait, date future, résumé vide ou Décryptage non autorisé',()=>{
 for(const a of [{...known,data:{...known.data,published:false}},{...known,data:{...known.data,publication_date:'2099-01-01T12:00:00+01:00'}},{...known,data:{...known.data,summary:''}},{...grand,data:{...grand.data,autorisation_publication:'non_autorisee'}}]){
  const d=decisions(select([a])).find(x=>x.articleId===a.id);
  assert(!d.selected);assert(d.reasons.includes('admission_non_etablie'));assert.equal(d.membership,'concordant');
 }
});
test('aucune admission par proximité ou appartenance à un autre triplet',()=>{
 const wrong={...known,data:{...known.data,conversation:'C4',contexte:'RSS'}};
 const unknown={...known,id:'fixture/inconnu'};
 const result=select([wrong,unknown]);
 assert.equal(result.subjectsWithAdmittedContent.length,0);
 assert.deepEqual(result.diagnostics,[{articleId:unknown.id,reason:'article_non_reference'}]);
 assert(decisions(result).find(x=>x.articleId===known.id).reasons.includes('appartenance_non_concordante'));
});
test('version, référence, perspective ou format divergent ne sont pas sélectionnés',()=>{
 for(const data of [{...known.data,source_document_version:'V999'},{...known.data,validation_document_url:'https://example.invalid/visa'},{...known.data,perspective_principale:'inconnue'},{...known.data,format:'regard-croise'}]){
  const d=decisions(select([{...known,data}])).find(x=>x.articleId===known.id);
  assert(!d.selected);assert(d.reasons.some(x=>['document_non_concordant','matrice_non_concordante','format_non_concordant'].includes(x)));
 }
});
test('seules les analyses autorisées sont retenues, sans nouvelle clôture ni promotion matricielle',()=>{
 const res=select([analysis,{...analysis,id:'fixture/analyse'}]);
 assert.equal(res.subjectsWithAdmittedContent.length,1);
 const s=find(res,'industrie|C1|CST');
 assert.deepEqual(s.admittedAnalysisIds,[analysis.id]);assert.deepEqual(s.admittedFictionIds,[]);
 assert.equal(s.closureStatus,'cloture_historique_confirmee');
 assert.equal(res.identifiedSubjects.filter(s=>s.closureStatus==='cloture_historique_confirmee').length,2);
 assert.equal(res.subjectsReadyForPresentation.length,0);
});
test('présentation explicite indépendante du contenu et des reformulations historiques',()=>{
 const clone=structuredClone(r),s=clone.sujets.find(x=>x.id==='industrie|C1|CST');
 s.question_contextualisee='Question de test uniquement ?';s.chapo_editorial_valide='Chapô de test uniquement.';
 assert.equal(presentationState(s).ready,false);
 s.statut_presentation_v90='valide';
 assert.equal(presentationState(s).ready,true);
 const f=fixtureSelect(clone);
 assert.equal(f([]).subjectsReadyForPresentation.length,0);
 const result=f([known]);assert.equal(result.subjectsReadyForPresentation.length,1);
 assert.equal(result.subjectsReadyForPresentation[0].routeActive,false);
 s.chapo_editorial_valide=' ';assert.equal(presentationState(s).ready,false);
});
test('inventaire vide, sélection déterministe, aucun lien transversal et entrées inchangées',()=>{
 const snapshot=JSON.stringify(articles),empty=select([]);
 assert.equal(empty.identifiedSubjects.length,25);assert.equal(empty.subjectsWithAdmittedContent.length,0);assert.equal(empty.unassignedContextCount,10);
 const result=select(articles);
 assert.deepEqual(result,select([...articles].reverse()));
 assert.equal(JSON.stringify(articles),snapshot);
 assert(Object.isFrozen(result));assert(Object.isFrozen(result.identifiedSubjects[0]));
 assert(result.identifiedSubjects.every(s=>!('relations' in s)&&!('transversal' in s)));
 assert.equal(find(result,'numerique-telecom|C4|C4-U1').prospectivePath,'/media/cycles/numerique/conversations/C4/C4-U1/');
});
test('doublon ou politique manquante bloquent la sélection',()=>{
 assert.throws(()=>select([known,known]),/dupliqué/);
 assert.throws(()=>select([{id:'',data:{}}]),TypeError);
 assert.throws(()=>createSubjectCatalogue(r,a,c),TypeError);
});
