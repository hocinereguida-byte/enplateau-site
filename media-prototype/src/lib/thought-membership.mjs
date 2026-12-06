import {admissionCounts,admissionMob,admissionSan} from './corpus-admission.mjs';
// V9.0 — 3E.2a : projection des seules appartenances historiques pensée–recueil.
import {createRelationIndex} from './editorial-relations.mjs';
import {createHistoricalCollectionRegistry} from './collection-registry.mjs';

const inventory='https://docs.google.com/document/d/1-gIxtAp1ZZYo3M2g4VSc3vuudCXjWeptb4irChaG354/edit';
const decision='https://docs.google.com/document/d/15dQLrY1yxFq_wEFXJYb03jj1t4vyWGygmbrtDe60Opo/edit';
const date='2026-12-04';
const version='Registre de clôture V1.0 — 2026-12-04';
const ref=(kind,id)=>({kind,id});
const check=(ok,message)=>{if(!ok)throw new Error('Appartenances V9.0 : '+message);};

/** Projection générique du registre 3D, avec preuve et autorité explicites.
 * 3E.3 réutilise cette même implémentation pour les fixtures ; aucun visa
 * synthétique n'est accepté par la façade historique ci-dessous.
 */
export function createMembershipIndex({registry,proofFor,verifyMembership}){
 check(registry&&typeof registry.all==='function'&&typeof proofFor==='function'&&typeof verifyMembership==='function','registre et autorité explicites requis');
 const nodes=[],relations=[],expected=new Map();
 for(const c of registry.all()){
  nodes.push({...ref('collection',c.collectionId),admission:'non_evaluee',matrixStatus:'non_applicable'});
  for(const p of c.thoughts){
   check(registry.forThought(p.cmsId)===c&&p.collectionId===c.collectionId&&!expected.has(p.cmsId),'appartenance non concordante : '+p.cmsId);
   nodes.push({...ref('thought',p.cmsId),admission:'non_evaluee',matrixStatus:p.angleStatus});
   const proof=proofFor(p,c);
   check(proof&&proof.provenance&&proof.visa,'preuve d’appartenance requise');
   const edge={type:'pensee_recueil',from:ref('thought',p.cmsId),to:ref('collection',c.collectionId),status:'valide',provenance:proof.provenance,visa:proof.visa};
   expected.set(p.cmsId,edge);relations.push(edge);
  }
 }
 return createRelationIndex({nodes,relations,verifyValidatedRelation:(edge,from,to)=>{
  const e=expected.get(from.id),p=registry.thought(from.id),c=registry.get(to.id);
  return !!e&&!!p&&!!c&&edge.type==='pensee_recueil'&&from.kind==='thought'&&to.kind==='collection'&&e.to.id===to.id&&p.collectionId===to.id&&c.thoughtIds.includes(from.id)&&verifyMembership(edge,p,c)===true;
 }});
}

/** Façade historique stricte : mêmes sources, mêmes preuves, mêmes cardinalités.
 * Le visa d'appartenance n'est ni un nouveau visa littéraire, ni matriciel,
 * ni une admission publique.
 */
export function createHistoricalMembershipIndex(config){
 const corpus=config?.corpus;
 check(corpus?.sourceInventory===inventory&&corpus.sourceDecision===decision&&corpus.sourceVersion===version,'références historiques non concordantes');
 const registry=createHistoricalCollectionRegistry(config);
 const proofFor=(p,c)=>{
  const repere=c.collectionId+' / '+p.reference+' / '+p.version+' / '+p.cmsId;
  if([admissionMob,admissionSan].some(a=>a.collectionId===c.collectionId)){const admission=[admissionMob,admissionSan].find(a=>a.collectionId===c.collectionId);const base={reference:admission.source,version:'Recueil définitif figé — '+admission.date.split('-').reverse().join('-'),repere,par:'Direction éditoriale — figeage consigné',date:admission.date};return {provenance:{reference:base.reference,version:base.version,repere:base.repere,nature:'registre_historique',motif:'Appartenance explicite à l’inventaire définitif des 18 pensées.',par:base.par,date:base.date},visa:base};}
  const provenance={reference:inventory,version:'Registre de travail V1.0 — 04-12-2026',repere,nature:'registre_historique',motif:'Appartenance consignée dans le corpus actif et le registre de compatibilité 3D.',par:'Registre historique des sélections collectives',date};
  const visa={reference:decision,version,repere:'§ 1 et 3 — périmètre actif et préservation des sélections historiques ; '+repere,par:'Comité éditorial',date};
  return {provenance,visa};
 };
 const index=createMembershipIndex({registry,proofFor,verifyMembership:(edge,p,c)=>{
  const e=proofFor(p,c);
  return JSON.stringify(edge.provenance)===JSON.stringify(e.provenance)&&JSON.stringify(edge.visa)===JSON.stringify(e.visa);
 }});
 check(registry.all().length===admissionCounts(corpus).collections&&index.all().length===admissionCounts(corpus).thoughts,'couverture historique incomplète');
 return index;
}
