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
export const admissionSan=Object.freeze({
  "code": "SAN-C5-U1-FIN-01",
  "articleId": "sante/san-c5-u1-fin-01-armand-justeprix",
  "collectionId": "recueil-san-c5-u1-fin-01",
  "source": "https://docs.google.com/document/d/1E31l05WCmZEVAeDnzE8en0luh7ci3498JT-JFhW2dRs/edit",
  "visa": "https://docs.google.com/document/d/1p5Upie7ez9ZJSX9_Iw_gKeYIIui_oIfQ8Nvy4zj2fs4/edit",
  "passation": "https://docs.google.com/document/d/1E31l05WCmZEVAeDnzE8en0luh7ci3498JT-JFhW2dRs/edit",
  "date": "2026-12-06",
  "activeCount": 18,
  "sourceFingerprint": "10f9fb05"
});
export function admissionCounts(corpus){
 const a=corpus?.admissions??[];
 if(a.length===0)return {articles:35,thoughts:674,references:670,collections:35,angles:3,validThoughts:45,historical:677,additional:0};
 if(![1,2].includes(a.length)||JSON.stringify(a[0])!==JSON.stringify(admissionMob)||a.length===2&&JSON.stringify(a[1])!==JSON.stringify(admissionSan))throw Error('Admission documentaire inconnue');
 const added=corpus.items.filter(p=>p.collectionId===admissionMob.collectionId);
 const ids=['OS02','LG01','OS03','JT01','OS05','ES01','OS08','TC01','OS09','WB01','OS04','OS01','LG02','OS07','WB02','OS06','ES02','OS10'];
 if(added.length!==18||added.some((p,i)=>p.reference!==admissionMob.code+'|'+ids[i]||p.articleId!==admissionMob.articleId||p.angleId!==admissionMob.code||p.cmsId!=='p'+String(676+i).padStart(4,'0')))throw Error('Admission MOB non concordante');
 const input=added.map(p=>[p.reference.split('|')[1],p.author,p.text.slice(2,-2)].join('\t')).join('\n');
 let h=2166136261;for(let i=0;i<input.length;i++)h=Math.imul(h^input.charCodeAt(i),16777619)>>>0;
 if(h.toString(16).padStart(8,'0')!==admissionMob.sourceFingerprint)throw Error('Empreinte recueil MOB divergente');
 if(a.length===1)return {articles:36,thoughts:692,references:688,collections:36,angles:4,validThoughts:63,historical:697,additional:18};
 const san=corpus.items.filter(p=>p.collectionId===admissionSan.collectionId);
 const sanIds=["ES01","JT01","ES02","OS01","ES03","LG01","ES04","ES05","WB01","ES06","JT02","ES07","OS02","ES08","LG02","ES09","TC02","WB02"];
 if(san.length!==18||san.some((p,i)=>p.reference!==admissionSan.code+'|'+sanIds[i]||p.articleId!==admissionSan.articleId||p.angleId!==admissionSan.code||p.cmsId!=='p'+String(694+i).padStart(4,'0')))throw Error('Admission SAN non concordante');
 const sanInput=san.map(p=>[p.reference.split('|')[1],p.author,p.text.slice(2,-2)].join('\t')).join('\n');
 let sh=2166136261;for(let i=0;i<sanInput.length;i++)sh=Math.imul(sh^sanInput.charCodeAt(i),16777619)>>>0;
 if(sh.toString(16).padStart(8,'0')!==admissionSan.sourceFingerprint)throw Error('Empreinte recueil SAN divergente');
 return {articles:37,thoughts:710,references:706,collections:37,angles:5,validThoughts:81,historical:717,additional:36};
}
