// V9.0 — 3F.2b : index de lecture des seules perspectives candidates historiques.
// Aucun raccordement aux composants publics, aucune décision éditoriale.
import {createHash} from 'node:crypto';
import {createRelationIndex,defineRelation,relationId} from './editorial-relations.mjs';
import {validateAngleRegistry} from './angle-registry.mjs';
import {formatOf,fictionFormats} from './editorial-formats.mjs';

const check=(ok,message)=>{if(!ok)throw new Error('Perspectives candidates V9.0 : '+message);};
const freeze=x=>{if(x&&typeof x==='object'){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};
const ref=(kind,id)=>({kind,id});
const type='article_perspective_secondaire';
const sourceCommit='1e13853df076b01396fe3c1de74cb2118732b792';
const sourceBlob='5ea266cfb349c0a6eb2b2561cb6d1aaafde737b2';
const sourceRef='https://github.com/hocinereguida-byte/enplateau-site/blob/'+sourceCommit+'/content/programmation/rattachements-transversaux.json';
const expectedPerspectives=freeze(['strategie-gouvernance','finance-investissement','droit-regulation','operations-organisation','technologie-innovation','ressources-humaines-competences','energie-ressources','territoires-politiques-publiques']);
const blob=text=>{const b=Buffer.from(text,'utf8');return createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');};

/**
 * Un index candidat n'est ni une liste publique ni un registre de visas.
 * Les états des articles proviennent des autorités matricielles existantes.
 * Une perspective principale est une métadonnée, jamais une arête secondaire.
 * Les relations secteur (3F.2c) ne sont pas projetées ici.
 */
export function createHistoricalPerspectiveIndex({compatibility,angles,articles,perspectives}){
 check(compatibility?.version==='V9.0-3F.2a'&&compatibility.usage==='correspondance_technique_sans_activation'&&Array.isArray(compatibility.relations),'correspondance 3F.2a requise');
 const s=compatibility.source;
 check(s?.pull_request===74&&s.commit===sourceCommit&&s.blob_git===sourceBlob&&s.reference===sourceRef&&typeof s.snapshot_utf8==='string'&&blob(s.snapshot_utf8)===sourceBlob,'source historique divergente');
 const source=JSON.parse(s.snapshot_utf8);
 check(Array.isArray(articles)&&articles.length===35&&new Set(articles.map(a=>a.id)).size===35,'inventaire articles divergent');
 const expected=new Map();
 for(const [i,a] of source.articles.entries())for(const [id,motif] of Object.entries(a.perspectives)){
  const from=ref('article',a.id),to=ref('perspective',id);
  expected.set(relationId(type,from,to),{from,to,motif,repere:'/articles/'+i+'/perspectives/'+id});
 }
 check(expected.size===60,'inventaire historique de perspectives divergent');
 const ids=Object.keys(perspectives?.introductions??{});
 check(ids.length===8&&expectedPerspectives.every(id=>ids.includes(id)),'référentiel des huit perspectives divergent');
 const known=new Set(ids),byArticle=new Map(articles.map(a=>[a.id,a]));
 check(source.articles.length===35&&source.articles.every(a=>byArticle.has(a.id)),'inventaire source non concordant');
 const errors=validateAngleRegistry(angles,articles);
 check(errors.length===0,'registre matriciel divergent : '+errors.join('; '));
 const states=new Map(),nodes=ids.map(id=>({...ref('perspective',id),admission:'non_applicable',matrixStatus:'non_applicable'}));
 for(const a of angles.angles)for(const id of Object.values(a.articles))if(id)states.set(id,{primary:a.perspective_principale,matrixStatus:'valide',angleId:a.id});
 for(const a of angles.rattachements_a_valider)states.set(a.article_id,{primary:a.perspective_principale,matrixStatus:'a_valider',angleId:null});
 check(states.size===33&&[...states.values()].filter(x=>x.matrixStatus==='valide').length===3,'statuts matriciels historiques divergents');
 const owner=new Map();
 for(const a of articles){
  const format=formatOf(a.data),m=states.get(a.id);
  if(format==='regard-croise')check(!m,'regard croisé dans la matrice');
  else check(fictionFormats.includes(format)&&m&&known.has(m.primary)&&a.data.perspective_principale===m.primary,'perspective principale divergente : '+a.id);
  const state=freeze({articleId:a.id,format,primary:m?.primary??null,matrixStatus:m?.matrixStatus??'hors_matrice',angleId:m?.angleId??null});
  owner.set(a.id,state);nodes.push({...ref('article',a.id),format,admission:'non_evaluee',matrixStatus:state.matrixStatus});
 }
 const edges=[],seen=new Set();
 // Seules les 60 lignes de perspective sont consommées. Les 23 cycles restent intacts.
 for(const raw of compatibility.relations.filter(r=>r.type===type)){
  check(raw.status==='candidate'&&raw.visa===null,'promotion ou visa interdit');
  const edge=defineRelation(raw),e=expected.get(edge.id),a=owner.get(edge.from.id);
  check(e&&!seen.has(edge.id)&&a&&fictionFormats.includes(a.format)&&known.has(edge.to.id),'relation inconnue, orpheline ou dupliquée');
  check(edge.to.id!==a.primary,'perspective principale répétée');
  check(raw.sourceTarget?.kind==='perspective'&&raw.sourceTarget.id===e.to.id,'destination historique divergente');
  const p=edge.provenance;
  check(p.reference===sourceRef&&p.version===sourceCommit&&p.repere===e.repere&&p.motif===e.motif&&p.nature==='registre_historique'&&p.date===source.date&&p.par==='Décision direction — campagne de navigation','provenance historique divergente');
  seen.add(edge.id);edges.push(edge);
 }
 check(seen.size===expected.size,'association historique manquante');
 const index=createRelationIndex({nodes,relations:edges});
 return Object.freeze({
  all:index.all,node:index.node,linksFor:index.linksFor,get:index.get,
  articleState:id=>owner.get(id)??null,
  forArticle:id=>index.linksFor(ref('article',id)),
  forPerspective:id=>index.linksFor(ref('perspective',id))
 });
}
