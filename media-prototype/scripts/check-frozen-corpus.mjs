import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import { admissions } from './admissions.mjs';

const root=fileURLToPath(new URL('../../',import.meta.url));
const dir=path.join(root,'content/articles');
const manifestPath=path.join(root,'media-prototype/editorial-locks.json');
const editable=new Set(['image_alt','taille_image_liste','mise_en_avant','affichage_accueil','affichage_rubrique','seo']);
const hash=s=>createHash('sha256').update(s,'utf8').digest('hex');
function stable(v){
 if(Array.isArray(v))return v.map(stable);
 if(v!==null&&typeof v==='object')return Object.fromEntries(Object.keys(v).sort().map(k=>[k,stable(v[k])]));
 return v;
}
function files(folder,prefix=''){
 return fs.readdirSync(folder,{withFileTypes:true}).flatMap(e=>{
  const relative=prefix+e.name,full=path.join(folder,e.name);
  if(e.isSymbolicLink())throw Error('Lien symbolique interdit dans le corpus : '+relative);
  if(e.isDirectory())return files(full,relative+'/');
  return e.isFile()&&e.name.endsWith('.md')?[relative]:[];
 }).sort();
}
function fingerprint(source){
 const normalized=source.replace(/\r\n/g,'\n');
 const m=normalized.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
 if(!m)throw Error('Frontmatter absent ou invalide');
 const metadata=parse(m[1],{uniqueKeys:true});
 if(!metadata||typeof metadata!=='object'||Array.isArray(metadata))throw Error('Frontmatter invalide');
 const core=Object.fromEntries(Object.entries(metadata).filter(([k])=>!editable.has(k)));
 return {body:hash(m[2]),metadata:hash(JSON.stringify(stable(core)))};
}
function snapshot(){
 return Object.fromEntries(files(dir).map(name=>[name,fingerprint(fs.readFileSync(path.join(dir,name),'utf8'))]));
}
// Recette différentielle sur des données en mémoire, sans modifier les sources.
function selfTest(){
 const fixture='---\ntitle: "Fiction de test"\nsource_document_version: "V1.0"\nautorisation_publication: preproduction_uniquement\nimage_alt: "Ancien texte"\nseo:\n  seo_title: "Titre SEO"\n---\n\nPar Auteur\n\nCorps figé.\n';
 const baseline=fingerprint(fixture);
 const same=(a,b)=>a.body===b.body&&a.metadata===b.metadata;
 const assert=(ok,label)=>{if(!ok)throw Error('Autotest E06 : '+label)};
 assert(same(baseline,fingerprint(fixture.replace('Ancien texte','Nouveau texte').replace('Titre SEO','SEO révisé'))),'présentation permise');
 assert(same(baseline,fingerprint(fixture.replace('title: "Fiction de test"',"title: 'Fiction de test'").replace(/\n/g,'\r\n'))),'sérialisation YAML équivalente');
 assert(fingerprint(fixture.replace('Corps figé.','Corps modifié.')).body!==baseline.body,'corps modifié détecté');
 assert(fingerprint(fixture.replace('V1.0','V2.0')).metadata!==baseline.metadata,'version modifiée détectée');
 assert(fingerprint(fixture.replace('preproduction_uniquement','publication_publique')).metadata!==baseline.metadata,'autorisation modifiée détectée');
 assert(fingerprint(fixture.replace('source_document_version: "V1.0"\n','')).metadata!==baseline.metadata,'champ supprimé détecté');
 assert(fingerprint(fixture.replace('image_alt:','champ_inconnu: x\nimage_alt:')).metadata!==baseline.metadata,'champ inconnu ajouté détecté');
 let invalid=false;try{fingerprint(fixture.replace('title: "Fiction de test"','title: "Fiction de test"\ntitle: "Doublon"'))}catch{invalid=true}
 assert(invalid,'clé YAML dupliquée détectée');
 console.log('E06 : 8 autotests différentiels réussis (2 modifications permises, 6 anomalies détectées).');
}

if(process.argv.includes('--snapshot')){
 console.log(JSON.stringify(snapshot(),null,2));
}else{
 selfTest();
 const expected=JSON.parse(fs.readFileSync(manifestPath,'utf8'));
 const actual=snapshot(),errors=[];
 if(expected.schema!==1||typeof expected.articles!=='object')throw Error('Registre d’empreintes invalide');
 if(Object.keys(expected.articles).length!==32)errors.push('Le corpus historique E06 doit rester à 32 articles.');
 const entries={...expected.articles};
 for(const a of admissions){
  if(Object.hasOwn(entries,a.path))errors.push('Admission en collision avec un verrou historique : '+a.path);
  else entries[a.path]={body:a.bodySha256,metadata:a.metadataSha256};
 }
 const successions=JSON.parse(fs.readFileSync(path.join(root,'media-prototype/editorial-successions.json'),'utf8'));
 if(successions.schema!==1||!successions.articles||Array.isArray(successions.articles))throw Error('Registre de successions invalide');
 for(const [name,s] of Object.entries(successions.articles)){
  const prior=entries[name];
  if(!prior||prior.body!==s.previous?.body||prior.metadata!==s.previous?.metadata||!s.from||!s.to||s.from===s.to||s.authorization!=='Direction 2026-12-18 — preproduction uniquement'||!/^https:\/\/docs\.google\.com\/document\/d\//.test(s.source)||!['body','metadata'].every(k=>/^[a-f0-9]{64}$/.test(s[k]))) {errors.push('Succession non autorisée ou incohérente : '+name);continue;}
  const current=parse(fs.readFileSync(path.join(dir,name),'utf8').replace(/\r\n/g,'\n').match(/^---\n([\s\S]*?)\n---\n/)[1]);
  if(current.source_document_version!==s.to||current.source_document_url!==s.source||current.autorisation_publication!=='preproduction_uniquement'){errors.push('Métadonnées de succession divergentes : '+name);continue;}
  entries[name]={body:s.body,metadata:s.metadata};
 }
 for(const name of new Set([...Object.keys(entries),...Object.keys(actual)])){
  if(!entries[name]||!actual[name])errors.push('Article ajouté, supprimé ou renommé : '+name);
  else for(const key of ['body','metadata'])if(actual[name][key]!==entries[name][key])errors.push((key==='body'?'Corps figé':'Métadonnées figées')+' modifié : '+name);
 }
 if(Object.keys(entries).length!==32+admissions.length)errors.push('Nombre d’entrées autorisées incohérent.');
 const settings=fs.readFileSync(path.join(root,'media-prototype/src/lib/site-settings.ts'),'utf8');
 if(!/\benvironment:\s*'preview'\s+as const/.test(settings)||!/\bindexable:\s*false\b/.test(settings)||!/\banalyticsToken:\s*''/.test(settings))errors.push('Configuration de préproduction modifiée : visa de publication distinct requis.');
 if(errors.length){console.error(errors.join('\n'));process.exit(1)}
 console.log('E06 : '+Object.keys(actual).length+' manuscrits et métadonnées protégés par SHA-256 ; préproduction non indexable.');
}
