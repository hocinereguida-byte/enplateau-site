// MEM-01 — politique centralisée ; pas de verrou actif avant recette réelle.
export const memberPolicy=Object.freeze({
 enabled:false,
 excerptFraction:1/3,
 reviewDrift:0.08,
 defaultReturn:'/media/',
 providers:Object.freeze([
  Object.freeze({id:'google',label:'Continuer avec Google',kind:'oauth'}),
  Object.freeze({id:'linkedin_oidc',label:'Continuer avec LinkedIn',kind:'oauth'}),
  Object.freeze({id:'facebook',label:'Continuer avec Facebook',kind:'oauth'}),
  Object.freeze({id:'x',label:'Continuer avec X',kind:'oauth'}),
  Object.freeze({id:'email',label:'S’inscrire par e-mail',kind:'email'})
 ]),
 optionalFuture:Object.freeze(['tiktok'])
});

// La redirection après connexion est toujours un chemin interne au média.
export function safeMemberReturn(value){
 if(typeof value!=='string'||value.length>2048||!value.startsWith('/media/')||/[\\\u0000-\u0020\u007f]/.test(value))return memberPolicy.defaultReturn;
 try{
  const url=new URL(value,'https://member-return.invalid');
  if(url.origin!=='https://member-return.invalid'||!url.pathname.startsWith('/media/')||/%(?:2f|5c|00|0d|0a|25)/i.test(url.pathname))return memberPolicy.defaultReturn;
  return url.pathname+url.search+url.hash;
 }catch{return memberPolicy.defaultReturn;}
}
