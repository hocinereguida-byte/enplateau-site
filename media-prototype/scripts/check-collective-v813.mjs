import fs from 'node:fs';import assert from 'node:assert/strict';
const {items}=JSON.parse(fs.readFileSync('../content/punchlines/preprod.json','utf8'));
const expected=[30,28,29,31,29,33,19,24,16,18,18,20];
const articles=["industrie/ind-c1-cst-01-brouillon","ess/cmd-naf-08-ess-c2-u1-blanchisserie","tourisme/tou-c3-u1-tec-01-gwenaelle-libertec","immobilier/imm-c1-rc-02-thomas","mobilites/mob-c2-u3-str-01-michel-geai-de-cabrio","culture-medias/cmd-naf-15","services-entreprises/b2b-c1-u2-str-01-arnaud-lambissieux","sante/cmd-naf-10","culture-medias/cul-c5-u2-fin-01-caroline-guicheton","action-publique/cmd-naf-14","social-medicosocial/cmd-naf-11","internationalisation/cmd-naf-09"];
assert.equal(items.length,295);assert.equal(new Set(items.map(p=>p.key)).size,295);assert.equal(new Set(items.map(p=>p.text)).size,295);
const read=route=>fs.readFileSync('dist'+route+'index.html','utf8');
for(let i=0;i<articles.length;i++){const id=articles[i],entries=items.filter(p=>p.articleId===id);
assert.equal(entries.length,expected[i],id);assert.equal(new Set(entries.map(p=>p.author)).size,6,id);assert(entries.every(p=>p.collectionId==='recueil-collectif-'+String(i+1).padStart(2,'0')));
const route='/media/punchlines/recueils/'+id+'/';const html=read(route);assert(html.includes('RECUEIL COLLECTIF'));assert(html.includes(expected[i]+' pensées · 6 signatures'));assert(read('/media/articles/'+id+'/').includes('href="'+route+'"'));
for(const author of new Set(entries.map(p=>p.author)))assert(html.includes('data-pl84-author="'+author+'"'));
}
assert.equal(new Set(items.map(p=>p.articleId)).size,12);
console.log('V8.13 : 295 pensées, douze recueils, six signatures par recueil, liens réciproques vérifiés.');
