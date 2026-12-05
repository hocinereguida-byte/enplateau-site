// 3F.3b — outil de composition réservé aux tests. Aucun index public ni activation.
import assert from 'node:assert/strict';
import {createRelationIndex,defineRelation} from '../../src/lib/editorial-relations.mjs';
import {ownerCycleFromPublicAlias} from '../../src/lib/subject-identity.mjs';
import {build,ids,ref} from './relations-3e.mjs';
export const I=ids;
export const T=Object.freeze({p:'article_perspective_secondaire',c:'article_cycle_associe'});
export const key=r=>JSON.stringify([r.kind,r.id]);
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
/** Les arêtes validées ont déjà été contrôlées par leurs contrats respectifs.
 * La composition ne valide pas de nouveaux visas. 3E.2b ne renseigne pas
 * la matrice des articles (non_etabli) ; les deux index 3F sont autorités
 * pour cet état dans cette recette, jamais l'association elle-même.
 */
export function compose({indexes,explicit=[],extraNodes=[],extraRefs=[]}){
 const nodes=new Map(),edges=[],verified=new Map();
 const merge=n=>{
  if(!n)return;
  const k=key(n),old=nodes.get(k);
  if(!old){nodes.set(k,n);return;}
  assert.equal(old.format,n.format);assert.equal(old.admission,n.admission);
  if(old.matrixStatus===n.matrixStatus)return;
  assert.equal(n.kind,'article','conflit de matrice hors article');
  assert(old.matrixStatus==='non_etabli'||n.matrixStatus==='non_etabli','conflit matriciel entre autorités');
  if(old.matrixStatus==='non_etabli')nodes.set(k,n);
 };
 for(const n of extraNodes)merge(n);
 for(const index of indexes){
  const rs=index.allAssociations?index.allAssociations():index.all();
  for(const e of rs){edges.push(e);if(e.status==='valide')verified.set(e.id,e);}
  for(const r of [...extraRefs,...rs.flatMap(e=>[e.from,e.to])])merge(index.node(r));
 }
 for(const e of explicit)edges.push(e);
 return createRelationIndex({nodes:[...nodes.values()],relations:edges,verifyValidatedRelation:e=>verified.has(e.id)&&equal(e,verified.get(e.id))});
}
const perspective=id=>ref('perspective',id),cycle=id=>ref('cycle',ownerCycleFromPublicAlias(id)),article=id=>ref('article',id);
export const P=Object.freeze(['finance-investissement','operations-organisation']);
export const C=Object.freeze(['numerique','industrie']);
export const candidate=(type,from,to,status='candidate')=>defineRelation({type,from,to,status,provenance:{reference:'https://example.invalid/fixture-3f',version:'fixture-v1',repere:type+'/'+from.id+'/'+to.id,nature:'qualification_candidate',motif:'Rapprochement synthétique sans effet réel',par:'Fixture 3F.3b',date:'2026-12-05'},visa:null});
export const transversals=()=>[
 candidate(T.p,article(I.shared),perspective(P[0])),
 candidate(T.p,article(I.shared),perspective(P[1])),
 candidate(T.c,article(I.shared),cycle(C[0])),
 candidate(T.c,article(I.shared),cycle(C[1])),
 candidate(T.p,article(I.other),perspective(P[0])),
 candidate(T.c,article(I.other),cycle(C[0]))
];
export function synthetic({explicit=transversals(),articleDecisions,matrixDecisions}={}){
 const x=build({...(articleDecisions!==undefined?{article:articleDecisions}:{}),...(matrixDecisions!==undefined?{matrix:matrixDecisions}:{})});
 const extraNodes=[...P.map(perspective),...C.map(cycle)].map(r=>({...r,format:null,admission:'non_applicable',matrixStatus:'non_applicable'}));
 const extraRefs=[...x.registry.all().flatMap(c=>[ref('collection',c.collectionId),...c.thoughts.map(p=>ref('thought',p.cmsId))]),...[I.shared,I.other,I.extra].map(article)];
 const combined=compose({indexes:[x.membership,x.sources,x.angles],explicit,extraNodes,extraRefs});
 const qualification=new Map(explicit.map((e,i)=>[e.id,i===1?'reserve':'concordance']));
 return {...x,combined,qualification,extraNodes,extraRefs};
}
