// V9.0 — 3E.2a : projection des seules appartenances historiques pensée–recueil.
import {createRelationIndex} from './editorial-relations.mjs';
import {createHistoricalCollectionRegistry} from './collection-registry.mjs';

const inventory='https://docs.google.com/document/d/1-gIxtAp1ZZYo3M2g4VSc3vuudCXjWeptb4irChaG354/edit';
const decision='https://docs.google.com/document/d/15dQLrY1yxFq_wEFXJYb03jj1t4vyWGygmbrtDe60Opo/edit';
const date='2026-12-04';
const version='Registre de clôture V1.0 — 2026-12-04';
const ref=(kind,id)=>({kind,id});
const check=(ok,message)=>{if(!ok)throw new Error('Appartenances V9.0 : '+message);};

/**
 * Le registre 3D vérifie le corpus, l'export, les identités et les manuscrits.
 * Le visa 3A désigne ici la preuve historique d'appartenance au corpus actif,
 * non un nouveau visa littéraire, matriciel ou de publication.
 * Aucune arête d'article, d'angle, de sujet ou de navigation n'est construite.
 */
export function createHistoricalMembershipIndex(config){
 const corpus=config?.corpus;
 check(corpus?.sourceInventory===inventory&&corpus.sourceDecision===decision&&corpus.sourceVersion===version,'références historiques non concordantes');
 const registry=createHistoricalCollectionRegistry(config);
 const collections=registry.all(),nodes=[],relations=[];
 const expected=new Map();
 for(const c of collections){
  nodes.push({...ref('collection',c.collectionId),admission:'non_evaluee',matrixStatus:'non_applicable'});
  for(const p of c.thoughts){
   check(registry.forThought(p.cmsId)===c&&p.collectionId===c.collectionId&&!expected.has(p.cmsId),'appartenance non concordante : '+p.cmsId);
   nodes.push({...ref('thought',p.cmsId),admission:'non_evaluee',matrixStatus:p.angleStatus});
   const repere=c.collectionId+' / '+p.reference+' / '+p.version+' / '+p.cmsId;
   const provenance={reference:inventory,version:'Registre de travail V1.0 — 04-12-2026',repere,nature:'registre_historique',motif:'Appartenance consignée dans le corpus actif et le registre de compatibilité 3D.',par:'Registre historique des sélections collectives',date};
   const visa={reference:decision,version,repere:'§ 1 et 3 — périmètre actif et préservation des sélections historiques ; '+repere,par:'Comité éditorial',date};
   const edge={type:'pensee_recueil',from:ref('thought',p.cmsId),to:ref('collection',c.collectionId),status:'valide',provenance,visa};
   expected.set(p.cmsId,edge);relations.push(edge);
  }
 }
 check(collections.length===35&&relations.length===674,'couverture historique incomplète');
 const index=createRelationIndex({nodes,relations,verifyValidatedRelation:(edge,from,to)=>{
  const e=expected.get(from.id),p=registry.thought(from.id),c=registry.get(to.id);
  return !!e&&!!p&&!!c&&edge.type==='pensee_recueil'&&from.kind==='thought'&&to.kind==='collection'&&e.to.id===to.id&&p.collectionId===to.id&&c.thoughtIds.includes(from.id)&&JSON.stringify(edge.provenance)===JSON.stringify(e.provenance)&&JSON.stringify(edge.visa)===JSON.stringify(e.visa);
 }});
 return index;
}
