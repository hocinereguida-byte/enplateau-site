// 3G.4 — interopérabilité prospective. Tous les objets de cette fixture sont
// synthétiques ; les admissions sont injectées comme sorties de 3G.2a/2b.
// Les véritables politiques et inventaires sont exercés séparément sur le corpus.
import {build,ids as I,inputs,ref} from './relations-3e.mjs';
import {createHistoryDecryptageIndex} from '../../src/lib/history-decryptage-relations.mjs';
import {createRelationIndex} from '../../src/lib/editorial-relations.mjs';
import {createOwnerSelection} from '../../src/lib/owner-selection.mjs';
import {createReadingSelection} from '../../src/lib/reading-selection.mjs';
import {createThoughtCollectionSelection} from '../../src/lib/thought-collection-selection.mjs';
import {createTransversalSelection} from '../../src/lib/transversal-selection.mjs';
import {createDestinationResolver} from '../../src/lib/destination-resolver.mjs';
import {ownerCycleFromPublicAlias} from '../../src/lib/subject-identity.mjs';
const url=x=>'https://example.invalid/'+x;
const angleId='FIX-C1-U1-01';
const data={cycle:'fixture',conversation:'C1',contexte:'U1',unite_programmation:'FIX-C1-U1',perspective_principale:'finance-investissement',reference_angle:angleId,angle:'Question synthétique',published:true};
const makePairArticle=(id,format)=>({id:'fixture/'+id,data:{...data,format:format==='sur-le-terrain'?'chronique':'entretien',traitement_editorial:format,code_editorial:'FIX-'+id,source_document_url:url(id),source_document_version:'TEST-1',validation_document_url:url(id+'-visa')}});
const story=makePairArticle('histoire','sur-le-terrain'),deep=makePairArticle('decryptage','grand-entretien-approfondi');
const angle={...data,id:angleId,statut:'valide',question_editoriale:data.angle,traitement_local:'sur-le-terrain',reference_validation:url('angle-visa'),articles:{terrain:story.id,approfondissement:deep.id}};
const fixture={schema:1,angles:[angle],rattachements_a_valider:[]};
const doc=a=>Object.fromEntries(['source_document_url','source_document_version','validation_document_url'].map(k=>[k,a.data[k]]));
const provenance={reference:url('decision'),version:'TEST-1',repere:'§ 1',nature:'decision_editoriale',motif:'Complémentarité fictive explicitement documentée.',par:'Fixture',date:'2026-12-05'};
const visa={reference:url('relation-visa'),version:'TEST-1',repere:'§ 2',par:'Fixture',date:'2026-12-05'};
const decision={angleId,angleVisaReference:angle.reference_validation,documents:{story:doc(story),decryptage:doc(deep)},relation:{type:'histoire_decryptage',from:ref('article',story.id),to:ref('article',deep.id),status:'valide',provenance,visa}};
const verify=(e,p,a,s,d)=>e.visa.reference===visa.reference&&p.angleVisaReference===a.reference_validation&&s.id===story.id&&d.id===deep.id;
const pairConfig={registry:fixture,articles:[story,deep],decisions:[decision],isAdmitted:d=>d.published===true,verifyRelationVisa:verify};
const pairIndex=overrides=>createHistoryDecryptageIndex({...pairConfig,...overrides});


