import registry from '../../../content/rubriques/illustrations.json';
/** Illustration explicite de chaque rubrique, sans recyclage automatique d'une photo d'article. */
export const photoCycle=(cycle:string):string=>String((registry.cycles as Record<string,string>)[cycle]??'').trim();
export const photoConversation=(cycle:string,conversation:string):string=>String((registry.conversations as Record<string,string>)[cycle+'_'+conversation]??'').trim();
export const photoLecture=(lecture:string):string=>String((registry.lectures as Record<string,string>)[lecture]??'').trim();
/** UX V7 : aucun article illustré en liste. Les actifs et métadonnées sources sont conservés. */
export const afficherPhotoListe=(_article:any,_zone:'accueil'|'rubrique',_position:number):boolean=>false;
