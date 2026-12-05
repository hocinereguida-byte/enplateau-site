import dossiers from '../../../content/rubriques/dossiers-publics-v88.json';
// Le référentiel public ne délivre aucun visa matriciel.
const subjects=new Map(dossiers.conversations.map(x=>[x.cycle+'|'+x.conversation,x]));
const situations=new Map(dossiers.contextes.map(x=>[x.cycle+'|'+x.contexte,x]));
const contributions=new Map(dossiers.contributions.map(x=>[x.article_id,x]));
export const publicDossier=(cycle:string,conversation:string)=>subjects.get(cycle+'|'+conversation);
export const publicSituation=(cycle:string,context:string)=>situations.get(cycle+'|'+context);
export const publicContribution=(articleId:string)=>contributions.get(articleId);

// V9.0 — 2C : API additive ; les consommateurs V8.8 et leurs résultats restent intacts.
import subjectRegistryV90 from '../../../content/rubriques/sujets-contextualises-v90.json';
import angleRegistryV90 from '../../../content/programmation/angles.json';
import {createSubjectResolver} from './subject-resolution.mjs';
import {isPublic,validClassification} from './editorial';

const subjectResolverV90=createSubjectResolver(subjectRegistryV90,angleRegistryV90,{
  isAdmitted:isPublic,hasValidClassification:validClassification,
});
export const resolveContextualSubject=subjectResolverV90.resolve;
export const resolveContextualSubjectId=subjectResolverV90.resolveId;
export const inspectSubjectArticle=subjectResolverV90.inspectArticle;
