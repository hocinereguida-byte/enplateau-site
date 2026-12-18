import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {memberPolicy,safeMemberReturn} from '../src/lib/member-policy.mjs';
import {splitMemberArticle,countMemberFragmentWords} from './member-excerpt.mjs';

assert.equal(memberPolicy.enabled,false,'Activation interdite en MEM-01');
assert.deepEqual(memberPolicy.providers.map(p=>p.id),['google','linkedin_oidc','facebook','x','email']);
assert.equal(new Set(memberPolicy.providers.map(p=>p.id)).size,5);
assert.equal(safeMemberReturn('/media/articles/test/?from=home#suite'),'/media/articles/test/?from=home#suite');
for(const bad of [null,'','https://outside.example/','//outside.example/','/media/../../outside','/media/\\outside','/media/%2f%2foutside','/media/%5coutside','/media/%0d%0a','/media/%252e%252e','/media/../other','/media/\nabc'])assert.equal(safeMemberReturn(bad),'/media/','Redirection invalide : '+bad);
const fixture='<html><body><article data-article-id="fixture"><h2>Introduction</h2><p>Un deux trois quatre cinq six.</p><div class="dialogue"><p>Bonjour monde!</p><p>Un échange sans coupure.</p><span hidden>secret secret secret</span></div><h2>Conclusion</h2><p>Un autre paragraphe de conclusion.</p><p>Dernière phrase.</p></article></body></html>';
const cut=splitMemberArticle(fixture);
assert.equal(cut.id,'fixture');
assert.equal(cut.publicWords+cut.privateWords,cut.totalWords);
assert.equal(cut.publicHtml+cut.privateHtml,fixture.slice(cut.startOffset,cut.endOffset));
assert(!/<\/h[1-6]>\s*$/.test(cut.publicHtml),'Intertitre orphelin');
assert(!cut.publicHtml.includes('class="dialogue"')||cut.publicHtml.includes('Un échange sans coupure.'),'Dialogue amputé');
assert(!cut.privateHtml.includes('class="dialogue"')||cut.privateHtml.includes('Un échange sans coupure.'),'Dialogue amputé');
const reviewed='<article data-article-id="turn"><p>Introduction</p><div class="interview-dialogue" data-grand-dialogue="reviewed"><div class="interview-turn interview-question"><p>Question ici</p></div><div class="interview-turn interview-answer"><p>Réponse entière maintenant</p></div><div class="interview-turn interview-question"><p>Question suivante</p></div><div class="interview-turn interview-answer"><p>Réponse suivante entière ici</p></div></div><p>Et quelques mots de conclusion.</p></article>';
const turn=splitMemberArticle(reviewed);
assert.equal(turn.boundary,'dialogue-turn');
assert.equal(turn.publicWords,6);
assert.equal(turn.publicHtml+turn.privateHtml,reviewed.slice(turn.startOffset,turn.endOffset));
assert(turn.publicPreviewHtml.endsWith('</div></div>'));
assert(turn.privateRenderHtml.includes('Question suivante')&&!turn.publicPreviewHtml.includes('Question suivante'));
assert.equal(countMemberFragmentWords(turn.publicPreviewHtml),turn.publicWords);
assert.equal(countMemberFragmentWords(turn.privateRenderHtml),turn.privateWords);
assert.equal(splitMemberArticle('<article data-article-id="x"><p>Bloc unique.</p></article>').status,'manual');
assert.throws(()=>splitMemberArticle('<article><p>Manquant</p></article>'));
console.log('MEM-01 : politique, cinq fournisseurs, redirections internes et coupure réversible testés.');
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):e.name==='index.html'?[path.join(dir,e.name)]:[]);}
const prototype=fs.readFileSync('dist/media/essais/membres/index.html','utf8');
assert(prototype.includes('data-member-preview="MEM-01"')&&prototype.includes('name="robots" content="noindex,nofollow"'));
for(const provider of memberPolicy.providers){
 const control=prototype.match(new RegExp('<button\\b[^>]*data-provider="'+provider.id+'"[^>]*>'))?.[0]??'';
 assert(control&&/\bdisabled(?:=|\s|>)/.test(control),'Aperçu doit rester inactif : '+provider.id);
}
assert(!/<form\b/.test(prototype),'Collecte non autorisée dans la maquette');
const files=walk('dist/media/articles');
assert(files.length>0,'Corpus généré absent');
const results=files.map(file=>{
 const html=fs.readFileSync(file,'utf8'),result=splitMemberArticle(html);
 if(result.status!=='manual'){
  assert.equal(result.publicHtml+result.privateHtml,html.slice(result.startOffset,result.endOffset),'Corps modifié : '+result.id);
  assert(result.publicWords>0&&result.privateWords>0,'Coupure sans deux parties : '+result.id);
  assert.equal(countMemberFragmentWords(result.publicPreviewHtml),result.publicWords,'Extrait autonome : '+result.id);
  assert.equal(countMemberFragmentWords(result.privateRenderHtml),result.privateWords,'Suite autonome : '+result.id);
 }
 return result;
});
assert.equal(new Set(results.map(r=>r.id)).size,results.length,'Articles dupliqués');
const counts={ok:0,review:0,manual:0};for(const r of results)counts[r.status]++;
const ratios=results.filter(r=>r.status!=='manual').map(r=>r.ratio);
const pct=n=>(100*n).toFixed(1)+'%';
assert(ratios.length>0,'Aucune coupure');
console.log('MEM-01 : '+files.length+' articles contrôlés ; '+counts.ok+' dans la tolérance ; '+counts.review+' à revoir ; '+counts.manual+' à découper manuellement.');
console.log('MEM-01 : '+results.filter(r=>r.boundary==='dialogue-turn').length+' découpes entre tours de dialogue complets.');
console.log('MEM-01 : part publique min '+pct(Math.min(...ratios))+' ; moyenne '+pct(ratios.reduce((a,b)=>a+b,0)/ratios.length)+' ; max '+pct(Math.max(...ratios))+'.');
for(const r of results.filter(r=>r.status!=='ok'))console.log('MEM-01 revue : '+r.id+' '+r.status+(r.ratio?' '+pct(r.ratio):''));
// Audit seulement : ni écriture de dist, ni export public du texte restant.
