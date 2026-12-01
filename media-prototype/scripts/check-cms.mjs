import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import { expectedArticleCount } from './admissions.mjs';
const root=path.resolve('..');
const config=parse(fs.readFileSync(path.join(root,'.pages.yml'),'utf8'),{maxAliasCount:10000});
const expected=["title","summary","body","format","traitement_editorial","references_documentaires","cycle","conversation","contexte","lecture_principale","perspective_principale","perspectives_secondaires","genre_narratif","code_editorial","unite_programmation","famille_decisionnelle","angle","reference_angle","signature_auteur","signature_biographie","signature_tonalite","signature_portrait","source_document_version","source_document_url","validation_document_url","validation_narrative","validation_documentaire","autorisation_publication","classification_reserve","tag_1","tag_2","tag_3","tag_4","tag_5","statut_editorial","interview_date","publication_date","updated_date","published","hero_image","image_alt","taille_image_liste","mise_en_avant","affichage_accueil","affichage_rubrique","source_profile","source_notice","methodology_specific","seo"],editable=new Set(["image_alt","taille_image_liste","mise_en_avant","affichage_accueil","affichage_rubrique","seo"]);
const collections=config.content.filter(c=>c.type==='collection'&&/^articles_/.test(c.name)&&c.name!=='articles_pilote_v1');
const errors=[];
const assert=(ok,msg)=>{if(!ok)errors.push(msg)};
assert(config.settings?.content?.merge===true,'Préservation des métadonnées inconnues désactivée');
assert(collections.length===20,'20 collections sectorielles attendues');
assert(new Set(collections.map(c=>c.path)).size===20,'Chemins CMS dupliqués');
let count=0;
for(const c of collections){
 const names=c.fields.map(f=>f.name), fields=new Map(c.fields.map(f=>[f.name,f]));
 assert(JSON.stringify(names)===JSON.stringify(expected),c.name+' : ordre ou champs non homogènes');
 assert(c.operations===false&&c.subfolders===false,c.name+' : opérations non protégées');
 for(const f of c.fields)assert(editable.has(f.name)?f.readonly!==true:f.readonly===true,c.name+' : protection '+f.name);
 assert(fields.get('body')?.type==='text',c.name+' : conversion riche du manuscrit');
 assert(fields.get('perspectives_secondaires')?.list===true,c.name+' : liste des perspectives');
 assert(fields.get('autorisation_publication')?.options?.values?.length===1&&fields.get('autorisation_publication').options.values[0].name==='preproduction_uniquement',c.name+' : autorisation publique proposée');
 for(const name of fs.readdirSync(path.join(root,c.path)).filter(n=>n.endsWith('.md'))){
  const source=fs.readFileSync(path.join(root,c.path,name),'utf8'),front=source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  assert(!!front,name+' : frontmatter absent');if(!front)continue;
  const d=parse(front[1]);count++;
  for(const key of Object.keys(d))assert(fields.has(key),name+' : champ non décrit '+key);
  for(const k of ['cycle','conversation','contexte','format','traitement_editorial','genre_narratif','lecture_principale','perspective_principale','statut_editorial','autorisation_publication'])if(d[k]!=null&&d[k]!==''){
   const allowed=fields.get(k)?.options?.values?.map(v=>typeof v==='string'?v:v.name)??[];
   assert(allowed.includes(d[k]),name+' : valeur hors options '+k+'='+d[k]);
  }
  assert(d.statut_editorial==='prepublication'&&d.published===true&&d.autorisation_publication==='preproduction_uniquement',name+' : autorisation non conforme');
 }
}
assert(count===expectedArticleCount,expectedArticleCount+' articles autorisés attendus : '+count);
const archive=config.content.find(c=>c.name==='articles_pilote_v1');
assert(archive?.operations===false&&archive?.subfolders===false&&archive.fields.every(f=>f.readonly===true),'Archive V1 non protégée');
const angleFile=config.content.find(c=>c.name==='referentiel_angles_e07');
const allReadonly=fields=>fields.every(f=>f.readonly===true&&(!f.fields||allReadonly(f.fields)));
assert(angleFile?.path==='content/programmation/angles.json'&&allReadonly(angleFile.fields),'Référentiel des angles non protégé');
if(errors.length){console.error(errors.join('\n'));process.exit(1)}
console.log('E05 CMS : '+collections.length+' collections, '+expected.length+' champs communs, '+count+' articles, métadonnées et manuscrits protégés dans les formulaires.');
