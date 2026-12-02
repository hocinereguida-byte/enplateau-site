# E07 — Architecture des formats et référentiel des angles

GO direction éditoriale du 30 novembre 2026. Cible de lancement : 15 reportages, 15 Petits Entretiens, 15 nouveaux Grands Entretiens et 2 analyses, soit 47 articles. Les 15 nouveaux textes sont en définition par la direction ; aucun contenu fictivement disponible.

## Identifiants

Les valeurs historiques format/genre_narratif restent inchangées. Le résolveur public distingue sur-le-terrain, petit-entretien, grand-entretien-approfondi et regard-croise. L'ancien filtre grand-entretien continue de désigner les entretiens individuels. Le nouveau traitement explicite est requis pour distinguer un Grand Entretien approfondi.

## Référentiel

content/programmation/angles.json : source autonome de rattachement, hors empreintes historiques. 30 fiches de rapprochement à confirmer, trois références nominales et six questions explicites reprises des métadonnées existantes ; aucune identité d'angle inventée. Les 2 analyses restent hors binômes. Chaque angle validé possède un ID, une question, le terrain/sujet/contexte/unité/perspective, un choix local et une référence de validation. Deux emplacements maximum (terrain, approfondissement), chacun facultatif pendant la couverture progressive. Une fiction ne peut occuper deux emplacements. Une association en attente ne génère ni carte ni lien public. Les archives de programmation V3 comportent des propositions non validées : ne pas les activer automatiquement.

## Admission

Le verrou E06 historique reste en vigueur dans cette étape. Avant l'admission du premier Grand Entretien, prévoir un registre d'admission distinct avec empreintes SHA-256, source définitive, visa, angle confirmé, autorisation préproduction et tests de rendu. Aucun relâchement du verrou ni ajout de faux article pour tester le format.

## Passation des quinze commandes

Pour chaque commande : code angle canonique, question éditoriale exacte, cycle, conversation, contexte, unité, perspective, choix reportage ou Petit Entretien, identifiant du traitement local s'il existe, auteur retenu. L'échelle du Grand Entretien et ses références seront documentées. Un Grand Entretien peut être le premier traitement disponible de son angle. Une fois les deux textes autorisés, le lien réciproque est calculé par le référentiel.

## CMS et présentation publique

49 champs homogènes sur les 20 collections sectorielles : les deux champs supplémentaires (traitement éditorial explicite et références documentaires) sont en lecture seule. La fiche du référentiel des angles est également en lecture seule. Les 6 champs de présentation historiques restent les seuls éditables dans les fiches des articles. Les anciens manuscrits n'ont pas à être resauvegardés dans le CMS. La recette authentifiée reste requise.

Les libellés, cartes, filtres et signalétiques publiques utilisent le résolveur de format E07. Les anciennes ancres #chronique et #grand-entretien ainsi que les valeurs de filtrage historiques continuent de conduire aux reportages et Petits Entretiens respectivement. Le nouveau format dispose d'un identifiant distinct. Les pages des six auteurs ne sont plus assignées à un format exclusif. Un Grand Entretien peut utiliser le gabarit d'article avec sommaire, références documentaires et carte du traitement complémentaire si celui-ci est disponible. La recette d'un véritable manuscrit long et des attributions de ses dialogues est à effectuer lors de sa première admission.

## E07.2 — Admission protégée

Le registre `media-prototype/src/lib/editorial-admissions.mjs` est indépendant du verrou E06 historique de 32 articles. Il était vide avant la dérogation individuelle E07.3 ; les admissions ultérieures restent soumises à une autorisation effective de préproduction. L’admission d’un Grand Entretien impose les métadonnées et le visa exacts, la question canonique, les empreintes SHA-256 (corps et métadonnées), l’empreinte publique et celle de l’accueil, ainsi que les références et la structure. Aucun ajout n’est autorisé par le simple changement d’un compteur.

Avant tout dépôt de texte non public : vérifier la visibilité privée du dépôt ou d’un espace de travail privé et l’authentification effective du site de préproduction (une requête anonyme doit être refusée). `noindex` ne protège pas la confidentialité. Le build bloque toute admission sans le signal explicite `SDA_PROTECTED_PREVIEW=1` ou une dérogation individuelle de préproduction publique non indexée (E07.3) ; le signal est une attestation opérationnelle et non une protection réseau. Ne pas l’activer sur un dépôt ou aperçu public. Le registre historique reste inchangé. Le traitement local peut rester nul tant qu’aucun texte local n’est rattaché. La notice de fiction apparaît après le chapô, une seule fois ; la signature de collection se trouve avant le titre et les sources sont séparées du corps.

Recette d’admission : exécuter `npm run build` et la recette de préproduction ; comparer chaque paragraphe rendu à la source, vérifier sommaire, liens, accès anonyme et ergonomie mobile/desktop. Ne pas attribuer automatiquement les répliques ; toute attribution doit être relue. Aucun article artificiel de démonstration ni publication publique.

La consultation d’un Grand Entretien admis en préproduction ne requiert pas de date fictive de publication. Les traitements de dialogue historiques par alternance sont désactivés pour ce format. La recette statique E07.2 compare le texte intégral rendu, le sommaire, la signature, la notice, les références et les principales routes. La recette réelle mobile/desktop et le contrôle d’accès restent séparés.

