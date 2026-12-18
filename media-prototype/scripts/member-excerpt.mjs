// MEM-01 — découpe non destructive du HTML réellement rendu.
import {parse,parseFragment} from 'parse5';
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
export const countMemberFragmentWords=html=>words(parseFragment(html));
const hasClass=(node,name)=>attribute(node,'class')?.split(/\s+/).includes(name);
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
 function consider(cut,wordCount,wrapper=null){
  if(!Number.isInteger(cut)||cut<=start||cut>=end||wordCount<=0||wordCount>=total)return;
  const distance=Math.abs(wordCount-target);
  if(!best||distance<best.distance||(distance===best.distance&&((best.wrapper&&!wrapper)||(!best.wrapper===!wrapper&&wordCount<best.words))))best={cut,words:wordCount,distance,wrapper};
 }
 for(let i=0;i<nodes.length;i++){
  const node=nodes[i],loc=node.sourceCodeLocation;
  // Seul le dialogue structuré et validé autorise une coupure interne,
  // exclusivement après une réponse entière et avant un tour suivant.
  if(node.tagName==='div'&&hasClass(node,'interview-dialogue')&&attribute(node,'data-grand-dialogue')==='reviewed'&&loc?.startTag&&loc?.endTag){
   const kids=node.childNodes??[];let inside=0;
   for(let j=0;j<kids.length-1;j++){
    const child=kids[j];inside+=words(child);
    if(child.tagName==='div'&&hasClass(child,'interview-answer')&&inside<counts[i]){
     const next=kids.slice(j+1).find(k=>k.tagName);
     if(next&&hasClass(next,'interview-question'))consider(child.sourceCodeLocation?.endOffset,running+inside,loc);
    }
   }
  }
  running+=counts[i];
  // Aucun intertitre orphelin et aucune coupure dans un autre bloc.
  if(node.tagName&&!/^h[1-6]$/.test(node.tagName)&&counts[i])consider(loc?.endOffset,running);
 }
 if(!best)return {id,status:'manual',totalWords:total,reason:'Aucune coupure entre blocs utilisable'};
 const publicHtml=html.slice(start,best.cut),privateHtml=html.slice(best.cut,end);
 if(publicHtml+privateHtml!==inner)throw new Error('Découpe non réversible : '+id);
 const ratio=best.words/total;
 const wrapper=best.wrapper;
 const publicPreviewHtml=publicHtml+(wrapper?html.slice(wrapper.endTag.startOffset,wrapper.endTag.endOffset):'');
 const privateRenderHtml=(wrapper?html.slice(wrapper.startTag.startOffset,wrapper.startTag.endOffset):'')+privateHtml;
 return {id,status:Math.abs(ratio-fraction)>memberPolicy.reviewDrift?'review':'ok',totalWords:total,publicWords:best.words,privateWords:total-best.words,ratio,cutOffset:best.cut,startOffset:start,endOffset:end,publicHtml,privateHtml,publicPreviewHtml,privateRenderHtml,boundary:wrapper?'dialogue-turn':'block'};
}
