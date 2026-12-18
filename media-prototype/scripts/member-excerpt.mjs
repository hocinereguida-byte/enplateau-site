// MEM-01 — découpe non destructive du HTML réellement rendu.
import {parse} from 'parse5';
import {memberPolicy} from '../src/lib/member-policy.mjs';

const segmenter=new Intl.Segmenter('fr',{granularity:'word'});
const attribute=(node,name)=>node?.attrs?.find(a=>a.name===name)?.value;
const has=(node,name)=>node?.attrs?.some(a=>a.name===name);
const hidden=node=>has(node,'hidden')||attribute(node,'aria-hidden')==='true'||['script','style','template','noscript'].includes(node.tagName);
function visibleText(node){
 if(hidden(node))return '';
 if(node.nodeName==='#text')return node.value||'';
 return (node.childNodes||[]).map(visibleText).join(' ');
}
const words=node=>[...segmenter.segment(visibleText(node))].filter(s=>s.isWordLike).length;
function findBody(node){
 if(node.tagName==='article'&&typeof attribute(node,'data-article-id')==='string')return node;
 for(const child of node.childNodes||[]){const result=findBody(child);if(result)return result;}
 return null;
}
export function splitMemberArticle(html,{fraction=memberPolicy.excerptFraction}={}){
 if(typeof html!=='string'||!Number.isFinite(fraction)||fraction<=0||fraction>=1)throw new TypeError('HTML ou fraction invalide');
 const body=findBody(parse(html,{sourceCodeLocationInfo:true}));
 const start=body?.sourceCodeLocation?.startTag?.endOffset,end=body?.sourceCodeLocation?.endTag?.startOffset;
 if(!Number.isInteger(start)||!Number.isInteger(end)||start>=end)throw new Error('Corps public introuvable ou non délimité');
 const id=attribute(body,'data-article-id');
 const inner=html.slice(start,end);
 const nodes=body.childNodes??[];
 const counts=nodes.map(words);
 const total=counts.reduce((sum,n)=>sum+n,0);
 const target=total*fraction;
 let running=0,best=null;
 for(let i=0;i<nodes.length-1;i++){
  const node=nodes[i];running+=counts[i];
  const cut=node.sourceCodeLocation?.endOffset;
  // Coupure exclusivement après un bloc de texte complet ; jamais après un titre
  // ou à l'intérieur d'un dialogue, d'une citation, d'une liste ou d'un élément.
  if(!node.tagName||/^h[1-6]$/.test(node.tagName)||!counts[i]||running<=0||running>=total||!Number.isInteger(cut)||cut<=start||cut>=end)continue;
  const distance=Math.abs(running-target);
  if(!best||distance<best.distance||(distance===best.distance&&running<best.words)){
   best={cut,words:running,distance};
  }
 }
 if(!best)return {id,status:'manual',totalWords:total,reason:'Aucune coupure entre blocs utilisable'};
 const publicHtml=html.slice(start,best.cut),privateHtml=html.slice(best.cut,end);
 if(publicHtml+privateHtml!==inner)throw new Error('Découpe non réversible : '+id);
 const ratio=best.words/total;
 return {id,status:Math.abs(ratio-fraction)>memberPolicy.reviewDrift?'review':'ok',totalWords:total,publicWords:best.words,privateWords:total-best.words,ratio,cutOffset:best.cut,startOffset:start,endOffset:end,publicHtml,privateHtml};
}
