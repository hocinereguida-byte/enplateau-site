import assert from 'node:assert/strict';
import {test} from 'node:test';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {relationTypes,relationId,defineRelation,createRelationIndex} from '../src/lib/editorial-relations.mjs';
import {createSubjectResolver} from '../src/lib/subject-resolution.mjs';
import {createSubjectRouteContract} from '../src/lib/subject-routes.mjs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url));
const json=p=>JSON.parse(read(p));
const ref=(kind,id)=>({kind,id});
const node=(kind,id,format=null,admission='non_evaluee',matrixStatus='non_etabli')=>({...ref(kind,id),format,admission,matrixStatus});
// Exclusivement des fixtures synthétiques : aucune relation réelle du corpus.
const story=node('article','fixture/histoire','sur-le-terrain','admise','a_valider');
const story2=node('article','fixture/histoire-2','petit-entretien','admise','a_valider');
const decr=node('article','fixture/decryptage','grand-entretien-approfondi','non_admise','valide');
const decr2=node('article','fixture/decryptage-2','grand-entretien-approfondi','admise','valide');
const rc=node('article','fixture/analyse','regard-croise','admise','hors_matrice');
const subject=node('subject','fixture|C1|U1'),subject2=node('subject','fixture|C2|U1');
const angle=node('angle','FIX-C1-U1-01'),angle2=node('angle','FIX-C2-U1-01');
const thought=node('thought','p99990',null,'admise','a_regulariser');
const collection=node('collection','recueil-collectif-99990'),collection2=node('collection','recueil-collectif-99991');
const sector=node('cycle','autre-terrain'),perspective=node('perspective','finance-investissement');
const nodes=[story,story2,decr,decr2,rc,subject,subject2,angle,angle2,thought,collection,collection2,sector,perspective];
const source={reference:'https://example.invalid/fixture',version:'TEST-1',repere:'fixture §1',nature:'qualification_candidate',motif:'Motif synthétique uniquement.',par:'Fixture',date:'2026-12-05'};
const visa={reference:'https://example.invalid/fixture-visa',version:'TEST-1',repere:'fixture §2',par:'Fixture',date:'2026-12-05'};
const edge=(type,from,to,status='candidate',overrides={})=>({type,from,to,status,provenance:source,visa:status==='valide'?visa:null,...overrides});
const index=(relations,verifyValidatedRelation)=>createRelationIndex({nodes,relations,verifyValidatedRelation});
test('familles et extrémités typées, contrat immuable',()=>{
 assert(Object.isFrozen(relationTypes));assert(Object.isFrozen(relationTypes.histoire_decryptage.fromFormats));
 assert.deepEqual([...new Set(Object.values(relationTypes).map(x=>x.family))].sort(),['complementaire','proprietaire','transversale']);
 assert.equal(defineRelation(edge('pensee_recueil',thought,collection)).family,'proprietaire');
 assert.throws(()=>defineRelation(edge('histoire_decryptage',thought,decr)));
 assert.throws(()=>defineRelation(edge('__proto__',story,decr)));
 assert.throws(()=>defineRelation(edge('pensee_recueil',thought,collection,'candidate',{family:'transversale'})));
});
test('identités stables et exactes, indépendantes du visa et de la provenance',()=>{
 const a=defineRelation(edge('pensee_article',thought,story));
 const b=defineRelation(edge('pensee_article',thought,story,'valide',{provenance:{...source,motif:'Autre motif'}}));
 assert.equal(a.id,b.id);assert.equal(a.id,relationId('pensee_article',thought,story));
 assert.notEqual(a.id,relationId('pensee_article',thought,story2));
 assert.notEqual(relationId('fiction_sujet',story,subject),relationId('fiction_sujet',story,subject2));
 assert.throws(()=>defineRelation({...a,id:'faux'}));
 assert.throws(()=>defineRelation(edge('fiction_sujet',story,ref('subject','fixture|C1'))));
 assert.throws(()=>defineRelation(edge('fiction_sujet',story,ref('subject','numerique|C1|U1'))));
 assert.throws(()=>defineRelation(edge('pensee_article',ref('thought','auteur|version|P01'),story)));
 assert.throws(()=>defineRelation(edge('recueil_article',ref('collection','fixture/histoire'),story)));
 assert.throws(()=>defineRelation(edge('article_article_transversal',story,ref('article','fixture/../histoire'))));
});
test('réciprocité sans double enregistrement, symétrie canonique',()=>{
 const a=edge('histoire_decryptage',story,decr),b=edge('article_article_transversal',story,story2);
 const x=index([a,b]);
 const left=x.linksFor(story).find(y=>y.relation.type===a.type),right=x.linksFor(decr)[0];
 assert.equal(left.relation,right.relation);assert.equal(left.direction,'directe');assert.equal(right.direction,'inverse');
 assert.equal(left.role,'est_approfondie_par');assert.equal(right.role,'approfondit_l_histoire');assert.equal(right.other.id,story.id);
 assert.equal(relationId(b.type,story,story2),relationId(b.type,story2,story));
 assert.equal(x.get(b.type,story2,story),x.get(b.type,story,story2));
 assert.throws(()=>index([b,edge(b.type,story2,story)]),/dupliquée/);
 assert.throws(()=>defineRelation(edge(b.type,story,story)));
 assert.equal(x.all().length,2);
});
test('provenance obligatoire et visa contrôlé indépendamment du statut',()=>{
 for(const bad of [{...source,motif:''},{...source,reference:'javascript:alert(1)'},{...source,version:''},{...source,repere:''},{...source,par:''},{...source,date:'2026-02-30'}])assert.throws(()=>defineRelation(edge('pensee_article',thought,story,'candidate',{provenance:bad})));
 const valid=edge('histoire_decryptage',story,decr,'valide');
 assert.throws(()=>defineRelation({...valid,visa:null}),/sans visa/);
 assert.throws(()=>index([valid]),/visa non confirmé/);
 assert.throws(()=>index([valid],()=>false),/visa non confirmé/);
 assert.throws(()=>index([valid],()=>({ok:true})),/visa non confirmé/);
 const id=relationId(valid.type,valid.from,valid.to);
 const x=index([valid],(e,f,t)=>e.id===id&&f.id===story.id&&t.id===decr.id);
 assert.equal(x.all()[0].status,'valide');
});
test('relation, admission et matrice restent indépendantes, absence sans arête',()=>{
 const valid=edge('histoire_decryptage',story,decr,'valide'),candidate=edge('pensee_angle',thought,angle),reserve=edge('recueil_angle',collection,angle,'reserve');
 const x=index([valid,candidate,reserve],()=>true),link=x.linksFor(story)[0];
 assert.equal(link.relation.status,'valide');assert.equal(link.self.matrixStatus,'a_valider');
 assert.equal(link.other.admission,'non_admise');assert.equal(link.other.matrixStatus,'valide');
 assert.equal(x.node(thought).matrixStatus,'a_regulariser');assert.equal(x.all().find(y=>y.type==='pensee_angle').status,'candidate');
 assert.equal(x.all().find(y=>y.type==='recueil_angle').status,'reserve');
 assert.equal(x.get('recueil_article',collection,story),null);
 assert.throws(()=>defineRelation(edge('recueil_article',collection,story,'absente')));
});
test('orphelins, doublons, formats et états invalides bloqués',()=>{
 assert.throws(()=>index([edge('fiction_sujet',story,ref('subject','fixture|C9|U9'))]),/orpheline/);
 assert.throws(()=>index([edge('histoire_decryptage',decr,story)]),/format source/);
 assert.throws(()=>index([edge('histoire_decryptage',story,rc)]),/format cible/);
 assert.throws(()=>index([edge('fiction_sujet',rc,subject)]),/format source/);
 assert.throws(()=>index([edge('analyse_sujet',decr,subject)]),/format source/);
 assert.throws(()=>index([edge('article_perspective_secondaire',rc,perspective)]),/format source/);
 assert.throws(()=>createRelationIndex({nodes:[story,story],relations:[]}),/dupliqué/);
 assert.throws(()=>createRelationIndex({nodes:[{...story,admission:'valide'}],relations:[]}),/états indépendants/);
});
test('cardinalités des seuls rattachements validés, propositions non promues',()=>{
 const v=(type,from,to)=>edge(type,from,to,'valide');
 assert.throws(()=>index([v('fiction_sujet',story,subject),v('fiction_sujet',story,subject2)],()=>true),/cardinalité/);
 assert.throws(()=>index([v('pensee_recueil',thought,collection),v('pensee_recueil',thought,collection2)],()=>true),/cardinalité/);
 assert.throws(()=>index([v('histoire_decryptage',story,decr),v('histoire_decryptage',story,decr2)],()=>true),/cardinalité/);
 assert.throws(()=>index([v('histoire_decryptage',story,decr),v('histoire_decryptage',story2,decr)],()=>true),/cardinalité/);
 const proposals=index([edge('fiction_sujet',story,subject),edge('fiction_sujet',story,subject2)]);
 assert(proposals.all().every(x=>x.status==='candidate'));
});
test('associations plusieurs-à-plusieurs et transversales sans effet propriétaire',()=>{
 const links=[edge('pensee_article',thought,story),edge('pensee_article',thought,decr),edge('recueil_article',collection,story),edge('recueil_article',collection2,story),edge('article_cycle_associe',story,sector),edge('article_perspective_secondaire',story,perspective),edge('sujet_sujet_transversal',subject,subject2)];
 const x=index(links);
 assert.equal(x.all().length,7);assert.equal(x.linksFor(thought).length,2);
 assert.equal(x.linksFor(story).length,5);assert.equal(x.linksFor(subject)[0].other.id,subject2.id);
 assert.equal(x.node(story).matrixStatus,'a_valider');assert.equal(x.get('fiction_sujet',story,subject),null);
});
test('l’index ne modifie ni les données ni les états fournis',()=>{
 const input=[edge('recueil_article',collection,story)],before=JSON.stringify({nodes,input});
 const x=index(input);assert.equal(JSON.stringify({nodes,input}),before);
 assert(Object.isFrozen(x.all()));assert(Object.isFrozen(x.all()[0].provenance));assert(Object.isFrozen(x.linksFor(story)[0].other));
 assert.throws(()=>{x.all()[0].status='valide';},TypeError);
 assert.equal(x.get('recueil_article',collection,story).status,'candidate');
});
test('autorités 2A–2F réelles : inventaires et empreintes préservés, aucune relation réelle créée',()=>{
 const r=json('content/rubriques/sujets-contextualises-v90.json'),a=json('content/programmation/angles.json'),c=json('content/rubriques/compatibilite-routes-sujets-v90.json'),p=json('content/punchlines/corpus-actif-674.json');
 const resolver=createSubjectResolver(r,a),routes=createSubjectRouteContract(r,a,c);
 const subjectNodes=r.sujets.map(s=>{assert.equal(resolver.resolveId(s.id).id,s.id);assert(routes.canonicalPath(s.id));return node('subject',s.id);});
 const actual=[...subjectNodes,...p.items.map(x=>node('thought',x.cmsId,null,'non_evaluee',x.angleStatus)),...p.collections.map(x=>node('collection',x.collectionId))];
 const empty=createRelationIndex({nodes:actual,relations:[]});
 assert.equal(empty.all().length,0);assert.equal(subjectNodes.length,25);
 assert.equal(p.items.length,674);assert.equal(p.collections.length,35);assert.equal(r.inventaire_a_instruire.length,10);
 assert.equal(r.sujets.flatMap(s=>s.contributions).length,33);assert.equal(r.sujets.filter(s=>s.cloture.analysis_id).length,2);
 assert.equal(a.angles.length,3);assert.equal(a.rattachements_a_valider.length,30);
 assert(a.angles.every(x=>x.articles.terrain===null));
 assert.equal(p.items.filter(x=>x.angleStatus==='valide').length,45);assert.equal(p.items.filter(x=>x.angleStatus==='a_regulariser').length,629);
 assert(['R17-ES-P02','R08-OS-R07','R17-WB-WB02'].every(id=>!p.items.some(x=>x.reference===id)));
 assert(['R14-OS-C05','R15-LG-P03','R07-JT-C10','R17-ES-R10'].every(id=>p.items.some(x=>x.reference===id)));
 const hashes={
  "content/archives/immobilier/imm-c1-rc-01-isabelle.md": "fd1797d9861c86704bce824fe0191464fdcfdcf8",
  "content/archives/immobilier/imm-c1-rc-03-nathalie.md": "90b12d179f71e51771d2718a8e0b32443fed4272",
  "content/archives/immobilier/imm-c1-rc-04-karim.md": "10fab2875da9837dd39500b12c5f11aea6691059",
  "content/articles/action-publique/cmd-naf-14.md": "6cc1bc5be60f282aa992fad3b13df648cc9475de",
  "content/articles/agriculture/agr-c1-a02-chronique-vergers.md": "aa4edb65fb6c7c0fb4e1758266109590241a45cc",
  "content/articles/agriculture/agr-c1-b01-maraichage.md": "c8dcc2d5b3c4343054f74793380ecd83655f0ea2",
  "content/articles/agriculture/agr-c1-b04-cereales.md": "2d921932c2f4ab912542bed9fdf3f93e2f762b60",
  "content/articles/banque-financement/ban-c2-u1-fin-01-etienne-valbrun.md": "f01a90f8514ec028f9cd27d506ec63a0c4658c28",
  "content/articles/commerce/com-c3-u2-fin-01-chronique.md": "ca5b013794742d312fb3979bb83ad7a80d3cc815",
  "content/articles/culture-medias/cmd-naf-15.md": "4b57535efd8c942c15dedd9aa82c026970f3965d",
  "content/articles/culture-medias/cul-c5-u2-fin-01-caroline-guicheton.md": "e9afc61c03cdee0b82faea3e60d2203277fbb04d",
  "content/articles/eau-ressources/eau-c1-u1-str-01-chronique.md": "d2070b21600c4078c75356dfe7af3f467198d2ef",
  "content/articles/education-formation/cmd-naf-12.md": "5caacb1f3501e216b6ae3fec19249e3ecce724b4",
  "content/articles/emploi-travail/cmd-naf-13.md": "fce7a1e930536432b1ffbd95be157f8e2ea4dfa2",
  "content/articles/energie/ene-c5-e02-alain-chossadouille.md": "f28eaf17c8d678c7cb1311b9dcb31269cc844e69",
  "content/articles/ess/cmd-naf-08-ess-c2-u1-blanchisserie.md": "1b461ea6bde260ac5886400e4a2a2c79179b2c0a",
  "content/articles/immobilier/imm-c1-rc-02-thomas.md": "54b13770c3ec7210f31073952fb94b9d7c8916da",
  "content/articles/immobilier/imm-c1-rc-04-karim.md": "25a5630b8537a394bb1c16fc9bce155d8e5a78c2",
  "content/articles/immobilier/imm-c1-rc-05-caserne.md": "4350ae7f128b9b36b3ecc8e3c2d96c468ce4a714",
  "content/articles/immobilier/imm-c1-rc-06-alain.md": "f467f7f22276b15b664debaa36d5175dc9880561",
  "content/articles/immobilier/imm-c1-rc-07-patrick.md": "f9cb7c36514444615094ee6c637025a787fb4f2d",
  "content/articles/immobilier/imm-c1-rc-regard-01.md": "b563806bb8b1eccd76f4a64fc21d287fe2bedb11",
  "content/articles/industrie/ind-c1-cst-01-brouillon.md": "a50c10d1f039e9d543401623797794df156b9127",
  "content/articles/industrie/ind-c1-cst-02-brouillon.md": "fd2c3ab496a43e77f77b46e61ee0bf7071d9f1f0",
  "content/articles/industrie/ind-c1-cst-03-brouillon.md": "4a0d1fe3210628cb90e0d1eb203a1b046c6ee77d",
  "content/articles/industrie/ind-c1-cst-04-brouillon.md": "1b04328afdbd0197a3eb8f06562a90d9b22fb08c",
  "content/articles/industrie/ind-c1-cst-05-brouillon.md": "d4b9dd122cae53f1e6e7fc7b55310eabbff30fa6",
  "content/articles/industrie/ind-c1-cst-regard-croise-01-brouillon.md": "d8956cb3b1dbbdb9688015587ef11f61357dff1f",
  "content/articles/industrie/ind-c4-rss-04-philippe-lardelaguere.md": "14ba9f1b567c6cc1fbdd99fd9b0f0367fb82ecc4",
  "content/articles/internationalisation/cmd-naf-09.md": "61f074881accf027e63c957fb6bfc25ed3581591",
  "content/articles/mobilites/mob-c2-u3-str-01-michel-geai-de-cabrio.md": "e247cd86411ea6621fd81e80dab06e579c154aaf",
  "content/articles/numerique-telecom/cmd-naf-16.md": "389d41b47f6682ace1863242b4dae75d6eef83b2",
  "content/articles/recherche-innovation/cmd-naf-17.md": "eea511f4abd73126826aa139028a5fd2a0d9271c",
  "content/articles/sante/cmd-naf-10.md": "90deaf8f8afa81eac432106260c296a9797403ea",
  "content/articles/services-entreprises/b2b-c1-u2-str-01-arnaud-lambissieux.md": "25f63e718ae63ba9db8374698be86c9e242cd21c",
  "content/articles/social-medicosocial/cmd-naf-11.md": "006f7e4a6b9d1ca9438996685aaf8c9c455f6382",
  "content/articles/tourisme/tou-c2-u1-fin-01-marianne-delmas.md": "fbb34af4099ec24ea995359f56db4284fb81cab5",
  "content/articles/tourisme/tou-c3-u1-tec-01-gwenaelle-libertec.md": "d261f394b1b5cf05e38edead83ed7f3d07cf0e9a",
  "content/programmation/angles.json": "d3a9cc8cb704629f4935dd70849a5204abd24d3d",
  "content/punchlines/corpus-actif-674.json": "605e830b493ffe042ba01ac2588f0c833e1ba8d8",
  "content/punchlines/preprod.json": "a3a10e0f884949d690bfa56492eef859051745b5",
  "content/rubriques/compatibilite-routes-sujets-v90.json": "c3ff891c39f8979fecea411c217c21dce80374f0",
  "content/rubriques/conversations.json": "7a8fb564ec51e2212c70a92a23bec17ff5552212",
  "content/rubriques/dossiers-publics-v88.json": "84ba5a598ac558ef0c77e87b8c9d3a1a024120cc",
  "content/rubriques/illustrations.json": "ec8153c0a8ad2eaa8bcb00d79c57d769c410f7e0",
  "content/rubriques/perspectives-publics-v89.json": "44f237c8895a5a02a86d2d0a64d973d03a60dcbb",
  "content/rubriques/sujets-contextualises-v90.json": "d898ed2646502b84179ffee9e5e4f670930c5101",
  "content/rubriques/titres-publics-conversations.json": "2906ede783e4c3cda4215380fda2ca3eda46d2f1"
};
 for(const [path,expected] of Object.entries(hashes)){const b=read(path);assert.equal(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),expected,path);}
 assert.equal(Object.keys(hashes).length,48);
 console.log('3A : 48 empreintes de contenu identiques, 35 manuscrits, 674 pensées, 35 recueils, 25 sujets, 2 clôtures ; aucune relation réelle créée.');
});