## E07.3 — Dérogation individuelle de préproduction

GO direction du 1er décembre 2026 : le premier Grand Entretien peut être diffusé dans la préproduction accessible sans authentification, non indexable. Le registre conserve l'autorisation individuelle explicite ; elle ne s'applique pas aux autres manuscrits. L'annexe interne est exclue, le statut reste prepublication et l'autorisation preproduction_uniquement. Aucun bon à publier définitif.

## E07.6 — Protocole permanent des dialogues des Grands Entretiens (direction, 1er décembre 2026)

### Présentation publique obligatoire

Reprendre les classes existantes des Petits Entretiens : `interview-dialogue`, `interview-turn`, `interview-question`, `interview-answer`, `interview-speaker`, `interview-words`. Le nom complet du locuteur figure au-dessus de chaque prise de parole, en capitales par CSS. Journaliste : nom et filet bleus, réplique en gras ; expert : nom gris bleuté, filet gris clair, réplique de graisse normale. Le rôle du locuteur, et non le fait qu'une phrase soit grammaticalement interrogative, détermine le style. Deux interventions successives du même locuteur gardent chacune leur nom et leur bloc lorsqu'il s'agit de deux prises de parole distinctes. Les paragraphes de continuation restent dans le même bloc, sans répéter le nom. Les passages narratifs et les intertitres demeurent indépendants des blocs de dialogue. Même logique sur mobile et desktop ; utiliser les styles existants, sans modifier les Petits Entretiens historiques.

### Passation éditoriale attendue (hors manuscrit public)

Fournir avec la version figée un relevé exhaustif et validé des locuteurs, relié au code article, à la version et à l'empreinte du texte public. Numéroter les paragraphes du corps seul à partir de 1, sans compter la signature, le titre, le chapô, la notice, les blancs ou l'annexe ; compter les intertitres dans cette numérotation. Pour chaque paragraphe, préciser son numéro et sa nature : prise de parole (nom complet), continuation (nom complet et rattachement à la prise de parole), narration ou intertitre. Un extrait de quelques premiers mots peut servir de repère de vérification. Identifier les éventuels locuteurs supplémentaires par leur nom tel que validé ; ne pas inventer d'attribution. Indiquer les totaux des prises de parole (hors signature), continuations, paragraphes narratifs, intertitres et paragraphes du corps. Une attribution douteuse est signalée au pôle éditorial avant intégration. Le relevé est une annexe technique distincte, non destinée à la lecture publique ; il ne modifie pas le manuscrit, ni les dialogues, ni les visas. Il peut être fourni en tableau ou CSV. La convention éditoriale est à base 1 ; l'intégration convertit les numéros en indices à base 0 du corps Markdown. Ne pas imposer de nouvelle syntaxe au texte littéraire ni rouvrir les manuscrits figés.

### Intégration et recette

Créer ou actualiser la table d'attributions relues dans `media-prototype/src/lib/grand-interview-dialogue.mjs`, liée à la version et à l'empreinte du corps. Convertir les continuations sans les confondre avec des prises de parole ; ne jamais déduire le locuteur par alternance automatique, ni supprimer les préfixes source du contrôle d'intégrité. Les préfixes sont conservés dans le DOM et masqués visuellement lorsque le nom est présenté dans le cartouche. La CI doit refuser tout Grand Entretien admis dépourvu de table d'attribution validée, toute version non concordante et tout écart de texte, d'ordre, de locuteurs, de continuations ou de sommaire. Vérifier également l'ergonomie mobile/desktop et le déploiement effectif. À chaque substitution de manuscrit, revalider la table avant fusion. Les règles s'appliquent aux quinze Grands Entretiens d'expertise ; les anciens formats ne sont pas modifiés.

Référence technique éprouvée : Philippe Lardelaguère V2.5 (258 prises de parole effectives hors signature, 12 continuations, 21 séquences ; 299 paragraphes du corps dont 9 intertitres et 20 paragraphes narratifs). Pull request 60. Le comptage de 259 du dossier éditorial inclut la signature de collection ; le comptage technique des répliques exclut la signature.

## E07.8 — Contrôle sémantique obligatoire des attributions

Avant toute nouvelle admission ou substitution de Grand Entretien, le visa du relevé E07.6 doit attester une lecture contextuelle des prises de parole et des continuations, au-delà de la simple conformité des numéros, empreintes et totaux. Le pôle éditorial valide le relevé pour la version figée ; le pôle technique vérifie son rapprochement au texte, les attributions ambiguës, les interventions successives et le rattachement des continuations avant fusion. Toute ambiguïté non résolue bloque l'admission et revient au pôle éditorial. Conserver la référence du relevé ou du rapport de lecture dans le dossier technique, sans l'exposer au lecteur. Les tests de structure et de rendu restent bloquants ; ils vérifient la fidélité à une distribution validée, mais ne peuvent pas établir par eux-mêmes la justesse sémantique. Après compilation, vérifier la version effectivement servie et les séquences sensibles ; distinguer la recette HTML de la recette visuelle mobile et desktop. Voir `docs/audit-dialogues-grands-entretiens-2026-12-01.md` pour le bilan actualisé des deux premières admissions.
