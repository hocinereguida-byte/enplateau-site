// V9.0 — paquet 2A. Identité technique uniquement, aucun visa ni admission.
// Les codes propriétaires sont conservés à l'identique. Les alias de navigation
// sont résolus explicitement, jamais par normalisation silencieuse des données.
const segmentPattern=/^[A-Za-z0-9]+(?:[-_][A-Za-z0-9]+)*$/;
function segment(value,field){
  if(typeof value!=='string'||!segmentPattern.test(value)||value!==value.trim()){
    throw new TypeError('Code '+field+' invalide');
  }
  return value;
}
// Le code numérique public est un alias, non un deuxième cycle propriétaire.
export const ownerCycleFromPublicAlias=cycle=>{
  const code=segment(cycle,'cycle');
  return code==='numerique'?'numerique-telecom':code;
};
export const publicCycleFromOwner=cycle=>{
  const code=segment(cycle,'cycle');
  return code==='numerique-telecom'?'numerique':code;
};
function ownerCycle(cycle){
  const code=segment(cycle,'cycle');
  if(code==='numerique')throw new TypeError('Alias public : résoudre explicitement vers numerique-telecom');
  return code;
}
export function conversationId(cycle,conversation){
  return [ownerCycle(cycle),segment(conversation,'conversation')].join('|');
}
export function subjectId(cycle,conversation,contexte){
  return [conversationId(cycle,conversation),segment(contexte,'contexte')].join('|');
}
export function parseSubjectId(id){
  if(typeof id!=='string')throw new TypeError('Identifiant de sujet invalide');
  const parts=id.split('|');
  if(parts.length!==3||subjectId(...parts)!==id)throw new TypeError('Identifiant de sujet invalide');
  const [cycle,conversation,contexte]=parts;
  return Object.freeze({cycle,conversation,contexte});
}
export function isSubjectId(id){
  try{parseSubjectId(id);return true;}catch{return false;}
}
// Une identité syntaxiquement valide ne prouve ni l'existence matricielle du
// triplet, ni l'admission d'un article, ni la validation de son titre.
