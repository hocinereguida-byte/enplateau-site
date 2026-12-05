// V9.0 — 3G.3b. Sélection prospective ; aucune création de relation ou route.
// Les index 3E contrôlés sont les autorités relationnelles ; le catalogue 3G
// est l'autorité d'identité et d'éligibilité. La provenance reste documentaire.
import {createHistoricalEditorialCatalogue} from './editorial-catalogue.mjs';
import {createHistoricalMembershipIndex} from './thought-membership.mjs';
import {createHistoricalSourceArticleIndex} from './source-article-relations.mjs';
import {createHistoricalMatrixRelationIndex} from './matrix-thought-relations.mjs';
import {createOwnerSelection} from './owner-selection.mjs';
const check=(ok,message)=>{if(!ok)throw new Error('Sélection pensées V9.0 : '+message);};
const freeze=x=>{if(x&&typeof x==='object'){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};
const ref=(kind,id)=>({kind,id});
const key=r=>JSON.stringify([r.kind,r.id]);
const eligible=x=>x?.eligibility.eligible===true;
const kinds=['thought','collection','article','angle'];
const order=rows=>[...rows].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
export function createThoughtCollectionSelection({catalogue,membership,sources,matrix,owners}){
 check(typeof catalogue?.get==='function'&&typeof catalogue?.all==='function'&&typeof membership?.all==='function'&&typeof membership?.linksFor==='function'&&typeof sources?.allSources==='function'&&typeof sources?.allAssociations==='function'&&typeof sources?.associationsFor==='function'&&typeof matrix?.all==='function'&&typeof matrix?.linksFor==='function','autorités contrôlées requises');
 const get=r=>catalogue.get(r),known=r=>{const x=get(r);check(x,'référence inconnue : '+key(r));return x;};
 const belongs=new Map(),provenance=new Map(),expected=new Set();
 const pkey=(kind,id,articleId)=>JSON.stringify([kind,id,articleId]);
 for(const p of catalogue.all('thought'))if(p.sourceArticleId!==null)expected.add(pkey('thought',p.id,p.sourceArticleId));
 for(const c of catalogue.all('collection'))for(const id of c.sourceArticleIds)expected.add(pkey('collection',c.id,id));
 for(const e of membership.all()){
  const p=known(e.from),c=known(e.to);
  check(e.type==='pensee_recueil'&&e.status==='valide'&&e.visa&&p.kind==='thought'&&c.kind==='collection'&&p.collectionId===c.id&&c.thoughtIds.includes(p.id)&&!belongs.has(p.id),'appartenance divergente');
  belongs.set(p.id,e);
 }
 for(const p of catalogue.all('thought'))check(belongs.has(p.id),'appartenance manquante');
 for(const c of catalogue.all('collection'))check(new Set(c.thoughtIds).size===c.thoughtIds.length&&c.thoughtIds.every(id=>belongs.get(id)?.to.id===c.id),'inventaire de recueil divergent');
 for(const s of sources.allSources()){
  const k=pkey(s.kind,s.id,s.articleId),o=known(ref(s.kind,s.id));known(ref('article',s.articleId));
  check(s.nature==='provenance_source'&&expected.has(k)&&!provenance.has(k)&&s.collectionId===(o.kind==='thought'?o.collectionId:o.id),'provenance divergente');provenance.set(k,s);
 }
 check(provenance.size===expected.size,'provenance manquante');
 const ownerAngles=new Map();
 function verify(index,rows,types,links){
  const seen=new Set();
  for(const e of rows){
   const from=known(e.from),to=known(e.to);
   check(types.includes(e.type)&&!seen.has(e.id),'relation hors périmètre ou dupliquée');seen.add(e.id);
   const a=links(e.from).find(l=>l.relation.id===e.id),b=links(e.to).find(l=>l.relation.id===e.id);
   check(a?.relation===e&&b?.relation===e&&a.direction==='directe'&&b.direction==='inverse','réciprocité divergente');
   if(to.kind==='angle'){
    check(to.eligibility.matrixStatus==='valide','angle non validé');
    if(e.type==='pensee_angle'&&e.status==='valide'){
     check(from.eligibility.matrixStatus==='valide'&&!ownerAngles.has(from.id),'angle propriétaire divergent');ownerAngles.set(from.id,to.id);
    }
   }
  }
 }
 verify(membership,membership.all(),['pensee_recueil'],r=>membership.linksFor(r));
 verify(sources,sources.allAssociations(),['pensee_article','recueil_article'],r=>sources.associationsFor(r));
 verify(matrix,matrix.all(),['pensee_angle','recueil_angle','pensee_angle_secondaire','recueil_angle_secondaire'],r=>matrix.linksFor(r));
 for(const p of catalogue.all('thought'))check(ownerAngles.has(p.id)===(p.eligibility.matrixStatus==='valide'),'état matriciel divergent');
 // Un angle est un référentiel validé (admission non applicable), pas un
 // contenu diffusable. Les contenus aux extrémités restent soumis à 3G.2a.
 function links(r,raw){
  const self=get(r);if(!self)return freeze([]);
  const available=x=>x.kind==='angle'?x.eligibility.matrixStatus==='valide':eligible(x);
  if(!available(self))return freeze([]);
  return freeze(order(raw.filter(l=>l.relation.status==='valide'&&l.relation.visa&&available(known(l.other))).map(l=>({id:l.relation.id,relation:l.relation,direction:l.direction,role:l.role,content:known(l.other),navigable:false}))));
 }
 const associations=r=>links(r,sources.associationsFor(r));
 const matrixLinks=r=>links(r,matrix.linksFor(r));
 const memberLinks=r=>links(r,membership.linksFor(r));
 const split=ls=>({owner:ls.filter(l=>['pensee_angle','recueil_angle'].includes(l.relation.type)),secondary:ls.filter(l=>['pensee_angle_secondaire','recueil_angle_secondaire'].includes(l.relation.type))});
 function byThought(id){
  const r=ref('thought',id),p=get(r),m=memberLinks(r);
  return freeze({known:!!p,thought:eligible(p)?p:null,collection:m[0]??null,articleAssociations:associations(r),matrix:split(matrixLinks(r)),navigable:false});
 }
 function byCollection(id){
  const r=ref('collection',id),c=get(r),m=memberLinks(r);
  // Respecter l'ordre éditorial du recueil, même si certaines pensées sont retirées.
  const selected=new Map(m.map(l=>[l.content.id,l]));
  return freeze({known:!!c,collection:eligible(c)?c:null,members:c?c.thoughtIds.flatMap(id=>selected.has(id)?[selected.get(id)]:[]):[],identifiedCount:c?.thoughtIds.length??0,articleAssociations:associations(r),matrix:split(matrixLinks(r)),navigable:false});
 }
 function byArticle(id){
  const r=ref('article',id),a=get(r),ls=associations(r);
  return freeze({known:!!a,article:eligible(a)?a:null,thoughts:ls.filter(l=>l.content.kind==='thought'),collections:ls.filter(l=>l.content.kind==='collection'),navigable:false});
 }
 function byAngle(id){
  const r=ref('angle',id),a=get(r),m=split(matrixLinks(r));
  if(owners&&a){
   const o=owners.byAngle(id);
   for(const kind of ['thought','collection']){
    const ids=m.owner.filter(l=>l.content.kind===kind).map(l=>l.content.id).sort();
    const expected=o[kind==='thought'?'thoughts':'collections'].map(x=>x.id).sort();
    check(JSON.stringify(ids)===JSON.stringify(expected),'sélection propriétaire 3G.2c divergente');
   }
  }
  return freeze({known:!!a,angle:a??null,owner:m.owner,secondary:m.secondary,navigable:false});
 }
 // Consultation documentaire distincte : pas de contenus sélectionnés,
 // pas de lien navigable et aucune conversion en association.
 function inspectProvenance(r){
  check(r&&['thought','collection','article'].includes(r.kind),'type de provenance inconnu');
  if(!get(r))return freeze([]);
  const rows=r.kind==='article'?sources.sourcesOfArticle(r.id):sources.sourcesFor(r.kind,r.id);
  return freeze(rows.map(s=>({reference:s,nature:'provenance_source',association:false,navigable:false})));
 }
 function library({signature}={}){
  const all=catalogue.all('thought'),selected=all.filter(p=>eligible(p)&&(signature===undefined||p.signature===signature));
  return freeze({thoughts:order(selected),collections:order(catalogue.all('collection').filter(c=>eligible(c)&&(signature===undefined||selected.some(p=>p.collectionId===c.id)))),navigable:false});
 }
 return Object.freeze({byThought,byCollection,byArticle,byAngle,inspectProvenance,library});
}
export function createHistoricalThoughtCollectionSelection(config){
 const catalogue=createHistoricalEditorialCatalogue(config),matrix=createHistoricalMatrixRelationIndex(config);
 const owners=createOwnerSelection({catalogue,registry:config.registry,angles:config.angles,matrix});
 return createThoughtCollectionSelection({catalogue,membership:createHistoricalMembershipIndex(config),sources:createHistoricalSourceArticleIndex(config),matrix,owners});
}
