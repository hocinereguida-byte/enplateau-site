# Scènes d’Arbitrage — Charte UX et règles de composition V8.7
2 décembre 2026 · Branche expérimentale ux-v7 · GO utilisateur

## Principes communs
Le site est un média d’idées économiques. Le parcours va de la pensée courte au récit, au décryptage et à l’analyse du réel, sans dévoiler la matrice de production. Fond général blanc (#FFFFFF), texte #20211F, gris de lecture #565952, filets #DEDED9. Pas de saumon structurel, pas de photographie éditoriale ni de visuel de substitution. Aucun effet de relief, ombre décorative ou encadré de sélection sur une mise à la une.

### Typographie
Space Grotesk 700 pour titres publics, sujets, articles, recueils et pensées ; IBM Plex Mono 600 pour les mentions éditoriales discrètes ; IBM Plex Sans pour métadonnées, commandes et chapôs. Utiliser uniquement les graisses locales réellement préparées (Space Grotesk 500/600/700, Plex Sans 400/500/600/700, Plex Mono 400/500/600). Ne pas modifier le corps littéraire ni les attributions de dialogue. Titres ordinaires des sujets mobiles : 26–30 px ; titre vedette : 34–43 px ; interligne resserré, pas de césure automatique. Les libellés sectoriels courts ne remplacent jamais les dénominations officielles.

### Palette sémantique
| Format | Fond | Texte |
| --- | --- | --- |
| Reportage | #386458 | #FFFFFF |
| Interview | #E8DFD0 | #20211F |
| Décryptage | #283E58 | #FFFFFF |
| Regard croisé | #242522 | #FFFFFF |
| Punchline / recueil | #F1C74C | #20211F |
| Conversation | #FFFFFF | #20211F |
Les recueils peuvent être représentés par une petite couverture jaune et un titre sur fond blanc. La couleur signale le format ; aucune attribution aléatoire par secteur ou auteur. Les repères ne reposent jamais sur la couleur seule.

## Composition des pages
- Une seule mise à la une. Aucun doublon de carte de publication, de sujet, de recueil ou de pensée au sein d’une page. Un lien de navigation n’est pas une deuxième carte.
- Hiérarchiser par taille et espace, varier formats et signatures, éviter deux grands aplats jaunes consécutifs. Sur la page des sujets, liste blanche structurée par filets, titres et métadonnées textuelles ; après trois ou quatre sujets, insérer un contenu éditorial réellement associé, si disponible. Si aucun contenu pertinent n'existe, ne pas fabriquer de respiration. Préférer une autre signature et un autre format.
- Au lancement, composants conditionnels ; à maturité, chargement progressif et filtres utiles. Pas de section vide, promesse fictive, compteurs inventés ou libellés internes exposés.
- Page des sujets : filtre sectoriel unique, aucun champ de mots-clés supplémentaire ; douze sujets initialement, puis chargement par douze. Le filtre s'applique à la sélection et à ses respirations. Conservation des codes et URL. Les sujets sont des dossiers et non des formats éditoriaux.
- Cycle : conversation générique, déclinaisons contextualisées et familles décisionnelles distinctes. Regroupement par questions et cas de figure, sans répéter les articles.
- Regard croisé : uniquement après clôture explicite de la conversation contextualisée et validation. Industrie et Immobilier seuls autorisés dans le registre actuel. La clôture d'une déclinaison ne clôt pas les autres.
- Recueil : une identité par angle ; signatures effectives ; article associé facultatif dans le modèle cible. Une Punchline = une création individuelle ; conservation de sa signature et de son identifiant ; rattachements secondaires uniquement validés. Parcours par article/recueil et alternance des signatures dans la limite mathématique du corpus.
- Liens transversaux justifiés et validés, jamais déduits d'une proximité de classement.
- Mobile : cibles tactiles de 44 px lorsque possible, focus visible, contrastes lisibles, pas de débordement horizontal. Conserver la navigation sans JavaScript lorsque possible.
- Pas de modification des manuscrits, réserves, codes matriciels ou identifiants au titre d'une refonte graphique.

## Implémentation
Les variables de charte et la couche de consolidation sont centralisées dans src/lib/ux87-visual.ts, ajoutée en dernier à articleStyle. Les styles historiques et les styles locaux restent à migrer progressivement vers les variables communes. La page générale des sujets applique le nouveau rythme. Les gabarits existants reçoivent les règles communes sans réécriture de leurs structures spécifiques.
Les six reformulations supplémentaires proposées restent candidates tant que le périmètre complet de leurs familles décisionnelles n'a pas été vérifié en matrice native. Aucun changement de titre n'est déduit de la seule présence d'un article.
Recette obligatoire : build complet, contrôles d'intégrité et de liens, vérification visuelle sur mobile et desktop avant visa définitif. Aucune mise en production ni fusion avec la branche de référence.

## Avenant V8.8 — Dossiers économiques (2 décembre 2026)
Le registre commun content/rubriques/dossiers-publics-v88.json distingue le titre et la question sources, la reformulation publique, le statut du rattachement et la provenance. Les chapôs sont rédigés à l'échelle de la conversation, indépendamment du cas de figure. Les présentations des situations ne remplacent ni les contextes ni les familles décisionnelles. Les questions publiques issues d'une contribution dont le rattachement reste à valider constituent des formulations de lecture, pas des visas ni des angles nouveaux. Aucun rapprochement transversal ne doit être publié sans validation.
Le gabarit d'un sujet affiche les seules contributions admises, les perspectives représentées (accès directs si plusieurs), les questions liées à ces contributions, les recueils effectivement disponibles et les auteurs effectivement contributeurs. Le premier article de chaque cas bénéficie d'une hiérarchie visuelle renforcée, les autres sont compacts. Une seule pensée d'ouverture, pas de répétition de perspective sur la même carte, pas de navigation de cas inutile pour un cas unique. Les Regards croisés restent soumis au registre de clôture. Les textes absents ne sont pas remplacés par des formulations génériques et aucun contenu en cours n'est annoncé comme disponible.

## Avenant V8.9 — Perspectives (2 décembre 2026)
Les huit Perspectives sont des dossiers éditoriaux transversaux, non des résultats de filtre. Le référentiel commun content/rubriques/perspectives-publics-v89.json porte les chapôs publics, sans remplacer la matrice. Une seule vedette, chapô complet uniquement pour celle-ci, cartes compactes et alternance de formats/signatures si possible ; code chromatique V8.7, blancs et filets. Une pensée d'ouverture puis au plus une respiration jaune par trois articles (deux maximum), sans doublon ; les autres pensées sont disponibles dans un volet natif et les recueils associés sont accessibles. Texte et signature d'origine, liens permanents et récit source sont conservés. Une pensée dont le visa d'angle est absent peut être présentée comme issue d'un article effectivement admis et rattaché à la Perspective ; cette association de lecture n'attribue aucun visa. Une pensée à angle validé doit correspondre au registre. Pas d'aphorisme, d'analyse ou de rattachement secondaire inventé ; absence de section vide. Les rattachements secondaires d'articles et les analyses ciblées ne seront affichés qu'à partir de relations explicitement validées et disponibles dans le référentiel. Navigation directe vers les sept autres Perspectives, sans exposer de codes. Préproduction uniquement, noindex, aucune fusion avec main.

## Avenant V8.10 — Annuaire des terrains (2 décembre 2026)
La page Là où ça se joue privilégie les six univers publics et leurs vingt terrains. Accès direct par ancres, regroupements officiels inchangés ; classement par nombre de publications puis date à l’intérieur de chaque univers. Cartes blanches compactes, filets, titres et dénominations techniques rapprochés, compteurs calculés sur les articles réellement accessibles et analyses autorisées. Les ambitions et périmètres détaillés restent accessibles sur demande, les terrains sans publication sont regroupés dans un volet en préparation. Une pensée jaune maximum par univers, issue d’un article admis de cet univers, avec signature, recueil et récit source ; aucune attribution nouvelle. Aucun doublon, aucune photo, pas de section de pensées vide. Navigation croisée vers publications, sujets, perspectives et Punchlines. Préproduction uniquement ; aucun changement de matrice ni de manuscrit.

## Avenant V8.11 — Annuaire des angles morts (2 décembre 2026)
La page générale des Perspectives présente huit entrées compactes sur fond blanc, filets et hiérarchie typographique commune. Conserver l’ordre canonique, les titres et intitulés techniques, les questions publiques et les URL ; supprimer les mentions répétitives et les grands aplats gris. Compteurs issus des seules publications admises, pensées et recueils effectivement disponibles. Trois groupes de 3/3/2 entrées, une respiration jaune maximum après chaque groupe, provenant d’un article de ce groupe ; privilégier des signatures différentes si disponibles. Pour les pensées dont le visa d’angle est absent, association de lecture par article source uniquement ; les visas existants doivent correspondre au registre. Aucun doublon, aucune photographie, pas de section de pensées vide. Navigation directe vers les dossiers détaillés et les autres modes de lecture. Préproduction uniquement.
