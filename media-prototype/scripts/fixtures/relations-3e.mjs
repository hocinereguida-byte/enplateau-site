// 3E.3 — fixture entièrement synthétique, sans donnée ni URL publique réelle.
import {createCollectionRegistry} from '../../src/lib/collection-registry.mjs';
import {createMembershipIndex} from '../../src/lib/thought-membership.mjs';
import {createSourceArticleIndex} from '../../src/lib/source-article-relations.mjs';
import {createMatrixRelationIndex} from '../../src/lib/matrix-thought-relations.mjs';
export const ref=(kind,id)=>({kind,id});
export const ids=Object.freeze({
 shared:'fixture/article-a',other:'fixture/article-b',extra:'fixture/article-c',
 multi:'recueil-fixture-01',sharedCollection:'recueil-fixture-02',autonomous:'p99901',empty:'recueil-fixture-04',
 p:'p99901',q:'p99902',r:'p99903',s:'p99904',t:'p99905',
 alpha:'p99901',beta:'fixture-angle-b',gamma:'fixture-angle-c'
});
const I=ids;
export const doc=id=>({source_document_url:'https://example.invalid/document/'+id,source_document_version:'fixture-v1',validation_document_url:'https://example.invalid/visa/'+id});
const p=(cmsId,collectionId,articleId,angleId,author='Jean Toksik')=>({cmsId,collectionId,articleId,angleId,angleQuestion:angleId?'Question '+angleId:'Question à instruire',angleStatus:angleId?'valide':'a_regulariser',key:'fixture|'+cmsId,text:'Texte synthétique '+cmsId,author});
const col=(collectionId,sourceArticleIds,thoughtIds,legacyArticleId=null)=>({collectionId,sourceArticleIds,thoughtIds,legacyArticleId,legacyUrl:legacyArticleId?legacyUrl(legacyArticleId):null,source:'https://example.invalid/collection/'+collectionId});
export const legacyUrl=id=>'/media/punchlines/recueils/'+id+'/';
export function inputs(){
 return {
  collections:[col(I.multi,[I.shared,I.other],[I.p,I.q],I.shared),col(I.sharedCollection,[I.shared],[I.r]),col(I.autonomous,[],[I.s,I.t]),col(I.empty,[],[])],
  thoughts:[p(I.p,I.multi,I.shared,I.alpha),p(I.q,I.multi,I.other,null,'Winnie Bouba'),p(I.r,I.sharedCollection,I.shared,null),p(I.s,I.autonomous,null,null),p(I.t,I.autonomous,null,I.beta,'Winnie Bouba')],
  articles:[I.shared,I.other,I.extra].map(id=>({id,data:{...doc(id),format:'entretien'}})),
  angles:[I.alpha,I.beta,I.gamma].map(id=>({id,statut:'valide',question_editoriale:'Question '+id,reference_validation:'https://example.invalid/matrice/'+id}))
 };
}
export function registryFor(data,overrides={}){
 return createCollectionRegistry({collections:data.collections,thoughts:data.thoughts,articleIds:data.articles.map(a=>a.id),signatures:['Jean Toksik','Winnie Bouba'],legacyCollectionUrl:legacyUrl,permanentId:p=>p.cmsId,legacyThoughtUrl:p=>'/media/punchlines/'+p.cmsId+'/',legacyAnchor:p=>p.collectionId===I.multi?'fixture-ambigu':'fixture-'+p.cmsId,...overrides});
}
const proof=(repere,nature)=>{const visa={reference:'https://example.invalid/decision',version:'fixture-v1',repere,par:'Autorité synthétique',date:'2026-12-05'};return {visa,provenance:{...visa,nature,motif:'Motif synthétique '+repere}};};
export const memberProof=(p,c)=>proof('appartenance/'+p.cmsId+'/'+c.collectionId,'registre_historique');
export const matrixProof=(p,a)=>proof('matrice/'+p.cmsId+'/'+a.id,'registre_historique');
const relation=(type,kind,id,targetKind,target,status)=>{
 const e=proof(type+'/'+id+'/'+target,'decision_editoriale');
 return {type,from:ref(kind,id),to:ref(targetKind,target),status,provenance:e.provenance,visa:status==='valide'?e.visa:null};
};
export const articleDecision=(kind,id,target,status='valide')=>({relation:relation(kind==='thought'?'pensee_article':'recueil_article',kind,id,'article',target,status),articleDocument:doc(target)});
export const matrixDecision=(type,id,target,status='valide')=>({relation:relation(type,type.startsWith('pensee')?'thought':'collection',id,'angle',target,status),angleQuestion:'Question '+target,angleVisaReference:'https://example.invalid/matrice/'+target});
export const articleDecisions=()=>[
 articleDecision('thought',I.p,I.other),articleDecision('thought',I.p,I.extra),articleDecision('thought',I.q,I.extra,'candidate'),
 articleDecision('collection',I.multi,I.extra),articleDecision('collection',I.sharedCollection,I.extra,'reserve'),
 articleDecision('collection',I.autonomous,I.shared),articleDecision('collection',I.autonomous,I.other)
];
export const matrixDecisions=()=>[
 matrixDecision('pensee_angle_secondaire',I.p,I.beta),matrixDecision('pensee_angle_secondaire',I.p,I.gamma),
 matrixDecision('pensee_angle_secondaire',I.q,I.beta,'reserve'),matrixDecision('pensee_angle_secondaire',I.s,I.gamma),
 matrixDecision('recueil_angle',I.multi,I.alpha),matrixDecision('recueil_angle_secondaire',I.multi,I.beta),
 matrixDecision('recueil_angle_secondaire',I.multi,I.gamma),matrixDecision('recueil_angle',I.autonomous,I.gamma,'candidate')
];
export function build({data=inputs(),registry=registryFor(data),article=articleDecisions(),matrix=matrixDecisions(),memberOptions={},sourceOptions={},matrixOptions={}}={}){
 const membership=createMembershipIndex({registry,proofFor:memberProof,verifyMembership:(e,p,c)=>e.visa.repere===memberProof(p,c).visa.repere,...memberOptions});
 const sources=createSourceArticleIndex({registry,articles:data.articles,decisions:article,verifyRelationVisa:(e,d,p,a)=>e.to.id===a.id&&e.visa.repere===e.type+'/'+e.from.id+'/'+a.id,...sourceOptions});
 const angles=createMatrixRelationIndex({registry,angles:data.angles,historicalProof:matrixProof,verifyHistorical:(e,p,a)=>e.visa.repere===matrixProof(p,a).visa.repere,decisions:matrix,verifyRelationVisa:(e,p,a)=>e.to.id===a.id&&e.visa.repere===e.type+'/'+e.from.id+'/'+a.id,...matrixOptions});
 return {registry,membership,sources,angles};
}
