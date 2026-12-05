// 2E : façade Astro, sans branchement sur les composants publics.
import registry from '../../../content/rubriques/sujets-contextualises-v90.json';
import angles from '../../../content/programmation/angles.json';
import compatibility from '../../../content/rubriques/compatibilite-routes-sujets-v90.json';
import {isPublic,validClassification} from './editorial';
import {createSubjectCatalogue} from './subject-selection.mjs';

export function selectContextualSubjects(articles: ReadonlyArray<{id:string;data:any}>,now=new Date()){
 const select=createSubjectCatalogue(registry,angles,compatibility,{
   isAdmitted:(data:any)=>isPublic(data,now),
   hasValidClassification:validClassification,
 });
 return select(articles);
}