export const refs=Object.freeze({
 story:ref('article',story.id),deep:ref('article',deep.id),a:ref('article',I.shared),b:ref('article',I.other),extra:ref('article',I.extra),
 p:ref('thought',I.p),q:ref('thought',I.q),s:ref('thought',I.s),multi:ref('collection',I.multi),autonomous:ref('collection',I.autonomous),
 alpha:ref('angle',I.alpha),beta:ref('angle',I.beta),cycle:ref('cycle','fixture'),numeric:ref('cycle','numerique-telecom'),perspective:ref('perspective','finance-investissement'),secondary:ref('perspective','operations-organisation'),subject:ref('subject','fixture|C1|U1')
});
const R=refs,key=r=>JSON.stringify([r.kind,r.id]);
export const testScope=Object.freeze({environment:'preview',indexable:false,baseUrl:'https://example.invalid',revision:'fixture-3g4'});
const legacyAnchor=p=>p.collectionId===I.multi?'fixture-ambigu':'fixture-'+p.cmsId;
const proof=(type,from,to,status='valide')=>{const visa={reference:'https://example.invalid/fixture/visa',version:'TEST-1',repere:type+'/'+from.id+'/'+to.id,par:'Fixture 3G.4',date:'2026-12-05'};return {type,from,to,status,provenance:{...visa,nature:'decision_editoriale',motif:'Relation de test explicite, sans effet public'},visa:status==='valide'?visa:null};};
export function buildInterop({blocked=[],withProof=true,withPair=true,withTransversal=true,environment=testScope}={}){
 const x=build(),sid=R.subject.id,sid2='fixture|C2|U2';
 const state=(kind,id,matrixStatus,allowed=true)=>{
  const reference=['cycle','perspective','angle'].includes(kind),admitted=allowed&&!blocked.includes(key(ref(kind,id)));
  return {identity:'concordante',admission:reference?'non_applicable':admitted?'admise':'non_admise',eligible:!reference&&admitted,matrixStatus,route:{status:'non_evaluee',active:false,path:null}};
 };
 const rows=[],add=(kind,id,fields,matrixStatus='non_applicable',allowed=true)=>{
  rows.push(Object.freeze({...ref(kind,id),identityKey:key(ref(kind,id)),...fields,eligibility:state(kind,id,matrixStatus,allowed)}));
 };
 for(const [id,publicCode] of [['fixture','fixture'],['numerique-telecom','numerique']])add('cycle',id,{publicCode,historicalPath:'/media/cycles/'+publicCode+'/'});
 for(const id of [R.perspective.id,R.secondary.id])add('perspective',id,{historicalPath:'/media/lectures/'+id+'/'});
 for(const [id,conversation,contexte] of [[sid,'C1','U1'],[sid2,'C2','U2']])add('subject',id,{cycle:'fixture',prospectivePath:'/media/cycles/fixture/conversations/'+conversation+'/'+contexte+'/'},'non_applicable',false);
 for(const a of [story,deep])add('article',a.id,{cycle:'fixture',subjectId:sid,perspectiveId:R.perspective.id,format:a===story?'sur-le-terrain':'grand-entretien-approfondi',historicalPath:'/media/articles/'+a.id+'/'},'valide');
 for(const id of [I.shared,I.other,I.extra])add('article',id,{cycle:'fixture',subjectId:sid2,perspectiveId:R.perspective.id,format:'petit-entretien',historicalPath:'/media/articles/'+id+'/'},'a_valider');
 add('angle',angle.id,{subjectId:sid,perspectiveId:R.perspective.id,validationReference:angle.reference_validation},'valide');
 const extraAngles=inputs().angles.map(a=>({...a,cycle:'fixture',conversation:'C2',contexte:'U2',perspective_principale:R.perspective.id,articles:{terrain:null,approfondissement:null}}));
 for(const a of extraAngles)add('angle',a.id,{subjectId:sid2,perspectiveId:R.perspective.id,validationReference:a.reference_validation},'valide');
 for(const c of x.registry.all()){
  add('collection',c.collectionId,{historicalPath:c.legacyUrl,thoughtIds:c.thoughtIds,sourceArticleIds:c.sourceArticleIds},'non_applicable',environment.environment==='preview'&&!environment.indexable&&c.collectionId!==I.empty);
  for(const p of c.thoughts)add('thought',p.cmsId,{collectionId:p.collectionId,sourceArticleId:p.articleId,signature:p.author,historicalPath:'/media/punchlines/'+p.cmsId+'/'},p.angleStatus,environment.environment==='preview'&&!environment.indexable);
 }
 const catalogue={all:kind=>rows.filter(r=>!kind||r.kind===kind),get:r=>rows.find(x=>key(x)===key(r))??null,fromPublicCycle:code=>rows.find(r=>r.kind==='cycle'&&r.publicCode===code)??null,historicalSubjectCorrespondence:()=>null};
 const subjectRow=(id,conversation,contexte,ids)=>({id,cycle:'fixture',conversation,contexte,contributions:ids.map(article_id=>({article_id})),cloture:{statut:'aucune_cloture_enregistree',analysis_id:null}});
 const registry={sujets:[subjectRow(sid,'C1','U1',[story.id,deep.id]),subjectRow(sid2,'C2','U2',[I.shared,I.other,I.extra])]};
 const owners=createOwnerSelection({catalogue,registry,angles:{angles:[angle,...extraAngles]},matrix:x.angles});
 const pairs=pairIndex({decisions:withPair?[decision]:[]});
 const analyses={groups:()=>[],all:()=>[],availableAnalysisForArticle:()=>null,availableContributionsForAnalysis:()=>null};
 const reading=createReadingSelection({catalogue,owners,pairs,analyses});
 const thoughts=createThoughtCollectionSelection({catalogue,membership:x.membership,sources:x.sources,matrix:x.angles,owners});
 const nodes=rows.map(r=>({...ref(r.kind,r.id),format:r.format??null,admission:r.eligibility.admission,matrixStatus:r.eligibility.matrixStatus}));
 const relations=withTransversal?[proof('article_article_transversal',R.story,R.a),proof('article_article_transversal',R.a,R.b),proof('article_perspective_secondaire',R.a,R.secondary),proof('article_cycle_associe',R.a,R.numeric),proof('article_cycle_associe',R.b,R.numeric,'candidate'),proof('pensee_cycle_associe',R.p,R.numeric)]:[];
 const index=createRelationIndex({nodes,relations,verifyValidatedRelation:e=>e.visa.reference==='https://example.invalid/fixture/visa'});
 const transversal=createTransversalSelection({catalogue,indexes:[index,x.angles]});
 const evidence=(identity,path,anchor=null)=>({identity,path,anchor,scope:environment,result:'available',reference:'https://example.invalid/fixture/route-proof',observedAt:'2026-12-05T12:00:00Z'});
 const attestations=withProof?rows.filter(r=>r.historicalPath).map(r=>evidence(ref(r.kind,r.id),r.historicalPath)):[];
 if(withProof){const c=x.registry.get(I.multi);attestations.push(evidence(R.p,c.legacyUrl,I.p));}
 const destinations=createDestinationResolver({catalogue,collections:x.registry,legacyRows:[],legacyAnchor,scope:environment,attestations,verifyAttestation:p=>p.reference==='https://example.invalid/fixture/route-proof',selections:{owners,reading,thoughts,transversal}});
 return {catalogue,owners,reading,thoughts,transversal,destinations,registry:x.registry,pairs,index};
}
