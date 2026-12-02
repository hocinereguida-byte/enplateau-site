import dossiers from '../../../content/rubriques/dossiers-publics-v88.json';
// Le référentiel public ne délivre aucun visa matriciel.
const subjects=new Map(dossiers.conversations.map(x=>[x.cycle+'|'+x.conversation,x]));
const situations=new Map(dossiers.contextes.map(x=>[x.cycle+'|'+x.contexte,x]));
const contributions=new Map(dossiers.contributions.map(x=>[x.article_id,x]));
export const publicDossier=(cycle:string,conversation:string)=>subjects.get(cycle+'|'+conversation);
export const publicSituation=(cycle:string,context:string)=>situations.get(cycle+'|'+context);
export const publicContribution=(articleId:string)=>contributions.get(articleId);
