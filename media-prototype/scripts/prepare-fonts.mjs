// Fontsource 5.3.0 : assembler les polices existantes en fichiers locaux.
// Aucun téléchargement côté navigateur. Sous-ensembles latin et latin étendu.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const out=path.join(root,'public/fonts');
fs.mkdirSync(out,{recursive:true});
const families=[["space-grotesk",[500,600,700]],["ibm-plex-sans",[400,500,600,700]],["ibm-plex-mono",[400,500,600]],["playfair-display",[500,600,700]]];
const chunks=[],copied=new Set();
function appendFaces(pkg,css,pattern,rename){
 const base=path.join(root,'node_modules',pkg);
 const source=fs.readFileSync(path.join(base,css),'utf8');
 const faces=[...source.matchAll(/@font-face\s*\{[^}]+\}/g)].map(m=>m[0]).filter(face=>pattern.test(face));
 if(!faces.length)throw Error('Polices absentes : '+pkg+'/'+css);
 for(let face of faces){
  if(!/unicode-range\s*:/.test(face))throw Error('Plage Unicode absente : '+pkg+'/'+css);
  if(rename)face=face.replaceAll('Literata Variable','Literata');
  const assets=[...face.matchAll(/url\((?:['"])?\.\/files\/([^)'"]+)(?:['"])?\)/g)];
  if(!assets.length||!assets.some(m=>m[1].endsWith('.woff2')))throw Error('WOFF2 absent : '+pkg+'/'+css);
  face=face.replace(/url\((?:['"])?\.\/files\/([^)'"]+)(?:['"])?\)/g,(_,name)=>{
   if(!/^[a-z0-9-]+\.woff2?$/i.test(name))throw Error('Nom de police inattendu : '+name);
   if(!copied.has(name)){fs.copyFileSync(path.join(base,'files',name),path.join(out,name));copied.add(name);}
   return "url('/fonts/"+name+"')";
  });
  chunks.push(face);
 }
}
for(const [family,weights] of families){
 const pkg='@fontsource/'+family;
 // Les feuilles par graisse conservent les unicode-range ; éviter de charger le latin étendu inutilement.
 for(const weight of weights)appendFaces(pkg,weight+'.css',new RegExp('/'+family+'-latin(?:-ext)?-'+weight+'-normal\\.woff2'),false);
 fs.copyFileSync(path.join(root,'node_modules',pkg,'LICENSE'),path.join(out,family+'-LICENSE.txt'));
}
const lit='@fontsource-variable/literata';
appendFaces(lit,'opsz.css',/\/literata-latin(?:-ext)?-opsz-normal\.woff2/,true);
fs.copyFileSync(path.join(root,'node_modules',lit,'LICENSE'),path.join(out,'literata-LICENSE.txt'));
fs.writeFileSync(path.join(out,'sda-fonts.css'),'/* Fontsource 5.3.0 — OFL 1.1 ; licences dans /fonts/ */\n'+chunks.join('\n\n')+'\n');
if(chunks.length!==28)throw Error('Nombre de déclarations de police inattendu : '+chunks.length);
console.log('Polices locales : '+chunks.length+' déclarations, '+copied.size+' fichiers et 5 licences.');
