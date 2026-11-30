import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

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
if(process.argv.includes('--snapshot')){
 console.log(JSON.stringify(snapshot(),null,2));
}else{
 const expected=JSON.parse(fs.readFileSync(manifestPath,'utf8'));
 const actual=snapshot(),errors=[];
 if(expected.schema!==1||typeof expected.articles!=='object')throw Error('Registre d’empreintes invalide');
 const entries=expected.articles;
 for(const name of new Set([...Object.keys(entries),...Object.keys(actual)])){
  if(!entries[name]||!actual[name])errors.push('Article ajouté, supprimé ou renommé : '+name);
  else for(const key of ['body','metadata'])if(actual[name][key]!==entries[name][key])errors.push((key==='body'?'Corps figé':'Métadonnées figées')+' modifié : '+name);
 }
 if(Object.keys(entries).length!==32)errors.push('Le corpus actuel doit compter 32 articles.');
 const settings=fs.readFileSync(path.join(root,'media-prototype/src/lib/site-settings.ts'),'utf8');
 if(!/\benvironment:\s*'preview'\s+as const/.test(settings)||!/\bindexable:\s*false\b/.test(settings)||!/\banalyticsToken:\s*''/.test(settings))errors.push('Configuration de préproduction modifiée : visa de publication distinct requis.');
 if(errors.length){console.error(errors.join('\n'));process.exit(1)}
 console.log('E06 : '+Object.keys(actual).length+' manuscrits et métadonnées protégés par SHA-256 ; préproduction non indexable.');
}
