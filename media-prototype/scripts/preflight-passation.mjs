// PA-03 — Préflight de passation en lecture seule. Aucun texte candidat ni autorisation dans le dépôt.
// Utilisation : node media-prototype/scripts/preflight-passation.mjs --manifest /chemin/prive/registre.txt [--evidence /chemin/prive/preuves.json]
// Exécuter depuis un checkout de la base voulue. Les preuves sont privées, hors Git ; jamais de contenu de manuscrit dans stdout.
// Le JSON evidence est indexé par ID Drive. publicParagraphs : tableau exact avec liminaires, hors références finales et annexes.
// publicSha256 = SHA-256 UTF-8 du texte LF. Ne pas confondre avec l'empreinte Markdown E06 ou le corps E07.6.
// Les URLs de preuves sont des références à vérifier par l'éditorial, non des visas générés. Aucun état « admis » n'est produit.
// --self-test : tests synthétiques du module. Aucun changement de build, registre, statut, branche cible ni workflow.
// Le format B/P ne peut être admis par cet outil ; les nouveaux codes, angles et routes doivent être approuvés et instruits séparément.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {allEditorialAdmissions} from '../src/lib/editorial-admissions.mjs';
const caps={"Reportage":5000,"Interview":10000,"Décryptage":30000,"Benchmark":10000,"Perspective":10000};
function parseManifest(text){
 const lines=text.replace(/\r\n/g,"\n").replace(/^\uFEFF/,"").split("\n"), rows=[];
 for(let i=0;i<lines.length;i++){
  const m=lines[i].match(/^(\d+) \| (Reportage|Interview|Décryptage|Benchmark|Perspective) \| (.+)$/);
  if(!m||!lines[i+1]?.startsWith("Candidat "))continue;
  const c=lines[i+1].match(/^Candidat (V[\d.]+) : https:\/\/docs\.google\.com\/document\/d\/([\w-]+)\/edit$/);
  if(!c)throw Error("Référence candidat invalide ligne "+(i+2));
  const target=lines[i+2]||"";
  const t=target.match(/^Cible registre (E06|E07\.2) : ([^|]+) \| ([^|]+) \| ([^|]+) \| https:\/\/docs\.google\.com\/document\/d\/([\w-]+)\/edit$/);
  if(!t&&!target.startsWith("Cible/code/angle : à établir"))throw Error("Cible non reconnue ligne "+(i+3));
  rows.push({n:+m[1],format:m[2],label:m[3],version:c[1],driveId:c[2],target:t?{lock:t[1],code:t[2],path:t[3],version:t[4],driveId:t[5]}:null});
 }
 if(!rows.length)throw Error("Registre vide");
 if(new Set(rows.map(r=>r.n)).size!==rows.length||new Set(rows.map(r=>r.driveId)).size!==rows.length)throw Error("Doublon de numéro ou source Drive");
 if(rows.some((r,i)=>r.n!==i+1))throw Error("Numérotation non continue");
 const paths=rows.filter(r=>r.target).map(r=>r.target.path);
 if(new Set(paths).size!==paths.length)throw Error("Doublon de chemin cible");
 return rows;
}
function parseLegacy(text){
 return text.split(/\r?\n/).flatMap(line=>{
  const m=line.trim().match(/^"([^"]+\.md\|[^"]+)",?$/);if(!m)return [];
  const f=m[1].split("|");if(f.length!==11)throw Error("Ligne de classification non reconnue : "+f[0]);
  return [{path:f[0],code:f[1],version:f[3],driveId:f[10]}];
 });
}
function verifyRegistry(rows,locks,legacy,admissions){
 return rows.map(r=>{
  const issues=[];
  if(!r.target)issues.push("NOUVELLE_ADMISSION_CODE_ANGLE_A_VALIDER");
  else{
   const t=r.target;
   if(!/^[a-z0-9-]+\/[a-z0-9-]+\.md$/.test(t.path))issues.push("CHEMIN_INVALIDE");
   const reg=t.lock==="E06"?legacy:admissions;
   const hit=reg.filter(e=>e.path===t.path);
   if(hit.length!==1)issues.push("CIBLE_ABSENTE_OU_AMBIGUE");
   else if(["code","version","driveId"].some(k=>hit[0][k]!==t[k]))issues.push("BASE_DIVERGENTE");
   if(t.lock==="E06"&&!Object.hasOwn(locks,t.path))issues.push("VERROU_E06_ABSENT");
  }
  return {...r,issues};
 });
}
function inspectEvidence(row,evidence,hash){
 const issues=[...row.issues], item=evidence?.[row.driveId];
 let volume=null,sourceSha256=null;
 if(!item){issues.push("SOURCE_EXACTE_ET_PREUVES_NON_FOURNIES");return {n:row.n,format:row.format,driveId:row.driveId,target:row.target?.path??null,volume,sourceSha256,issues,status:"A_INSTRUIRE"}}
 if(item.driveId!==row.driveId||item.version!==row.version)issues.push("IDENTITE_SOURCE_DIVERGENTE");
 if(!Array.isArray(item.publicParagraphs)||!item.publicParagraphs.length||item.publicParagraphs.some(p=>typeof p!=="string"))issues.push("TEXTE_CANONIQUE_ABSENT");
 else{
  // publicParagraphs inclut les liminaires ; les références finales sont fournies séparément.
  const text=item.publicParagraphs.join("\n");volume=text.length;sourceSha256=hash(text);
  if(volume>caps[row.format])issues.push("PLAFOND_DEPASSE");
  if(item.publicSha256!==sourceSha256)issues.push("EMPREINTE_SOURCE_NON_CONCORDANTE");
  if(item.publicParagraphs.some(p=>/^(Note interne|Annexe interne|Annexes internes)(?:\s|$)/i.test(p.trim())))issues.push("ANNEXE_INTERNE_DANS_TEXTE_PUBLIC");
 }
 if(!Array.isArray(item.references)||item.references.some(p=>typeof p!=="string"))issues.push("REFERENCES_NON_RENSEIGNEES");
 if(typeof item.dialoguesApplicable!=="boolean")issues.push("APPLICABILITE_E07_6_NON_RENSEIGNEE");
 if(item.dialoguesApplicable===true&&!item.e076Url)issues.push("RELEVE_E07_6_ABSENT");
 if(!item.visaUrl||!item.admissionAuthorizationUrl)issues.push("PREUVES_EDITORIALES_NON_RENSEIGNEES");
 if(row.target?.lock==="E06"&&!item.successionAuthorizationUrl)issues.push("SUCCESSION_E06_NON_DOCUMENTEE");
 return {n:row.n,format:row.format,driveId:row.driveId,target:row.target?.path??null,volume,sourceSha256,issues,status:issues.length?"A_INSTRUIRE":"CONTROLE_MECANIQUE_POSITIF_NON_ADMIS"};
}
function selfTest(hash){
 const fake="01 | Interview | Exemple\nCandidat V1.1 : https://docs.google.com/document/d/abc/edit\nCible registre E06 : X-01 | secteur/article.md | V1.0 | https://docs.google.com/document/d/ancien/edit\nÉtat : Substitution à instruire.\n02 | Benchmark | Exemple 2\nCandidat V1.0 : https://docs.google.com/document/d/def/edit\nCible/code/angle : à établir ; aucun slug inventé.";
 const rows=parseManifest(fake),old=[{path:"secteur/article.md",code:"X-01",version:"V1.0",driveId:"ancien"}], locks={"secteur/article.md":{}};
 const checked=verifyRegistry(rows,locks,old,[]);
 const assert=(ok,s)=>{if(!ok)throw Error("Autotest PA03 : "+s)};
 assert(rows.length===2,"lecture");
 assert(checked[0].issues.length===0,"correspondance E06");
 assert(checked[1].issues.includes("NOUVELLE_ADMISSION_CODE_ANGLE_A_VALIDER"),"nouvelle admission");
 assert(verifyRegistry(rows,{},old,[])[0].issues.includes("VERROU_E06_ABSENT"),"verrou manquant");
 assert(verifyRegistry(rows,locks,[{...old[0],version:"V0.1"}],[])[0].issues.includes("BASE_DIVERGENTE"),"version divergente");
 assert(inspectEvidence(checked[0],{},hash).status==="A_INSTRUIRE","absence de preuve");
 const paragraphs=["Titre","Texte"]; const ev={abc:{driveId:"abc",version:"V1.1",publicParagraphs:paragraphs,publicSha256:hash(paragraphs.join("\n")),references:[],dialoguesApplicable:false,visaUrl:"test",admissionAuthorizationUrl:"test",successionAuthorizationUrl:"test"}};
 assert(inspectEvidence(checked[0],ev,hash).status==="CONTROLE_MECANIQUE_POSITIF_NON_ADMIS","contrôle non assimilé à admission");
 const long={...ev.abc,publicParagraphs:["x".repeat(10001)]};
 assert(inspectEvidence(checked[0],{abc:long},hash).issues.includes("PLAFOND_DEPASSE"),"plafond");
 assert(inspectEvidence(checked[0],{abc:long},hash).issues.includes("EMPREINTE_SOURCE_NON_CONCORDANTE"),"empreinte");
 assert(inspectEvidence(checked[0],{abc:{...ev.abc,dialoguesApplicable:true}},hash).issues.includes("RELEVE_E07_6_ABSENT"),"E07.6");
 let dupe=false;try{parseManifest(fake.replace("/d/def/","/d/abc/"))}catch{dupe=true}assert(dupe,"doublon de source");
 return 11;
}
const hash=s=>createHash('sha256').update(s,'utf8').digest('hex');
const args=process.argv.slice(2);
if(args.includes('--self-test')) { console.log('PA03 : '+selfTest(hash)+' autotests positifs.'); process.exit(0); }
const arg=name=>{const i=args.indexOf(name);return i<0?null:args[i+1]};
const manifest=arg('--manifest');
if(!manifest)throw Error('Usage : --manifest /chemin/prive/registre.txt [--evidence /chemin/prive/preuves.json]');
const root=fileURLToPath(new URL('../../',import.meta.url));
const sha=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
const text=fs.readFileSync(manifest,'utf8');
const legacy=parseLegacy(fs.readFileSync(path.join(root,'media-prototype/scripts/check-classification.mjs'),'utf8'));
const locks=JSON.parse(fs.readFileSync(path.join(root,'media-prototype/editorial-locks.json'),'utf8')).articles;
const rows=verifyRegistry(parseManifest(text),locks,legacy,allEditorialAdmissions);
const evidencePath=arg('--evidence');
const evidence=evidencePath?JSON.parse(fs.readFileSync(evidencePath,'utf8')):{};
const report=rows.map(r=>inspectEvidence(r,evidence,hash));
console.log(JSON.stringify({schema:1,baseSha:sha,mode:'LECTURE_SEULE',candidates:report.length,substitutions:rows.filter(r=>r.target).length,newAdmissions:rows.filter(r=>!r.target).length,mechanicallyPositive:report.filter(r=>r.status==='CONTROLE_MECANIQUE_POSITIF_NON_ADMIS').length,report},null,2));
process.exitCode=report.some(r=>r.issues.length)?2:0;
