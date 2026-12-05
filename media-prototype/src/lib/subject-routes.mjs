// V9.0 — 2D : contrat prospectif ; aucun effet sur le routage Astro.
import {subjectId,parseSubjectId,conversationId,publicCycleFromOwner,ownerCycleFromPublicAlias} from './subject-identity.mjs';
import {createSubjectResolver} from './subject-resolution.mjs';
const prefix='/media/cycles/';
const check=(ok,message)=>{if(!ok)throw new Error('Routes V9.0 : '+message);};
const freeze=x=>{if(x&&typeof x==='object'){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};
const unique=x=>[...new Set(x)].sort();
const key=s=>subjectId(s.cycle,s.conversation,s.contexte);
const pair=(c,x)=>conversationId(c,x);
export function canonicalSubjectPath(id){
 const p=parseSubjectId(id);
 return prefix+publicCycleFromOwner(p.cycle)+'/conversations/'+p.conversation+'/'+p.contexte+'/';
}
export function legacyContextPath(cycle,contexte){
 pair(cycle,contexte);return prefix+cycle+'/contextes/'+contexte+'/';
}
export function legacyConversationPath(cycle,conversation){
 pair(cycle,conversation);return prefix+cycle+'/conversations/'+conversation+'/';
}
// Ne jamais déduire une conversation du code d'un contexte.
export function classifyLegacyContext(subjects,cycle,contexte){
 pair(cycle,contexte);
 const ids=unique(subjects.filter(s=>s.cycle===cycle&&s.contexte===contexte).map(key));
 return freeze({statut:ids.length===0?'a_instruire':ids.length===1?'correspondance_certaine':'ambigue',subject_ids:ids,destination_proposee:ids.length===1?canonicalSubjectPath(ids[0]):null});
}
// Casse et slash final stricts. Pas d'URL absolue, fragment, query ou décodage implicite.
export function parseCanonicalSubjectPath(path){
 if(typeof path!=='string')return null;
 const m=path.match(/^\/media\/cycles\/([^/]+)\/conversations\/([^/]+)\/([^/]+)\/$/);
 if(!m)return null;
 try{
  const id=subjectId(ownerCycleFromPublicAlias(m[1]),m[2],m[3]);
  return canonicalSubjectPath(id)===path?id:null;
 }catch{return null;}
}
export function createSubjectRouteContract(registry,angles,compatibility){
 const resolver=createSubjectResolver(registry,angles);
 const c=freeze(structuredClone(compatibility));
 check(c.schema===1&&c.version==='V9.0-2D'&&Array.isArray(c.redirections_actives)&&c.redirections_actives.length===0,'contrat ou redirections invalides');
 const subjects=registry.sujets.map(s=>resolver.resolveId(s.id));
 const canonical=new Map(),legacy=new Map();
 // La comparaison insensible à la casse est défensive : aucun chemin distinct
 // ne doit devenir équivalent sur une plateforme qui normaliserait la casse.
 const occupied=new Set();
 const reserve=path=>{
  check(typeof path==='string'&&/^\/media\/(?:[A-Za-z0-9_-]+\/)+$/.test(path),'chemin invalide : '+path);
  const k=path.toLowerCase();check(!occupied.has(k),'collision : '+path);occupied.add(k);
 };
 const addLegacy=row=>{check(row.action==='conserver','action historique interdite');reserve(row.path);legacy.set(row.path,row);};
 check(c.routes_canoniques_proposees.length===subjects.length,'nombre de routes canoniques divergent');
 for(const row of c.routes_canoniques_proposees){
  check(resolver.resolveId(row.subject_id)&&row.path===canonicalSubjectPath(row.subject_id)&&row.statut==='proposee_non_active'&&!canonical.has(row.subject_id),'route canonique divergente');
  reserve(row.path);canonical.set(row.subject_id,row.path);
 }
 const expectedContext=new Map([...subjects,...registry.inventaire_a_instruire].map(s=>[pair(s.cycle,s.contexte),s]));
 check(c.anciennes_routes_contextes.length===expectedContext.size,'inventaire contextuel incomplet');
 for(const row of c.anciennes_routes_contextes){
  const k=pair(row.cycle,row.contexte);
  check(expectedContext.delete(k)&&row.path===legacyContextPath(row.cycle,row.contexte),'route contextuelle divergente');
  const expected=classifyLegacyContext(subjects,row.cycle,row.contexte);
  check(row.statut===expected.statut&&JSON.stringify(row.subject_ids)===JSON.stringify(expected.subject_ids)&&row.destination_proposee===expected.destination_proposee,'correspondance contextuelle divergente');
  addLegacy(row);
 }
 const expectedConversation=new Set(subjects.map(s=>s.conversation_id));
 check(c.anciennes_routes_conversations.length===expectedConversation.size,'inventaire générique incomplet');
 for(const row of c.anciennes_routes_conversations){
  const id=conversationId(row.cycle,row.conversation);
  check(expectedConversation.delete(id)&&row.path===legacyConversationPath(row.cycle,row.conversation)&&row.statut==='regroupement_historique'&&row.destination_proposee===null,'regroupement divergent');
  check(JSON.stringify(row.subject_ids)===JSON.stringify(unique(subjects.filter(s=>s.conversation_id===id).map(s=>s.id))),'membres du regroupement divergents');
  addLegacy(row);
 }
 const expectedSectors=new Set(subjects.map(s=>prefix+publicCycleFromOwner(s.cycle)+'/'));
 check(c.anciennes_routes_secteurs.length===expectedSectors.size,'inventaire sectoriel incomplet');
 for(const row of c.anciennes_routes_secteurs){check(expectedSectors.delete(row.path),'secteur divergent');addLegacy(row);}
 check(c.annuaire_historique.path==='/media/conversations/'&&c.index_secteurs.path==='/media/cycles/','index divergent');
 addLegacy(c.annuaire_historique);addLegacy(c.index_secteurs);
 check(c.alias.length===1&&c.alias[0].proprietaire==='numerique-telecom'&&c.alias[0].public==='numerique'&&c.alias[0].route_secteur===prefix+'numerique/'&&c.alias[0].prefixe_historique===prefix+'numerique-telecom/'&&c.alias[0].action==='conserver'&&c.alias[0].statut==='alias_sectoriel_existant','alias numérique divergent');
 return Object.freeze({
  canonicalPath:id=>canonical.get(id)??null,
  resolveCanonicalPath:path=>{const id=parseCanonicalSubjectPath(path);return id&&canonical.get(id)===path?resolver.resolveId(id):null;},
  legacyRoute:path=>legacy.get(path)??null,
 });
}
