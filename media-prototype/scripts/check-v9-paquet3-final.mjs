// 3H — recette des routes compilées et du patrimoine ; actualisation du contrôle 2F sans modifier 2F.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const baseline='b090051ed2c588edbf0d8f3f9386de35d0e1acfa';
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
  "content/programmation/compatibilite-rattachements-transversaux-v90.json": "0fd2d339d4735dfd50e949d14c88750a1328e9e8",
  "content/punchlines/compatibilite-recueils-v90.json": "357c2f4684bcb2e003c600460a25b2a1f6cf9381",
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
const root=path.resolve('..'),dist=path.resolve('dist');
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const r=read('content/rubriques/sujets-contextualises-v90.json');
const c=read('content/rubriques/compatibilite-routes-sujets-v90.json');
const p=read('content/punchlines/corpus-actif-674.json');
const errors=[];
const check=(condition,message)=>{if(!condition)errors.push(message);};
const walk=dir=>fs.existsSync(dir)?fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]):[];
const actualContent=walk(path.join(root,'content')).map(f=>path.relative(root,f).split(path.sep).join('/')).sort();
check(JSON.stringify(actualContent)===JSON.stringify(Object.keys(hashes).sort()),'Inventaire content/ divergent');
let identical=0;
for(const [file,expected] of Object.entries(hashes)){
 const f=path.join(root,file);
 if(!fs.existsSync(f)){errors.push('Contenu absent : '+file);continue;}
 const bytes=fs.readFileSync(f);
 const sha=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
 if(sha===expected)identical++;else errors.push('Empreinte divergente : '+file);
}
const legacy=[...c.anciennes_routes_contextes,...c.anciennes_routes_conversations,...c.anciennes_routes_secteurs,c.annuaire_historique,c.index_secteurs];
const htmlFile=route=>path.join(dist,route.slice(1),'index.html');
const legacyResults=legacy.map(x=>{
 const file=htmlFile(x.path),exists=fs.existsSync(file);
 const redirect=exists&&/<meta\b[^>]*http-equiv\s*=\s*["']?refresh\b/i.test(fs.readFileSync(file,'utf8'));
 check(exists&&!redirect&&x.action==='conserver','Route historique non conservée : '+x.path);
 return {path:x.path,exists,redirect,action:x.action};
});
const prospective=c.routes_canoniques_proposees.map(x=>{
 const exists=fs.existsSync(htmlFile(x.path));
 check(!exists&&x.statut==='proposee_non_active','Route prospective activée : '+x.path);
 return {path:x.path,exists,status:x.statut};
});
const redirects=walk(dist).filter(f=>['_redirects','_routes.json'].includes(path.basename(f)));
check(c.redirections_actives.length===0,'Redirection dans le registre');
check(redirects.length===0,'Fichier de routage ou redirection inattendu : '+redirects.join(', '));
const articles=r.sujets.flatMap(s=>[...s.contributions.map(x=>x.article_id),...(s.cloture.analysis_id?[s.cloture.analysis_id]:[])]);
const articleRoutes=articles.map(id=>({id,exists:fs.existsSync(htmlFile('/media/articles/'+id+'/'))}));
check(articles.length===35&&new Set(articles).size===35&&articleRoutes.every(x=>x.exists),'Routes des manuscrits divergentes');
check(p.items.length===674&&new Set(p.items.map(x=>x.cmsId)).size===674,'Corpus des pensées divergent');
check(p.collections.length===35&&new Set(p.collections.map(x=>x.collectionId)).size===35,'Recueils divergents');
const collectionRoutes=p.collections.map(x=>({id:x.collectionId,path:'/media/punchlines/recueils/'+x.articleId+'/',exists:fs.existsSync(htmlFile('/media/punchlines/recueils/'+x.articleId+'/'))}));
check(collectionRoutes.every(x=>x.exists),'Route historique de recueil absente');
const fiction=r.sujets.flatMap(s=>s.contributions);
const counts={subjects:r.sujets.length,fiction:fiction.length,valid:fiction.filter(x=>x.statut_rattachement==='valide').length,pending:fiction.filter(x=>x.statut_rattachement==='a_valider').length,closures:r.sujets.filter(s=>s.cloture.analysis_id).length,unassigned:r.inventaire_a_instruire.filter(x=>x.conversation===null&&x.subject_id===null).length,presentationReady:r.sujets.filter(s=>s.statut_presentation_v90==='valide').length};
check(JSON.stringify(counts)===JSON.stringify({subjects:25,fiction:33,valid:3,pending:30,closures:2,unassigned:10,presentationReady:0}),'Statuts du modèle divergents');
check(legacy.length===79&&new Set(legacy.map(x=>x.path)).size===79&&prospective.length===25,'Nombre de routes divergent');
const thoughtRoutes=p.items.map(t=>({id:t.cmsId,exists:fs.existsSync(htmlFile('/media/punchlines/'+t.cmsId+'/'))}));
check(thoughtRoutes.every(t=>t.exists),'Permalien historique de pensée absent');
for(const c of p.collections){
 const f=htmlFile('/media/punchlines/recueils/'+c.articleId+'/');
 if(!fs.existsSync(f))continue;
 const html=fs.readFileSync(f,'utf8');
 for(const t of p.items.filter(t=>t.collectionId===c.collectionId)){
  const anchor=t.author.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-'+t.key.split('|').at(-1)?.toLowerCase();
  check(html.includes('id="'+t.cmsId+'"'),'Ancre permanente absente '+t.cmsId);
  check(html.includes('id="'+anchor+'"'),'Ancre historique absente '+anchor);
 }
}
const trans=read('content/programmation/compatibilite-rattachements-transversaux-v90.json');
check(trans.relations.length===83&&trans.relations.every(e=>e.status==='candidate'&&e.visa===null),'Candidate promue');
const audit=read('docs/audit-rattachements-transversaux-v90-3f3a.json');
check(audit.totals.concordance===77&&audit.totals.reserve===6,'Qualifications divergentes');
console.log('3H : '+thoughtRoutes.filter(t=>t.exists).length+' permaliens de pensées compilés, ancres contrôlées, 83 candidates préservées.');

const report={baseline,contentFiles:Object.keys(hashes).length,identical,counts,thoughts:p.items.length,collections:p.collections.length,legacyResults,prospective,articleRoutes,collectionRoutes,thoughtRoutes,redirectFiles:redirects,errors};
fs.mkdirSync('recette-v9/model',{recursive:true});
fs.writeFileSync('recette-v9/model/resultats-modele.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({baseline,identical,counts,thoughts:p.items.length,collections:p.collections.length,legacyRoutes:legacyResults.length,legacyPresent:legacyResults.filter(x=>x.exists&&!x.redirect).length,prospectiveInactive:prospective.filter(x=>!x.exists).length,articleRoutes:articleRoutes.filter(x=>x.exists).length,collectionRoutes:collectionRoutes.filter(x=>x.exists).length,redirectFiles:redirects.length,errors}));
assert.deepEqual(errors,[]);
