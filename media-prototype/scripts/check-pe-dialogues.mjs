import fs from 'node:fs';
import assert from 'node:assert/strict';
const decode=s=>s.replace(/&#(x[0-9a-f]+|\d+);/gi,(_,v)=>String.fromCodePoint(v[0].toLowerCase()==='x'?parseInt(v.slice(1),16):Number(v))).replace(/&apos;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&nbsp;/g,'\u00a0').replace(/&amp;/g,'&');
const plain=s=>decode(s.replace(/<[^>]*>/g,'')).trim();
const cases=[
 {path:'industrie/ind-c1-cst-01-brouillon',count:189,expected:[
 ["Jean Toksik","Vous avez trouvé facilement ?"],
 ["Marc Voitou","Oui. Votre assistante m'a offert un café."],
 ["Jean Toksik","Elle est bien, hein ? Je lui ai dit : « Fais boire les invités. Après, ils osent plus partir. »"],
 ["Marc Voitou","Moi, tant que c'est gratuit, je peux rester des heures. J'ai déjà assisté à un mariage où je connaissais personne. Vous allez pas me faire de cadeau, j'imagine."],
 ["Jean Toksik","Marc, je comprends rien à votre métier. Vous partez avec un avantage énorme."]
 ]},
 {path:'recherche-innovation/cmd-naf-17',count:106,expected:[
 ['Winnie Bouba','Ah ouais. Toute la boîte était en featuring sur ton projet.'],
 ['Winnie Bouba','Et toi, tu pouvais les payer combien de temps, tes salariés ?'],
 ['Kevin Obstin','Au rythme de dépenses courant, nous avions neuf mois de trésorerie.'],
 ['Winnie Bouba','Et tu demandais dix-huit mois de recherche ?'],
 ['Kevin Obstin','Il fallait obtenir de nouveaux financements. On ne les avait pas.']
 ]}
];
for(const [i,c] of cases.entries()){
 const html=fs.readFileSync(process.argv[i+2]??'dist/media/articles/'+c.path+'/index.html','utf8');
 const story=html.match(/<article\b[^>]*data-article-id="[^"]+"[^>]*>([\s\S]*?)<\/article>/i)?.[1];
 assert(story,'Article absent '+c.path);
 const turns=[...story.matchAll(/<div class="interview-turn interview-(?:question|answer)"><span class="interview-speaker">([\s\S]*?)<\/span><div class="interview-words"[^>]*>([\s\S]*?)<\/div><\/div>/g)].map(m=>[plain(m[1]),[...m[2].matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].map(p=>plain(p[1])).join(' ')]);
 assert.equal(turns.length,c.count,'Nombre de répliques '+c.path);
 const start=turns.findIndex(t=>t[1]===c.expected[0][1]);
 assert(start>=0,'Passage non trouvé '+c.path);
 assert.deepEqual(turns.slice(start,start+c.expected.length),c.expected,'Attributions non conformes '+c.path);
 console.log('DIALOGUES-PE V1.0 : '+c.path+' — '+turns.length+' répliques, séquence corrigée vérifiée.');
}
