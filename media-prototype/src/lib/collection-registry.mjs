import {allEditorialAdmissions} from './editorial-admissions.mjs';
import {admissionCounts,admissionMob} from './corpus-admission.mjs';
// V9.0 — 3D : identité stable des recueils, sans relation éditoriale nouvelle.
import {createRelationIndex,relationId} from './editorial-relations.mjs';
import {createSubjectResolver} from './subject-resolution.mjs';
import {createSubjectRouteContract} from './subject-routes.mjs';

const check=(ok,message)=>{if(!ok)throw new Error('Recueils V9.0 : '+message);};
const freeze=x=>{if(x&&typeof x==='object'){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};
const ref=(kind,id)=>({kind,id});
const nonEmpty=x=>typeof x==='string'&&x.trim().length>0;
const https=x=>{try{const u=new URL(x);return typeof x==='string'&&u.protocol==='https:'&&u.hostname&&!u.username&&!u.password;}catch{return false;}};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const signaturesExpected=freeze(['Jean Toksik','Oscar Sansfroid','Lola Genzed','Thierry Chmonfils','Emma Santhune','Winnie Bouba']);
const excluded=freeze(['R17-ES-P02','R08-OS-R07','R17-WB-WB02']);
const coexistences=freeze(['R14-OS-C05','R15-LG-P03','R07-JT-C10','R17-ES-R10']);
const unique=x=>new Set(x).size===x.length;
const articleRefValid=(collectionId,id)=>{relationId('recueil_article',ref('collection',collectionId),ref('article',id));};

/**
 * Le registre est indexé exclusivement par collectionId. Une source d'article
 * n'est ni une identité de recueil, ni un visa d'association complémentaire.
 * Une URL historique ne peut exister que si explicitement consignée.
 * Les futurs recueils peuvent avoir zéro, une ou plusieurs sources et
 * plusieurs recueils peuvent référencer le même article.
 */
export function createCollectionRegistry({collections,thoughts,articleIds,signatures,legacyCollectionUrl,permanentId,legacyThoughtUrl,legacyAnchor}){
 check([collections,thoughts,articleIds,signatures].every(Array.isArray),'inventaires requis');
 check([legacyCollectionUrl,permanentId,legacyThoughtUrl,legacyAnchor].every(x=>typeof x==='function'),'fonctions historiques explicites requises');
 check(unique(articleIds)&&unique(signatures)&&signatures.every(nonEmpty),'articles ou signatures dupliqués');
 const rows=freeze(structuredClone(collections)),items=freeze(structuredClone(thoughts)),known=new Set(articleIds),authors=new Set(signatures);
 // Réutiliser la syntaxe des identités 3A, sans construire d'arêtes (3E).
 createRelationIndex({nodes:[...rows.map(c=>({...ref('collection',c.collectionId),admission:'non_evaluee',matrixStatus:'non_applicable'})),...items.map(t=>({...ref('thought',t.cmsId),admission:'non_evaluee',matrixStatus:t.angleStatus}))],relations:[]});
 const byId=new Map(),byLegacyId=new Map(),byLegacyUrl=new Map(),bySource=new Map(),byThought=new Map(),byKey=new Set(),byThoughtUrl=new Map(),entries=new Map(),occupied=new Set();
 const reserve=path=>{check(nonEmpty(path)&&path.startsWith('/media/punchlines/')&&path.endsWith('/')&&!/[?#%\\\s]/.test(path),'URL historique invalide');const k=path.toLowerCase();check(!occupied.has(k),'collision d’URL : '+path);occupied.add(k);};
 for(const c of rows){
  check(!byId.has(c.collectionId)&&Array.isArray(c.sourceArticleIds)&&unique(c.sourceArticleIds)&&Array.isArray(c.thoughtIds)&&unique(c.thoughtIds)&&https(c.source),'identité, sources ou pensées de recueil invalides');
  check(c.sourceArticleIds.every(id=>known.has(id)),'article source inconnu : '+c.collectionId);
  for(const id of c.sourceArticleIds){articleRefValid(c.collectionId,id);if(!bySource.has(id))bySource.set(id,[]);bySource.get(id).push(c.collectionId);}
  if(c.legacyArticleId===null){
   check(c.legacyUrl===null,'URL sans identité historique explicite');
  }else{
   check(c.sourceArticleIds.includes(c.legacyArticleId)&&!byLegacyId.has(c.legacyArticleId)&&c.legacyUrl===legacyCollectionUrl(c.legacyArticleId),'correspondance historique divergente ou dupliquée');
   reserve(c.legacyUrl);byLegacyId.set(c.legacyArticleId,c.collectionId);byLegacyUrl.set(c.legacyUrl,c.collectionId);
  }
  byId.set(c.collectionId,c);entries.set(c.collectionId,[]);
 }
 for(const p of items){
  const c=byId.get(p.collectionId);
  check(c&&c.thoughtIds.includes(p.cmsId),'pensée sans recueil concordant : '+p.cmsId);
  check(!byThought.has(p.cmsId)&&nonEmpty(p.key)&&!byKey.has(p.key)&&nonEmpty(p.text)&&authors.has(p.author),'pensée dupliquée, texte ou signature invalide');
  check(p.articleId===null||c.sourceArticleIds.includes(p.articleId)&&known.has(p.articleId),'source de pensée divergente : '+p.cmsId);
  check(permanentId(p)===p.cmsId,'identifiant permanent divergent : '+p.cmsId);
  const url=legacyThoughtUrl(p);
  check(url==='/media/punchlines/'+p.cmsId+'/','permalien de pensée divergent');reserve(url);
  byThought.set(p.cmsId,p);byKey.add(p.key);byThoughtUrl.set(url,p.cmsId);entries.get(c.collectionId).push(p);
 }
 const anchorIndex=new Map(),views=new Map();
 for(const c of rows){
  const actual=entries.get(c.collectionId),ids=actual.map(p=>p.cmsId);
  check(same(ids,c.thoughtIds),'inventaire ou ordre de pensées divergent : '+c.collectionId);
  const counts=new Map();
  for(const p of actual){const a=legacyAnchor(p);check(nonEmpty(a),'ancre historique invalide');counts.set(a,(counts.get(a)??0)+1);}
  const anchors=new Map();
  for(const p of actual){
   const a=legacyAnchor(p);anchors.set(p.cmsId,p.cmsId);
   if(counts.get(a)===1){check(!anchors.has(a)||anchors.get(a)===p.cmsId,'collision d’ancre historique');anchors.set(a,p.cmsId);}
  }
  anchorIndex.set(c.collectionId,anchors);
  const contributors=signatures.map(author=>({author,count:actual.filter(p=>p.author===author).length})).filter(x=>x.count>0);
  views.set(c.collectionId,freeze({...c,contributors,thoughts:actual}));
 }
 const get=id=>views.get(id)??null;
 return Object.freeze({
  get,all:()=>freeze([...views.values()]),
  thought:id=>byThought.get(id)??null,
  forThought:id=>get(byThought.get(id)?.collectionId),
  forThoughtUrl:url=>byThought.get(byThoughtUrl.get(url))??null,
  fromLegacyArticle:id=>get(byLegacyId.get(id)),
  fromLegacyUrl:url=>get(byLegacyUrl.get(url)),
  forSourceArticle:id=>freeze((bySource.get(id)??[]).map(get)),
  // Les ancres anciennes ambiguës restent non résolues, comme dans la page existante.
  fromLegacyAnchor:(url,anchor)=>{const id=byLegacyUrl.get(url);return byThought.get(anchorIndex.get(id)?.get(anchor))??null;},
 });
}

/** Vérifie la projection historique à partir des autorités 2B/2C/2D,
 * du corpus canonique, de son export public et des permaliens existants.
 * Ne consulte ni ne change les associations complémentaires (3E). */
export function createHistoricalCollectionRegistry({mapping,corpus,exported,registry,angles,compatibility,articles,collectionTitles,permanentIds,legacyCollectionUrl,permanentId,legacyThoughtUrl,legacyAnchor}){
 check(mapping?.schema===1&&mapping.version==='V9.0-3D'&&Array.isArray(mapping.redirections_actives)&&mapping.redirections_actives.length===0,'contrat historique invalide');
 check(corpus?.schema===2&&corpus.usage==='preproduction_uniquement'&&exported?.schema===1&&exported.usage===corpus.usage&&exported.sourceVersion===corpus.sourceVersion,'sources de corpus divergentes');
 const counts=admissionCounts(corpus);
 check(same(corpus.admissions??[],exported.admissions??[]),'admissions exportées divergentes');
 const resolver=createSubjectResolver(registry,angles),routes=createSubjectRouteContract(registry,angles,compatibility);
 const articleIds=registry.sujets.flatMap(s=>[...s.contributions.map(c=>c.article_id),...(s.cloture.analysis_id?[s.cloture.analysis_id]:[])]);
 const withoutCollection=allEditorialAdmissions.filter(a=>a.collectionPolicy==='none'&&articleIds.includes(a.path.slice(0,-3))).map(a=>a.path.slice(0,-3));
 check(withoutCollection.every(id=>!mapping.collections.some(c=>c.sourceArticleIds.includes(id))&&!corpus.items.some(p=>p.articleId===id)),'Recueil non autorisé');
 check(Array.isArray(articles)&&articles.length===articleIds.length&&unique(articles.map(a=>a.id))&&articles.every(a=>articleIds.includes(a.id)),'inventaire des manuscrits divergent');
 for(const a of articles){const x=resolver.inspectArticle(a);check(x.membership==='concordant'&&x.documentMatches&&x.formatMatches&&routes.canonicalPath(x.subjectId),'source de recueil non concordante : '+a.id);}
 check(mapping.collections.length===counts.collections&&corpus.collections.length===counts.collections&&corpus.items.length===counts.thoughts&&exported.items.length===counts.thoughts&&articleIds.length===counts.articles+withoutCollection.length,'inventaire historique divergent');
 check(Object.keys(collectionTitles).length===counts.collections&&Object.keys(permanentIds).length===counts.thoughts,'titres ou identifiants historiques divergents');
 check(unique(corpus.collections.map(c=>c.collectionId))&&unique(corpus.items.map(p=>p.cmsId))&&unique(corpus.items.map(p=>p.text))&&corpus.items.every(p=>nonEmpty(p.reference)),'identité historique dupliquée');
 // Les quatre coexistences historiques partagent une référence de création,
 // mais leurs clés, versions et identifiants permanents sont distincts.
 const expectedCoexistences={'R07-JT-C10':['p0188','p0189'],'R14-OS-C05':['p0357','p0358'],'R15-LG-P03':['p0385','p0386'],'R17-ES-R10':['p0444','p0445']};
 const byReference=new Map();
 for(const p of corpus.items){if(!byReference.has(p.reference))byReference.set(p.reference,[]);byReference.get(p.reference).push(p);}
 check(byReference.size===counts.references,'nombre de références historiques divergent');
 for(const [reference,items] of byReference){
  const expected=expectedCoexistences[reference];
  check(expected?same(items.map(p=>p.cmsId).sort(),expected)&&unique(items.map(p=>p.version)):items.length===1,'coexistence non autorisée : '+reference);
 }
 check(Object.keys(expectedCoexistences).every(k=>byReference.get(k)?.length===2),'coexistence historique absente');
 const byCollection=new Map(corpus.collections.map(c=>[c.collectionId,c])),byExport=new Map(exported.items.map(p=>[p.key,p]));
 check(byExport.size===counts.thoughts,'export dupliqué');
 for(const p of corpus.items){
  const e=byExport.get(p.key);check(e&&Object.keys(e).every(k=>same(e[k],p[k]))&&['key','text','author','articleId','collectionId','angleStatus','angleId','literaryStatus','priority','nearKeys'].every(k=>Object.hasOwn(e,k)&&same(e[k],p[k])),'export divergent : '+p.key);
  check(permanentIds[p.key]===p.cmsId,'identifiant historique divergent');
  const c=byCollection.get(p.collectionId);check(c&&p.articleId===c.articleId,'source historique de pensée divergente');
 }
 for(const row of mapping.collections){
  const c=byCollection.get(row.collectionId);check(c&&row.number===c.number&&row.source===c.source&&same(row.sourceArticleIds,[c.articleId])&&row.legacyArticleId===c.articleId&&row.legacyUrl===legacyCollectionUrl(c.articleId)&&collectionTitles[c.articleId]===c.title,'correspondance historique divergente : '+row.collectionId);
  const p=corpus.items.filter(x=>x.collectionId===c.collectionId);
  check(p.length===c.activeCount&&same(row.thoughtIds,p.map(x=>x.cmsId)),'inventaire historique de recueil divergent');
 }
 check(corpus.collections.reduce((n,c)=>n+c.historicalCount,0)===counts.historical&&corpus.collections.reduce((n,c)=>n+c.activeCount,0)===counts.thoughts,'historique des réserves divergent');
 check(excluded.every(id=>!corpus.items.some(p=>p.reference===id))&&coexistences.every(id=>corpus.items.some(p=>p.reference===id)),'arbitrage historique divergent');
 check(corpus.items.filter(p=>p.angleStatus==='valide').length===counts.validThoughts&&corpus.items.filter(p=>p.angleStatus==='a_regulariser').length===629,'statuts matriciels divergents');
 const index=createCollectionRegistry({collections:mapping.collections,thoughts:corpus.items,articleIds,signatures:signaturesExpected,legacyCollectionUrl,permanentId,legacyThoughtUrl,legacyAnchor});
 check(index.all().length===counts.collections&&articleIds.every(id=>withoutCollection.includes(id)?!index.fromLegacyArticle(id):index.fromLegacyArticle(id)),'couverture historique incomplète');
 return index;
}
