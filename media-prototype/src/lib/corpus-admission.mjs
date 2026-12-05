// Extension documentée du patrimoine du 4 décembre. Ne jamais requalifier le corpus historique.
export const admissionMob=Object.freeze({
  "code": "MOB-C2-U3-TEC-02",
  "articleId": "mobilites/mob-c2-u3-tec-02-vincent-roulemapoule",
  "collectionId": "recueil-mob-c2-u3-tec-02",
  "source": "https://docs.google.com/document/d/1I9As6VE90yRjxvxPD6fd3KHfq0MSlQcSD-Yw_Sd5hc8/edit",
  "visa": "https://docs.google.com/document/d/1-TRuJVGLXmVKozFozsd7Edlm5ISvc0D4_6s0hovHunI/edit",
  "passation": "https://docs.google.com/document/d/1tZQGrtSvPSLwlQTqs2vsvbp8ndOVx3ZnZupWodnscPM/edit",
  "date": "2026-12-05",
  "activeCount": 18,
  "sourceFingerprint": "bef5b688"
});
export function admissionCounts(corpus){
 const a=corpus?.admissions??[];
 if(a.length===0)return {articles:35,thoughts:674,references:670,collections:35,angles:3,validThoughts:45,historical:677,additional:0};
 if(a.length!==1||JSON.stringify(a[0])!==JSON.stringify(admissionMob))throw Error('Admission documentaire inconnue');
 const added=corpus.items.filter(p=>p.collectionId===admissionMob.collectionId);
 const ids=['OS02','LG01','OS03','JT01','OS05','ES01','OS08','TC01','OS09','WB01','OS04','OS01','LG02','OS07','WB02','OS06','ES02','OS10'];
 if(added.length!==18||added.some((p,i)=>p.reference!==admissionMob.code+'|'+ids[i]||p.articleId!==admissionMob.articleId||p.angleId!==admissionMob.code||p.cmsId!=='p'+String(676+i).padStart(4,'0')))throw Error('Admission MOB non concordante');
 const input=added.map(p=>[p.reference.split('|')[1],p.author,p.text.slice(2,-2)].join('\t')).join('\n');
 let h=2166136261;for(let i=0;i<input.length;i++)h=Math.imul(h^input.charCodeAt(i),16777619)>>>0;
 if(h.toString(16).padStart(8,'0')!==admissionMob.sourceFingerprint)throw Error('Empreinte recueil MOB divergente');
 return {articles:36,thoughts:692,references:688,collections:36,angles:4,validThoughts:63,historical:697,additional:18};
}
