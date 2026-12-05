import assert from 'node:assert/strict';
import {test,after} from 'node:test';
import fs from 'node:fs';
import {parse} from 'yaml';
import {createServer} from 'vite';
import {createCollectionRegistry,createHistoricalCollectionRegistry} from '../src/lib/collection-registry.mjs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'),json=p=>JSON.parse(read(p));
const mapping=json('content/punchlines/compatibilite-recueils-v90.json'),corpus=json('content/punchlines/corpus-actif-674.json'),exported=json('content/punchlines/preprod.json');
const registry=json('content/rubriques/sujets-contextualises-v90.json'),angles=json('content/programmation/angles.json'),compatibility=json('content/rubriques/compatibilite-routes-sujets-v90.json');
const ids=registry.sujets.flatMap(s=>[...s.contributions.map(c=>c.article_id),...(s.cloture.analysis_id?[s.cloture.analysis_id]:[])]);
const articles=ids.map(id=>({id,data:parse(read('content/articles/'+id+'.md').match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)[1])}));
const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,watch:null},appType:'custom'});
after(()=>server.close());
const {permanentIds,punchlineId,punchlineUrl,collectionUrl,legacyAnchor}=await server.ssrLoadModule('/src/lib/punchline-identities.ts');
const {collectionTitles}=await server.ssrLoadModule('/src/lib/punchline-collections.ts');
const config={mapping,corpus,exported,registry,angles,compatibility,articles,collectionTitles,permanentIds,legacyCollectionUrl:collectionUrl,permanentId:punchlineId,legacyThoughtUrl:punchlineUrl,legacyAnchor};
const real=overrides=>createHistoricalCollectionRegistry({...config,...overrides});
test('35 identités autonomes, 35 URL historiques et 674 pensées exactement concordantes',()=>{
 const x=real();assert.equal(x.all().length,35);
 for(const c of corpus.collections){const v=x.get(c.collectionId);assert(v);assert.equal(x.get(c.articleId),null);assert.equal(x.fromLegacyArticle(c.articleId),v);assert.equal(x.fromLegacyUrl(collectionUrl(c.articleId)),v);assert.equal(v.thoughts.length,c.activeCount);assert.equal(v.source,c.source);}
 for(const p of corpus.items){assert.deepEqual(x.thought(p.cmsId),p);assert.equal(x.forThought(p.cmsId).collectionId,p.collectionId);assert.equal(x.forThoughtUrl(punchlineUrl(p)).cmsId,p.cmsId);}
 assert.equal(x.all().flatMap(c=>c.thoughts).length,674);
 console.log('3D : 35 identités collectionId, 35 URL de recueil, 674 identifiants et permaliens de pensées concordants.');
});
test('signatures réelles et comptages indépendants des signatures des articles',()=>{
 const x=real(),counts={};
 for(const c of x.all())for(const p of c.contributors)counts[p.author]=(counts[p.author]??0)+p.count;
 assert.deepEqual(counts,{'Jean Toksik':112,'Oscar Sansfroid':105,'Lola Genzed':109,'Thierry Chmonfils':121,'Emma Santhune':110,'Winnie Bouba':117});
 const c=x.get('recueil-collectif-01');assert(c.contributors.length>1);assert.equal(c.contributors.reduce((n,p)=>n+p.count,0),30);
});
test('réserves, coexistences et statuts matriciels sans modification',()=>{
 const x=real(),p=x.all().flatMap(c=>c.thoughts);
 assert.equal(p.filter(x=>x.angleStatus==='valide').length,45);assert.equal(p.filter(x=>x.angleStatus==='a_regulariser').length,629);
 assert(['R17-ES-P02','R08-OS-R07','R17-WB-WB02'].every(id=>!p.some(x=>x.reference===id)));
 for(const [reference,ids] of Object.entries({'R07-JT-C10':['p0188','p0189'],'R14-OS-C05':['p0357','p0358'],'R15-LG-P03':['p0385','p0386'],'R17-ES-R10':['p0444','p0445']})){
  assert.deepEqual(p.filter(x=>x.reference===reference).map(x=>x.cmsId).sort(),ids);
 }
 assert.equal(new Set(p.map(x=>x.reference)).size,670);
 const changed=structuredClone(corpus);changed.items.find(x=>x.cmsId==='p0189').reference='R14-OS-C05';assert.throws(()=>real({corpus:changed}),/coexistence|références historiques/);
});
test('ancres historiques : identifiants permanents et alias uniques uniquement',()=>{
 const x=real();let unique=0,ambiguous=0;
 for(const c of x.all()){
  const counts=new Map();for(const p of c.thoughts){const a=legacyAnchor(p);counts.set(a,(counts.get(a)??0)+1);}
  for(const p of c.thoughts){assert.equal(x.fromLegacyAnchor(c.legacyUrl,p.cmsId).cmsId,p.cmsId);const a=legacyAnchor(p);if(counts.get(a)===1){assert.equal(x.fromLegacyAnchor(c.legacyUrl,a).cmsId,p.cmsId);unique++;}else{assert.equal(x.fromLegacyAnchor(c.legacyUrl,a),null);ambiguous++;}}
 }
 console.log('3D : '+unique+' alias de pensées uniques ; '+ambiguous+' entrées à alias ambigu non résolu, comme historiquement.');
});
test('registre, export, titres, identifiants ou manuscrits divergents bloqués',()=>{
 let m=structuredClone(mapping);m.collections[0].legacyUrl='/media/punchlines/recueils/fixture/autre/';assert.throws(()=>real({mapping:m}));
 m=structuredClone(mapping);m.collections[0].thoughtIds.pop();assert.throws(()=>real({mapping:m}));
 m=structuredClone(mapping);m.redirections_actives.push({from:'/a/',to:'/b/'});assert.throws(()=>real({mapping:m}));
 let e=structuredClone(exported);e.items[0].author='Winnie Bouba';assert.throws(()=>real({exported:e}),/export divergent/);
 assert.throws(()=>real({collectionTitles:{...collectionTitles,[corpus.collections[0].articleId]:'Autre'}}));
 assert.throws(()=>real({permanentIds:{...permanentIds,[corpus.items[0].key]:'p99999'}}));
 assert.throws(()=>real({articles:articles.map((a,i)=>i===0?{...a,data:{...a.data,source_document_version:'V999'}}:a)}));
});
const p=(id,collectionId,articleId,author='Jean Toksik')=>({cmsId:id,key:'fixture|'+id,text:'Texte synthétique '+id,author,collectionId,articleId,angleStatus:'a_regulariser'});
const c=(collectionId,sourceArticleIds,thoughtIds,legacyArticleId=null)=>({collectionId,sourceArticleIds,thoughtIds,legacyArticleId,legacyUrl:legacyArticleId===null?null:collectionUrl(legacyArticleId),source:'https://example.invalid/fixture'});
const one='recueil-fixture-01',two='recueil-fixture-02',three='recueil-fixture-03',a='fixture/article-a',b='fixture/article-b';
const fixture={collections:[c(one,[],['p99901']),c(two,[a,b],['p99902','p99903'],a),c(three,[a],['p99904'])],thoughts:[p('p99901',one,null),p('p99902',two,a),p('p99903',two,b,'Winnie Bouba'),p('p99904',three,a)],articleIds:[a,b],signatures:['Jean Toksik','Winnie Bouba'],legacyCollectionUrl:collectionUrl,permanentId:p=>p.cmsId,legacyThoughtUrl:p=>'/media/punchlines/'+p.cmsId+'/',legacyAnchor:p=>'fixture-'+p.cmsId};
const synthetic=overrides=>createCollectionRegistry({...fixture,...overrides});
test('recueil autonome sans article source, sans route inventée',()=>{
 const x=synthetic();assert.equal(x.get(one).sourceArticleIds.length,0);assert.equal(x.get(one).legacyUrl,null);assert.equal(x.thought('p99901').articleId,null);assert.equal(x.forThought('p99901').collectionId,one);
});
test('sources multiples et article partagé : aucune identité ni URL déduite',()=>{
 const x=synthetic();assert.deepEqual(x.forSourceArticle(a).map(c=>c.collectionId),[two,three]);assert.deepEqual(x.forSourceArticle(b).map(c=>c.collectionId),[two]);assert.equal(x.fromLegacyArticle(a).collectionId,two);assert.equal(x.fromLegacyArticle(b),null);assert.equal(x.get(three).legacyUrl,null);assert.equal(x.get(a),null);
});
test('collisions, orphelins et incohérences de source refusés',()=>{
 assert.throws(()=>synthetic({collections:[...fixture.collections,fixture.collections[0]]}));
 assert.throws(()=>synthetic({thoughts:[...fixture.thoughts,fixture.thoughts[0]]}));
 assert.throws(()=>synthetic({thoughts:fixture.thoughts.map((p,i)=>i===0?{...p,collectionId:'recueil-inconnu'}:p)}));
 assert.throws(()=>synthetic({thoughts:fixture.thoughts.map((p,i)=>i===0?{...p,articleId:a}:p)}));
 assert.throws(()=>synthetic({thoughts:fixture.thoughts.map((p,i)=>i===0?{...p,author:'Auteur inconnu'}:p)}));
 assert.throws(()=>synthetic({collections:fixture.collections.map((c,i)=>i===2?{...c,legacyArticleId:a,legacyUrl:collectionUrl(a)}:c)}));
 assert.throws(()=>synthetic({collections:fixture.collections.map((c,i)=>i===0?{...c,legacyUrl:collectionUrl(a)}:c)}));
});
test('alias ambigu non attribué arbitrairement, permaliens conservés',()=>{
 const x=synthetic({legacyAnchor:()=> 'fixture-commun'});
 assert.equal(x.fromLegacyAnchor(collectionUrl(a),'fixture-commun'),null);assert.equal(x.fromLegacyAnchor(collectionUrl(a),'p99902').cmsId,'p99902');assert.equal(x.fromLegacyAnchor(collectionUrl(a),'p99903').cmsId,'p99903');
});
test('lecture immuable, aucune création de relation ou modification du patrimoine',()=>{
 const before=JSON.stringify(config),x=real();assert.equal(JSON.stringify(config),before);
 assert(Object.isFrozen(x.all()));assert(Object.isFrozen(x.get('recueil-collectif-01').thoughts[0]));assert.throws(()=>{x.thought('p0001').text='Autre';},TypeError);
 assert.equal(mapping.redirections_actives.length,0);assert.equal(x.fromLegacyUrl('/media/punchlines/recueils/recueil-collectif-01/'),null);
});
