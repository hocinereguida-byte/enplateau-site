// E07 : identités de présentation distinctes des genres narratifs historiques.
export const formatLabels=Object.freeze({
 'sur-le-terrain':'Reportages',
 'petit-entretien':'Interviews',
 'grand-entretien-approfondi':'Décryptages',
 'benchmark':'Benchmarks',
 'perspective':'Perspectives',
 'regard-croise':'Le fond du problème'
});
export const fictionFormats=['sur-le-terrain','petit-entretien','grand-entretien-approfondi'];
export const investigationFormats=[...fictionFormats,'benchmark','perspective'];
export const formatOf=d=>{
 if(d.format==='regard-croise')return 'regard-croise';
 if(investigationFormats.includes(d.traitement_editorial))return d.traitement_editorial;
 if(['chronique','recit'].includes(d.genre_narratif)||['chronique','recit'].includes(d.format))return 'sur-le-terrain';
 if(d.genre_narratif==='grand-entretien'||d.format==='entretien')return 'petit-entretien';
 return null;
};
export const normalizeFormatFilter=v=>({'chronique':'sur-le-terrain','recit':'sur-le-terrain','grand-entretien':'petit-entretien','entretien':'petit-entretien'}[v]??v);
export const formatDescriptions={
 'sur-le-terrain':'Reportages fictifs et satiriques dans lesquels nos journalistes s’immergent dans les organisations et racontent des situations économiques concrètes.',
 'petit-entretien':'Entretiens fictifs et satiriques dans lesquels un décideur raconte son expérience, explique ses décisions et justifie ses arbitrages.',
 'grand-entretien-approfondi':'Entretiens fictifs, satiriques et approfondis : un professionnel expérimenté analyse les transformations économiques à une échelle sectorielle, territoriale, nationale ou internationale, depuis une perspective professionnelle déterminée.',
 'benchmark':'Comparaison de pratiques, de modèles et de résultats.',
 'perspective':'Exploration des évolutions possibles, de leurs conditions et incertitudes.',
 'regard-croise':'Analyses journalistiques autonomes, non fictionnelles, confrontant les mécanismes économiques aux faits et aux sources vérifiables.'
};

/** URL publiques dédiées : les identifiants de traitement existants ne changent pas. */
export const formatPageSlugs=Object.freeze({
 'sur-le-terrain':'reportages',
 'petit-entretien':'interviews',
 'grand-entretien-approfondi':'decryptages',
 'benchmark':'benchmarks',
 'perspective':'perspectives'
});
export const formatPageUrl=code=>formatPageSlugs[code]?'/media/scenes/'+formatPageSlugs[code]+'/':code==='regard-croise'?'/media/regards-croises/':null;
