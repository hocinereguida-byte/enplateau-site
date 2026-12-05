// V9.0 — 3F.2c : lecture des seules associations sectorielles candidates.
// Les alias sont résolus exclusivement par 2A ; aucune nouvelle route ni décision.
import {createHash} from 'node:crypto';
import {createRelationIndex,defineRelation,relationId} from './editorial-relations.mjs';
import {ownerCycleFromPublicAlias,publicCycleFromOwner,subjectId} from './subject-identity.mjs';
import {createSubjectResolver} from './subject-resolution.mjs';
import {validateAngleRegistry} from './angle-registry.mjs';
import {formatOf,fictionFormats} from './editorial-formats.mjs';

const check=(ok,message)=>{if(!ok)throw new Error('Secteurs candidats V9.0 : '+message);};
const freeze=x=>{if(x&&typeof x==='object'){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};
const ref=(kind,id)=>({kind,id});
const type='article_cycle_associe';
const sourceCommit='1e13853df076b01396fe3c1de74cb2118732b792';
const sourceBlob='5ea266cfb349c0a6eb2b2561cb6d1aaafde737b2';
const sourceRef='https://github.com/hocinereguida-byte/enplateau-site/blob/'+sourceCommit+'/content/programmation/rattachements-transversaux.json';
const expectedPublicCycles=freeze(["immobilier","industrie","agriculture","energie","eau-ressources","mobilites","commerce","tourisme","services-entreprises","banque-financement","sante","social-medicosocial","education-formation","emploi-travail","ess","action-publique","culture-medias","numerique","recherche-innovation","internationalisation"]);
const blob=text=>{const b=Buffer.from(text,'utf8');return createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');};

/** Un secteur associé est une relation de navigation candidate, jamais un
 * changement de propriétaire, de sujet, de matrice ou d'admission.
 * Le référentiel public des 20 secteurs est injecté explicitement. Les
 * perspectives 3F.2b ne sont pas projetées dans cet index.
 */
export function createHistoricalSectorIndex({compatibility,angles,articles,subjects,publicCycleCodes}){
 check(compatibility?.version==='V9.0-3F.2a'&&compatibility.usage==='correspondance_technique_sans_activation'&&Array.isArray(compatibility.relations),'correspondance 3F.2a requise');
 const s=compatibility.source;
 check(s?.pull_request===74&&s.commit===sourceCommit&&s.blob_git===sourceBlob&&s.reference===sourceRef&&typeof s.snapshot_utf8==='string'&&blob(s.snapshot_utf8)===sourceBlob,'source historique divergente');
 check(s.alias_mapping?.numerique==='numerique-telecom'&&s.alias_mapping.authority==='media-prototype/src/lib/subject-identity.mjs#ownerCycleFromPublicAlias','correspondance alias divergente');
 const source=JSON.parse(s.snapshot_utf8);
 check(Array.isArray(publicCycleCodes)&&publicCycleCodes.length===20&&new Set(publicCycleCodes).size===20&&expectedPublicCycles.every(id=>publicCycleCodes.includes(id)),'référentiel des vingt secteurs divergent');
 const canonical=publicCycleCodes.map(ownerCycleFromPublicAlias),known=new Set(canonical);
 check(known.size===20&&canonical.every(id=>ownerCycleFromPublicAlias(publicCycleFromOwner(id))===id),'collision de secteurs canoniques');
 check(Array.isArray(articles)&&articles.length===35&&new Set(articles.map(a=>a.id)).size===35,'inventaire articles divergent');
 const byArticle=new Map(articles.map(a=>[a.id,a]));
 check(source.articles.length===35&&source.articles.every(a=>byArticle.has(a.id)),'inventaire source non concordant');
 const expected=new Map();
 for(const [i,a] of source.articles.entries())for(const [id,motif] of Object.entries(a.cycles)){
  const from=ref('article',a.id),to=ref('cycle',ownerCycleFromPublicAlias(id)),key=relationId(type,from,to);
  check(!expected.has(key)&&known.has(to.id),'collision historique de destination');
  expected.set(key,{from,to,sourceTarget:ref('cycle',id),motif,repere:'/articles/'+i+'/cycles/'+id});
 }
 check(expected.size===23,'inventaire historique de secteurs divergent');
 const errors=validateAngleRegistry(angles,articles);
 check(errors.length===0,'registre matriciel divergent : '+errors.join('; '));
 const resolver=createSubjectResolver(subjects,angles);
 const nodes=canonical.map(id=>({...ref('cycle',id),admission:'non_applicable',matrixStatus:'non_applicable'})),owners=new Map();
 for(const a of articles){
  const x=resolver.inspectArticle(a),format=formatOf(a.data);
  check(x.membership==='concordant'&&x.documentMatches&&x.formatMatches&&x.subjectId===x.registeredSubjectId&&['valide','a_valider','hors_matrice'].includes(x.matrixStatus),'sujet ou document propriétaire divergent : '+a.id);
  const cycle=x.subject.cycle;
  check(known.has(cycle)&&cycle===a.data.cycle&&a.id.split('/')[0]===cycle&&x.subjectId===subjectId(cycle,a.data.conversation,a.data.contexte),'secteur propriétaire divergent : '+a.id);
  owners.set(a.id,freeze({articleId:a.id,format,ownerCycle:cycle,publicOwnerCycle:publicCycleFromOwner(cycle),subjectId:x.subjectId,matrixStatus:x.matrixStatus,admission:x.admission}));
  nodes.push({...ref('article',a.id),format,admission:x.admission,matrixStatus:x.matrixStatus});
 }
 check([...owners.values()].filter(x=>x.matrixStatus==='valide').length===3&&[...owners.values()].filter(x=>x.matrixStatus==='a_valider').length===30&&[...owners.values()].filter(x=>x.matrixStatus==='hors_matrice').length===2,'statuts matriciels historiques divergents');
 const edges=[],seen=new Set(),historical=new Map();
 for(const raw of compatibility.relations.filter(r=>r.type===type)){
  check(raw.status==='candidate'&&raw.visa===null,'promotion ou visa interdit');
  const edge=defineRelation(raw),e=expected.get(edge.id),a=owners.get(edge.from.id);
  check(e&&!seen.has(edge.id)&&a&&fictionFormats.includes(a.format)&&known.has(edge.to.id),'relation inconnue, orpheline ou dupliquée');
  check(edge.to.id!==a.ownerCycle,'secteur propriétaire répété');
  check(raw.sourceTarget?.kind==='cycle'&&raw.sourceTarget.id===e.sourceTarget.id&&ownerCycleFromPublicAlias(raw.sourceTarget.id)===edge.to.id,'destination historique divergente');
  const p=edge.provenance;
  check(p.reference===sourceRef&&p.version===sourceCommit&&p.repere===e.repere&&p.motif===e.motif&&p.nature==='registre_historique'&&p.date===source.date&&p.par==='Décision direction — campagne de navigation','provenance historique divergente');
  seen.add(edge.id);edges.push(edge);historical.set(edge.id,freeze({...e.sourceTarget}));
 }
 check(seen.size===expected.size,'association historique manquante');
 const index=createRelationIndex({nodes,relations:edges});
 return Object.freeze({
  all:index.all,node:index.node,linksFor:index.linksFor,get:index.get,
  articleState:id=>owners.get(id)??null,
  historicalTarget:id=>historical.get(id)??null,
  forArticle:id=>index.linksFor(ref('article',id)),
  // Les deux entrées sont explicites ; aucun nœud supplémentaire pour l'alias.
  forSector:ownerId=>index.linksFor(ref('cycle',ownerId)),
  forPublicSector:publicId=>index.linksFor(ref('cycle',ownerCycleFromPublicAlias(publicId)))
 });
}
