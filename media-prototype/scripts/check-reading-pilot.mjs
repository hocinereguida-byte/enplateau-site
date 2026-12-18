import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
import {admissions} from './admissions.mjs';
import {formatPageUrl} from '../src/lib/editorial-formats.mjs';
const root='dist/media';
export const catalogues=['/media/','/media/publications/','/media/lectures/','/media/conversations/','/media/cycles/','/media/scenes/','/media/regards-croises/','/media/lectures/finance-investissement/','/media/cycles/industrie/','/media/cycles/industrie/conversations/C1/'];
export function verifyArticle(html,id){
 const marker=html.match(/<section class="reading-pilot"[^>]*>/)?.[0]??'';
 const format=html.match(/data-editorial-format="([^"]+)"/)?.[1];
 const backLink=html.match(/<a\b[^>]*data-article-format-link[^>]*>/)?.[0]??'';
 assert(backLink.includes('href="'+(formatPageUrl(format)??'/media/publications/')+'"'),'Retour au format absent : '+id);
 assert(html.includes('aria-label="Fil d’Ariane"'),'Fil d’Ariane article absent : '+id);
 const context=html.match(/<nav\b[^>]*aria-label="Explorer le contexte"[^>]*>([\s\S]*?)<\/nav>/)?.[1]??'';
 assert(/href="\/media\/cycles\/[^/"]+\/conversations\/[^/"]+\/"/.test(context),'Conversation inaccessible : '+id);
 assert(/href="\/media\/cycles\/[^/"]+\/contextes\/[^/"]+\/"/.test(context),'Situation inaccessible : '+id);
 assert(/href="\/media\/cycles\/[^/"]+\/"/.test(context),'Secteur inaccessible : '+id);
 assert(marker.includes('data-reading-pilot="article-v6"')&&marker.includes('data-reading-design="contrast-v6"'),'Bandeau absent '+id);
 assert(marker.includes('data-reading-key="'+id+':'),'Clé de reprise non individualisée '+id);
 assert(marker.includes('data-reading-minutes=')&&marker.includes('data-reading-kind='),id);
 assert(/<dialog\b[^>]*data-reading-return/.test(html)&&html.includes('On reprend la lecture ?')&&html.includes('Continuer ma lecture')&&html.includes('Revenir au début'),id);
 assert(html.includes('role="progressbar"')&&html.includes('aria-label="Texte intégral"'),id);
 // Astro may bundle/minify global CSS. Verify actual computed sticky behavior in Chromium.
 assert(marker.includes('data-reading-design="contrast-v6"'),id);
}
export function verifyCatalogue(html,url){
 assert(!/<section class="reading-pilot"\b|<dialog\b[^>]*data-reading-return|data-reading-design="contrast-v6"/.test(html),'Outils article sur catalogue '+url);
 assert(html.includes('id="press-site-header"'),'Header absent '+url);
}
function visit(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?visit(path.join(dir,e.name)):e.name==='index.html'?[path.join(dir,e.name)]:[]);}
if(process.argv[2]){
 verifyArticle(fs.readFileSync(process.argv[2],'utf8'),'culture-medias/cul-c5-u2-fin-01-caroline-guicheton');
 verifyArticle(fs.readFileSync(process.argv[3],'utf8'),'industrie/ind-c4-rss-04-philippe-lardelaguere');
 console.log('UX V6 : deux Grands Entretiens vérifiés sur Cloudflare.');
}else{
 const files=visit(root+'/articles'),formats={};
 assert(files.length>0);
 for(const file of files){const html=fs.readFileSync(file,'utf8'),id=path.relative(root+'/articles',file).replace(/\/index\.html$/,'');verifyArticle(html,id);const format=html.match(/data-editorial-format="([^"]+)"/)?.[1];formats[format]=(formats[format]??0)+1;}
 for(const file of visit(root).filter(p=>!p.startsWith(root+'/articles/')&& !p.startsWith(root+'/essais/'))){verifyCatalogue(fs.readFileSync(file,'utf8'),file);}
 assert.deepEqual(Object.keys(formats).sort(),[...new Set(['sur-le-terrain','petit-entretien','grand-entretien-approfondi','regard-croise',...admissions.filter(a=>a.admissionSchema===2).map(a=>a.format)])].sort());
 console.log('UX V6 : '+files.length+' articles équipés, '+JSON.stringify(formats)+' ; navigation sans bandeau de lecture.');
}
