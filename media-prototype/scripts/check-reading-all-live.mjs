import assert from 'node:assert/strict';
import fs from 'node:fs';import path from 'node:path';
const [base,sha]=process.argv.slice(2);
const visit=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?visit(path.join(dir,e.name)):e.name.endsWith('.md')?[path.join(dir,e.name)]:[]);
const catalogues=['/media/','/media/publications/','/media/lectures/','/media/conversations/','/media/cycles/','/media/scenes/','/media/regards-croises/','/media/cycles/industrie/','/media/lectures/finance-investissement/','/media/cycles/industrie/conversations/C1/'];
const urls=visit('../content/articles').map(p=>'/media/articles/'+path.relative('../content/articles',p).slice(0,-3)+'/');
const tasks=[...urls.map(url=>({url,article:true})),...catalogues.map(url=>({url,article:false}))];
for(let i=0;i<tasks.length;i+=6)await Promise.all(tasks.slice(i,i+6).map(async({url,article})=>{
 const r=await fetch(base+url+'?check='+sha,{headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(20000)});
 assert(r.ok,'Route '+url+' : '+r.status);const html=await r.text();
 if(article){assert(/<section class="reading-pilot"[^>]*data-reading-design="contrast-v6"/.test(html),'Bandeau absent '+url);assert(html.includes('Continuer ma lecture')&&html.includes('data-reading-key="'+url.slice('/media/articles/'.length,-1)+':'),url);}
 else{assert(!/<section class="reading-pilot"|data-reading-design="contrast-v6"/.test(html),url);assert(html.includes('id="press-site-header"'),url);}
}));
console.log('UX V6 Cloudflare : '+urls.length+' articles et '+catalogues.length+' pages de navigation vérifiés.');
