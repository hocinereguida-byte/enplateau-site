// V9.0 — 3G.3c : sélection transversale prospective, sans activation.
// Les index 3A/3F sont les autorités de validation. Le catalogue 3G.2b
// transporte les décisions d'éligibilité 3G.2a. L'audit 3F.3a est documentaire.
import {defineRelation} from './editorial-relations.mjs';
import {ownerCycleFromPublicAlias} from './subject-identity.mjs';
import {createHistoricalEditorialCatalogue} from './editorial-catalogue.mjs';
import {createHistoricalPerspectiveIndex} from './perspective-candidates.mjs';
import {createHistoricalSectorIndex} from './sector-candidates.mjs';
import {createHistoricalMatrixRelationIndex} from './matrix-thought-relations.mjs';
const check=(ok,message)=>{if(!ok)throw new Error('Sélection transversale V9.0 : '+message);};
const freeze=x=>{if(x&&typeof x==='object'){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};
const copy=x=>freeze(structuredClone(x));
const key=r=>JSON.stringify([r.kind,r.id]);
const ref=(kind,id)=>({kind,id});
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const kinds=['article','subject','thought','collection','cycle','perspective','angle'];
const referenceKinds=['cycle','perspective','angle'];
const order=rows=>[...rows].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
// Référentiel reconnu != contenu admis : un secteur, une perspective ou
// un angle peut qualifier une sélection sans devenir un contenu diffusable.
const available=r=>!!r&&(referenceKinds.includes(r.kind)
 ?r.eligibility.identity==='concordante'&&r.eligibility.admission==='non_applicable'&&(r.kind!=='angle'||r.eligibility.matrixStatus==='valide')
 :r.eligibility.eligible===true);
export function createTransversalSelection({catalogue,indexes,documentary=[]}){
 check(typeof catalogue?.get==='function'&&typeof catalogue?.fromPublicCycle==='function'&&Array.isArray(indexes)&&Array.isArray(documentary),'autorités explicites requises');
 const get=r=>catalogue.get(r),edges=new Map(),adj=new Map(),docs=new Map();
 function add(r,l){const k=key(r);if(!adj.has(k))adj.set(k,[]);adj.get(k).push(l);}
 for(const index of indexes){
  check(typeof index?.all==='function'&&typeof index?.linksFor==='function','index relationnel contrôlé requis');
  for(const raw of index.all()){
   const e=defineRelation(raw);
   // Les index mixtes 3E.2c peuvent porter des angles secondaires ; les
   // arêtes propriétaires et complémentaires restent hors de cette sélection.
   if(e.family!=='transversale')continue;
   const a=get(e.from),b=get(e.to);
   check(a&&b&&!edges.has(e.id),'relation orpheline ou dupliquée : '+e.id);
   check(e.type!=='article_cycle_associe'||a.cycle!==b.id,'secteur propriétaire répété');
   check(e.type!=='article_perspective_secondaire'||a.perspectiveId!==b.id,'perspective principale répétée');
   const left=index.linksFor(e.from).find(l=>l.relation.id===e.id),right=index.linksFor(e.to).find(l=>l.relation.id===e.id);
   check(left?.relation===raw&&right?.relation===raw&&equal(e,raw)&&key(left.other)===key(e.to)&&key(right.other)===key(e.from),'réciprocité ou preuve divergente');
   check((left.direction==='directe'&&right.direction==='inverse')||(left.direction==='symetrique'&&right.direction==='symetrique'),'sens de relation divergent');
   edges.set(e.id,raw);
   add(e.from,{id:e.id,relation:raw,direction:left.direction,role:left.role,other:b});
   add(e.to,{id:e.id,relation:raw,direction:right.direction,role:right.role,other:a});
  }
 }
 // Le registre documentaire n'entre jamais dans le filtre d'autorisation.
 // Il est associé par identifiant de relation, sans générer de nouvelle arête.
 for(const d of documentary){
  const e=edges.get(d.relationId);
  check(e&&e.status==='candidate'&&e.visa===null&&d.status===e.status&&d.visa===null&&!docs.has(e.id)&&['concordance','reserve','divergence'].includes(d.qualification),'qualification documentaire divergente');
  check(d.type===e.type&&d.articleId===e.from.id&&equal(d.canonicalTarget,e.to)&&d.originalMotif===e.provenance.motif&&equal(d.sourceProvenance,e.provenance),'preuve documentaire divergente');
  check(d.sourceTarget?.kind===e.to.kind&&(e.to.kind==='cycle'?ownerCycleFromPublicAlias(d.sourceTarget.id)===e.to.id:d.sourceTarget.id===e.to.id),'destination documentaire divergente');
  docs.set(e.id,copy(d));
 }
 function select(r){
  check(r&&kinds.includes(r.kind),'type inconnu');
  const self=get(r);
  const links=available(self)?order((adj.get(key(r))??[]).filter(l=>l.relation.status==='valide'&&l.relation.visa!==null&&available(l.other))).map(l=>({...l,navigable:false})): [];
  return freeze({scope:ref(r.kind,r.id),known:!!self,links,count:links.length,navigable:false});
 }
 function publicCycle(code){
  const c=catalogue.fromPublicCycle(code);
  return c?select(ref('cycle',c.id)):freeze({scope:ref('cycle',code),known:false,links:[],count:0,navigable:false});
 }
 function documentaryFor(r){
  check(r&&kinds.includes(r.kind),'type inconnu');
  if(!get(r))return freeze([]);
  return freeze(order((adj.get(key(r))??[]).filter(l=>docs.has(l.id))).map(l=>({id:l.id,relation:l.relation,direction:l.direction,document:docs.get(l.id),internalOnly:true,navigable:false})));
 }
 function inspectDocumentary(){
  return freeze(order([...docs.entries()].map(([id,document])=>({id,relation:edges.get(id),document,internalOnly:true,navigable:false}))));
 }
 return Object.freeze({select,byPublicCycle:publicCycle,documentaryFor,inspectDocumentary});
}
export function createHistoricalTransversalSelection(config){
 const catalogue=createHistoricalEditorialCatalogue(config);
 const {transversalCompatibility:compatibility,documentaryAudit:audit,documentaryParts:parts,perspectiveRegistry:perspectives}=config;
 check(audit?.version==='V9.0-3F.3a'&&audit.usage==='audit_documentaire_sans_arbitrage'&&audit.pr74Commit===compatibility?.source?.commit&&audit.sourceBlob===compatibility?.source?.blob_git,'manifeste documentaire divergent');
 check(Array.isArray(parts)&&parts.length===2&&new Set(parts.map(p=>p.lot)).size===2,'lots documentaires incomplets');
 const documents=[];
 for(const p of parts){
  check(p.version===audit.version&&p.usage===audit.usage&&p.baselineCommit===audit.baselineCommit&&p.pr74Commit===audit.pr74Commit&&p.sourceBlob===audit.sourceBlob,'lot documentaire divergent');
  for(const k of ['concordance','reserve','divergence']){
   check(Array.isArray(p.groups?.[k])&&p.groups[k].length===p.totals[k]&&p.groups[k].every(d=>d.qualification===k),'qualification de lot divergente');
   documents.push(...p.groups[k]);
  }
 }
 const counts={concordance:77,reserve:6,divergence:0};
 for(const [k,n] of Object.entries(counts))check(audit.totals[k]===n&&documents.filter(d=>d.qualification===k).length===n,'effectif documentaire divergent');
 check(documents.length===83&&compatibility.relations.length===83&&audit.totals.associations===83,'couverture historique divergente');
 const original=new Map(compatibility.relations.map(r=>[r.id,r]));
 check(original.size===83&&documents.every(d=>{const r=original.get(d.relationId);return r&&equal(d.sourceTarget,r.sourceTarget)&&equal(d.canonicalTarget,r.to); }),'correspondance 3F.2a divergente');
 const p=createHistoricalPerspectiveIndex({compatibility,angles:config.angles,articles:config.articles,perspectives});
 const c=createHistoricalSectorIndex({compatibility,angles:config.angles,articles:config.articles,subjects:config.registry,publicCycleCodes:config.cycles.map(c=>c.code)});
 const matrix=createHistoricalMatrixRelationIndex(config);
 const selection=createTransversalSelection({catalogue,indexes:[p,c,matrix],documentary:documents});
 check(selection.inspectDocumentary().length===83,'inventaire documentaire incomplet');
 return selection;
}
