---
title: "Un hôtel peut vendre toutes ses chambres en direct. Et ne pas pouvoir changer de logiciel."
summary: "Gwenaelle Libertec aide les hôteliers à construire des systèmes de réservation qu'ils pourront faire évoluer, même le jour où leur prestataire ne leur conviendra plus. Pour expliquer son métier à Lola Genzed, elle lui a confié le site d'un hôtel qui n'existait pas. La journaliste lui a quand même trouvé des défauts."
format: "entretien"
traitement_editorial: "grand-entretien-approfondi"
references_documentaires: [{"title":"HOTREC — European Hotel Distribution Study 2026, 15/09/2026 — §23–25 : 85,4 % du canal OTA, année de référence 2025 ; données de 2 713 hôtels, non de l'ensemble des ventes.","url":"https://www.hotrec.eu/en/policies_booking-holdings-and-expedia-group-account-for-85-of-europe_E2_80_99s-ota-market-hotrec-study-finds.html"},{"title":"Commission européenne — Booking must comply with all relevant obligations under the DMA, 14/11/2024 — §27 : obligations applicables au service désigné.","url":"https://digital-markets-act.ec.europa.eu/booking-must-comply-all-relevant-obligations-under-digital-markets-act-2024-11-14_en"},{"title":"Commission européenne — Factsheet: free pricing on and off Booking.com, 28/09/2026 — §27 : interdiction des exigences de parité du service désigné, périmètre EEE.","url":"https://digital-markets-act.ec.europa.eu/factsheet-how-dma-ensures-businesses-using-bookingcom-are-free-set-their-prices-and-bookingcom-2026-09-28_en"},{"title":"Booking.com — About the Connectivity APIs — §54–56 : fonctions et accès, différentes connexions.","url":"https://developers.booking.com/connectivity/docs"},{"title":"Booking.com — Rates & Availability API Overview — §42/54 : tarifs, disponibilités et restrictions.","url":"https://developers.booking.com/connectivity/docs/ari"},{"title":"Booking.com — Going Live — §54 : certification selon API ; tarifs/disponibilités et réservations notamment.","url":"https://developers.booking.com/connectivity/docs/going_live"},{"title":"Booking.com — Understanding the Reservations API — §119/138–145 : nouvelles réservations, modifications, annulations, acquittement selon protocole.","url":"https://developers.booking.com/connectivity/docs/reservations-api/reservations-overview"},{"title":"Booking.com — Reservation Recovery API overview — §145 : mécanisme de récupération de réservations manquées, sous conditions d'accès.","url":"https://developers.booking.com/connectivity/docs/reservations-flow-control-api/reservations-recovery-overview"},{"title":"Google — Find a connectivity partner — §190–192 : liens gratuits et Hotel Ads, envoi des tarifs par partenaire.","url":"https://developers.google.com/hotels/connectivity-partners/"},{"title":"Google Hotel Center — About hotel free booking links — §190–192 : liens gratuits, exactitude des prix et page de destination ; résultat indexé, aide directe 429 pour pages apparentées.","url":"https://support.google.com/hotelprices/answer/10472393?hl=en"},{"title":"Règlement (UE) 2023/2854 du 13/12/2023, chapitre VI, articles 23–31 (Data Act) — §91 : changement de prestataire selon qualification ; texte officiel indexé, lecture directe de la page synthétique limitée.","url":"https://eur-lex.europa.eu/legal-content/FR/ALL/?uri=CELEX%3A32023R2854"},{"title":"CNIL — Le paiement à distance par carte bancaire — §125–127 : finalité, conservation et sécurité des données de carte.","url":"https://www.cnil.fr/fr/le-paiement-distance-par-carte-bancaire"},{"title":"Payabli — Payment method tokenization — §125–127 : exemple technique de jeton propre à un système ; documentation fournisseur, pas règle universelle.","url":"https://docs.payabli.com/guides/platform-tokenization-overview"},{"title":"North — Token Migration — §125–127 : exemple de reprise sécurisée et conversion vers nouveaux jetons ; pas de garantie générale.","url":"https://developer.north.com/get-started/token-migration"},{"title":"CNIL — La prospection commerciale par courrier électronique, SMS-MMS et automate d'appel, 10/06/2026 — §178 : consentement, exception clients/services similaires, compte seul insuffisant, information/opposition.","url":"https://www.cnil.fr/fr/la-prospection-commerciale-par-courrier-electronique-sms-mms-et-automate-dappel"},{"title":"CNIL — Cookies : solutions pour les outils de mesure d'audience, 04/07/2025 — §179 : exemption sous conditions strictes, finalité et configuration.","url":"https://www.cnil.fr/fr/cookies-solutions-pour-les-outils-de-mesure-daudience"}]
cycle: "tourisme"
conversation: "C3"
contexte: "C3-U1"
lecture_principale: "technologie-innovation"
perspective_principale: "technologie-innovation"
genre_narratif: "grand-entretien"
code_editorial: "TOU-C3-U1-TEC-01"
unite_programmation: "TOU-C3-U1"
angle: "Construire un moteur de réservation directe sans dépendre d'un fournisseur unique"
reference_angle: "TOU-C3-U1-TEC-01"
signature_auteur: "Lola Genzed"
source_document_version: "V2.3"
source_document_url: "https://docs.google.com/document/d/11pEefYwfgNOJ4W4OOr03AM2Wjf4oL8c1QuQL_LfRB-I/edit"
validation_document_url: "https://docs.google.com/document/d/1tHND5W_FJ4ssdvfamhKmqKCGCh-sUq7Jkn5pBF09CO8/edit"
validation_narrative: "GO éditorial définitif V2.3 ; évaluations simulées : littéraire 99/100, quatre professionnels 96,75/100 de moyenne, consolidée 97,2/100"
validation_documentaire: "D1 favorable sous hypothèses ; D2 favorable sous réserves documentées ; singularité favorable sur huit comparaisons ; rotation SD16/D12 avec historique partiel ; relevé E07.6 favorable"
autorisation_publication: "preproduction_uniquement"
statut_editorial: "prepublication"
published: true
mise_en_avant: "standard"
affichage_accueil: "automatique"
affichage_rubrique: "automatique"
source_notice: "Entretien fictif : la journaliste, l'experte et les situations de mission sont imaginaires. Les exemples d'organisations réelles sont documentés et ne constituent pas des témoignages de leurs dirigeants."
---

Gwenaelle m'avait donné rendez-vous près de la gare de Lyon. Sur son ordinateur, il y avait une piscine qui donnait sur la mer. Ça faisait un peu mal au moral, un mardi de novembre.

— On peut se tutoyer ?

— Avec plaisir ! Alors je vais te faire jouer une cliente.

— Je suis déjà cliente dans la vie, tu sais. J'ai pas besoin de jouer.

— Allez. Réserve-moi deux nuits.

J'ai choisi une chambre avec terrasse, cliqué sur « Réserver » et découvert qu'il fallait créer un compte.

— Non mais là, je voulais dormir. Pas rejoindre ta communauté.

Elle a noté dans un fichier : « Compte obligatoire. À justifier. »

À justifier ? Moi, j'aurais écrit « À supprimer ». On n'était pas parties sur les mêmes bases.

Lola Genzed — Gwenaelle, qui es-tu ?

Gwenaelle Libertec — J'ai 34 ans. J'ai commencé à la réception d'un hôtel indépendant pendant mes études. J'ai fait des nuits, des week-ends, des arrivées de groupes. Ensuite, chez un éditeur de logiciels hôteliers, j'ai installé des outils, formé des équipes, puis travaillé sur les connexions entre logiciels.

J'ai accompagné des hôtels d'une vingtaine de chambres, des réseaux d'indépendants et des groupes avec leurs propres équipes informatiques. Aujourd'hui, je suis consultante indépendante en distribution numérique. Je travaille surtout en France, mais j'ai aussi participé à des projets ailleurs en Europe.

— Tu savais déjà programmer quand tu bossais à la réception ?

— Non. Par contre, je savais ce que c'était d'avoir un client devant soi qui venait de faire six heures de route et dont on ne retrouvait pas la réservation.

## Le bouton qui a changé de métier

— Quand t'as commencé, les hôtels avaient déjà des sites Internet. Qu'est-ce qui a changé ?

— Dans mon premier hôtel, au début des années 2010, on recevait beaucoup de demandes par téléphone ou par mail. Le site présentait les chambres sans toujours permettre de les réserver. On recopiait des dossiers dans le planning. Aujourd'hui, les logiciels peuvent même s'échanger les modifications et les annulations.

— En vrai, c'est génial pour un hôtelier. Il peut être dans un bled complètement paumé et vendre ses chambres à des gens du monde entier.

— Oui. Les plateformes ont donné une visibilité à des hôtels peu connus. Elles ont habitué les voyageurs à comparer, lire des avis, réserver dans leur langue et recevoir vite une confirmation. Le direct doit aussi répondre à ces attentes.

— Mais du coup, c'est quoi le problème avec Booking ?

— Aucun, si ça te convient. La question, c'est ce qui se passerait si les conditions changeaient. Une plateforme peut être un excellent partenaire sans être ta seule façon de vendre.

— Et on a beaucoup de choix, en Europe, quand on veut travailler avec une plateforme ?

— L'étude européenne de distribution hôtelière publiée par HOTREC en 2026 estime que Booking Holdings et Expedia Group représentent ensemble plus de 85 % des réservations via les agences de voyages en ligne, dans son périmètre.

— Attends, 85 % de toutes les chambres réservées ? C'est lunaire.

— Non, attends, t'emballe pas. Uniquement celles qui passent par ces agences en ligne. Il reste le direct, les voyagistes, les agences traditionnelles, les contrats d'entreprise. Un hôtel d'affaires et un hôtel balnéaire n'ont pas la même clientèle.

— Et concrètement, reprendre la main, c'est un discours de consultants ou il s'est passé quelque chose ?

— Les outils de vente directe sont devenus plus accessibles. Et depuis le 14 novembre 2024, Booking.com est soumis aux obligations pertinentes du règlement européen sur les marchés numériques, le DMA. Il ne peut notamment pas empêcher un hôtelier de proposer de meilleures conditions sur ses autres canaux. Encore faut-il savoir vendre en direct.

Tu peux avoir un site magnifique et envoyer tes clients, quand ils cliquent sur « Réserver », vers une interface que tu peux à peine modifier. Ça peut très bien marcher. Mais qu'est-ce que tu maîtrises ?

— Comme si j'avais une boutique à moi, sauf que quelqu'un d'autre avait les clés de ma caisse.

— Bonne image. Sauf que la caisse n'est pas le seul problème. Qui tient le stock, connaît tes prix, t'avertit d'une vente et peut remettre la boutique en état si elle ferme ?

— Roh, mais laisse-moi une bonne comparaison, hein. T'es pas obligée de la démonter tout de suite.

— Ça va, je la complète.

J'avais à peine eu le temps d'en être fière.

— Donc un hôtel peut être autonome pour vendre et pas du tout pour faire fonctionner le truc qui lui permet de vendre ?

— Je distingue quatre choses. L'autonomie commerciale : qui fixe l'offre et gère la vente ? Technologique : peut-on remplacer un outil ? Opérationnelle : peut-on continuer à travailler pendant une panne ou un changement ? Contractuelle : a-t-on les droits et les accès nécessaires ? On peut avoir l'une sans les autres.

## Qui sait que j'ai réservé ?

— Bon, je clique, je paie, je reçois un mail. Qu'est-ce qui se passe dans ton univers parallèle ?

— Le moteur doit savoir ce qu'il peut te vendre : une chambre libre aux dates choisies, à quel prix, pour combien de personnes, avec quelles restrictions ? Puis il doit enregistrer une réservation que l'hôtel saura honorer.

— C'est pas le planning de l'hôtel qui fait ça ?

— Le logiciel de gestion, le PMS, organise notamment les réservations, les arrivées et les départs. Le moteur s'occupe de la vente en ligne. Il peut être dans le même logiciel ou non.

— Et si je passe par Booking ?

— En général, un gestionnaire de canaux transmet aux distributeurs connectés les disponibilités, les tarifs et les restrictions, et récupère les réservations. Lui aussi peut être intégré.

— Le logiciel de la réception, le truc qui vend sur mon site et le truc qui parle à Booking. Trois trucs.

— Trois fonctions. Pas forcément trois logiciels. Tu veux déjà me faire signer trois abonnements.

Gwenaelle a pris une feuille. Elle a dessiné trois rectangles. J'ai ajouté un quatrième rectangle dans lequel j'ai écrit « Moi ».

— Il manque le paiement.

— Ah non, il est dans mon rectangle.

— Tu donnes un moyen de paiement. Un prestataire traite le paiement, la garantie ou l'encaissement ultérieur. Il faut retrouver la réservation à laquelle l'opération correspond.

— Je suis à la réception. Je trouve pas la cliente dans le planning, mais elle me montre qu'elle a payé. Qui j'appelle ?

— C'est à définir avant de signer. Qui prend l'incident en charge, qui peut voir les informations utiles, qui coordonne les autres ? Sinon chacun te dira que, dans son logiciel, tout fonctionne.

— La dinguerie. T'as cinq services clients et personne pour ta cliente.

— Mais c'est ça qui est hallucinant : chacun peut avoir très bien fait son boulot. C'est un argument pour les suites intégrées : un interlocuteur peut voir plusieurs parties du système. Je vérifie aussi quel outil fait foi pour les chambres et les réservations.

— Mais les grosses plateformes aussi, elles communiquent avec les hôtels de cette façon ?

— Booking.com distingue, par exemple, les connexions pour les tarifs et disponibilités de celles pour les réservations. Il y a des conditions d'accès, parfois une certification. On ne branche pas son logiciel sur tous les distributeurs un lundi matin.

— Une interface, c'est le fameux truc qu'on appelle une API ?

— Souvent. Imagine un guichet où les demandes et les réponses suivent des règles. Il peut refuser certains accès, limiter les fonctions ou changer ses règles. Avoir un guichet ne te donne pas accès à tout.

— Qui, dans un hôtel, est censé savoir tout ça ? La réceptionniste ? Le directeur ? Le mec qui fait le site ?

— Dans un petit hôtel, la direction décide souvent avec un prestataire. Dans un groupe, l'informatique, la distribution et la finance peuvent avoir leurs rôles respectifs. Les établissements font remonter leurs besoins. Il faut arbitrer.

— Mais la personne qui va vivre avec le truc tous les jours, elle est pas forcément dans la réunion où on le choisit.

— Je veux que la réception participe aux essais. Modifier un séjour peut être simple pour le client et compliqué pour l'équipe. Je fais aussi tester par des gens qui ne connaissent pas l'offre : ils ne voient pas les mêmes problèmes.

— Donc je suis une testeuse, là.

— Pour l'instant, t'as donné un avis. On se calme.

— Oui, bah un avis grave pertinent, déjà.

— Ça, on va le vérifier. Un test, c'est une situation qu'on peut reproduire et dont on peut vérifier le résultat. Ton avis peut servir à le construire.

Elle a remis sa feuille bien droite. J'ai fait pivoter mon rectangle « Moi » pour qu'il soit dans mon sens. Elle était franchement reloue, cette fille.

— Et les éditeurs, ils ont intérêt à ce qu'on puisse en changer ?

— Ils investissent dans leurs produits, le support, les connexions. C'est normal qu'ils veuillent garder leurs clients. Mais rester parce qu'on est satisfait et rester parce qu'on ne sait pas partir, c'est différent. Si on me dit que tout est ouvert, je demande à voir.

## Vous avez acheté le logiciel ou le droit de l'utiliser ?

— Bon, j'ai un hôtel, un site, un logiciel à la réception, un contrat avec une plateforme. Je veux changer de prestataire sans refaire tout mon hôtel numérique. Je fais quoi ?

— Je regarde l'existant. Peut-on ajouter un moteur sans remplacer le logiciel de gestion ? Faut-il changer plusieurs outils ensemble ? Si possible, je teste les nouvelles connexions avant de couper les anciennes.

— Moi, j'irais chercher le meilleur logiciel dans chaque domaine. Site, réservation, paiement. Tu fais ta petite dream team.

— Et qui s'assure que ton équipe sait jouer ensemble ?

— Toi.

— Pendant combien de temps ? Je vais pas emménager à la réception, hein.

— Bah, normalement, si t'as bien fait ton boulot…

— Le moteur change sa manière de transmettre les tarifs. Le prestataire de paiement modifie son service. Qui suit ces changements, corrige les connexions et paie le travail ? L'intégration ne s'arrête pas à la livraison.

— Mais meuf, tu me conseilles une suite avec tout chez le même fournisseur ? T'es sérieuse, là ? C'est bizarre pour quelqu'un qui me parle d'indépendance.

— Bah oui. Je peux te conseiller un seul fournisseur si je sais ce que tu pourras faire le jour où tu ne voudras plus de lui. Et je peux te déconseiller cinq fournisseurs si tu dépends d'une sixième entreprise pour les faire communiquer, sans que personne d'autre sache comment elle a fait. Il a peut-être très bien fait son boulot, mais c'est une autre dépendance.

— Le culot ! Le sixième mec qui a réussi à devenir indispensable en vendant de l'indépendance. Donc je peux pas juger l'autonomie de mon hôtel en comptant les factures de logiciels ?

— Carrément. Là, tu résumes bien le problème. Je regarde ce qu'il faut changer pour remplacer chaque outil. Si tu peux remplacer le moteur sans changer le logiciel de gestion ni perdre ton domaine, tu gagnes en liberté.

— Et si je fais tout développer pour moi ? Là, au moins, le programme est à moi.

— Pas forcément. Quels droits as-tu sur le code ? La documentation, les accès à l'hébergement, le droit de confier la maintenance à quelqu'un d'autre ? Même avec ça, il faut héberger, mettre à jour et maintenir les connexions.

— Mais développer son propre système, ça peut quand même valoir le coup ?

— Oui, pour des besoins spécifiques, si tu as les moyens et les compétences pour le maintenir. Un groupe peut n'en développer qu'une partie. Posséder le code n'est pas savoir le faire vivre.

— Et qu'est-ce que tu exiges d'un fournisseur pour qu'on puisse s'en séparer ? Un accès à toutes nos données ?

— Je commence par le domaine et les accès administratifs. L'hôtel les maîtrise-t-il ? Si le prestataire web ferme, pourras-tu déplacer le site ? Si la personne qui gère la distribution part, auras-tu encore accès au service ?

Ensuite, les informations indispensables : réservations à venir, modifications, annulations, tarifs, disponibilités, règlements, paramétrages utiles et données clients que tu es autorisée à traiter.

— Non mais attends. J'ai douze chambres dans un village. Je demande à un éditeur qui équipe trois mille hôtels de modifier son contrat. Tu penses vraiment qu'il va me rappeler ?

— Pas forcément. Un petit hôtel ne négocie pas comme un groupe. Demande par écrit ce qu'on te propose : formats d'export, délais, coûts, aide à la sortie, accès après résiliation, restitution ou effacement des données. Si le contrat n'est pas négociable, compare les offres, accepte le risque en connaissance de cause ou négocie avec un réseau. Encore faut-il avoir une alternative.

— Ah ouais. Toute seule avec mes douze chambres, je l'impressionne moyennement, le monsieur. Et la loi européenne sur les données, elle m'aide pas un peu ?

— Le Data Act facilite le changement de certains prestataires de services de traitement de données. Il faut vérifier si le service est concerné. Ça ne veut pas dire que le prochain logiciel saura reprendre toutes les configurations de l'ancien.

— Donc je demande aussi un devis pour quitter le fournisseur ? Si l'un me dit 250 euros par mois et l'autre 300, je m'arrête assez rapidement sur le premier.

— Prenons des chiffres inventés : 250 euros par mois et 1 500 euros d'installation contre 300 et 2 000. Sur trois ans, à périmètre identique et sans autre dépense, ça fait 10 500 euros contre 12 800.

— OK. Pour l'instant, je suis une excellente gestionnaire.

— Si tu changes ensuite de solution et que la migration coûte 4 500 euros avec la première, contre 1 200 euros avec la seconde, qu'est-ce que ça donne ?

— Quinze mille contre quatorze mille. Ah. J'ai perdu mille balles.

— Dans ce scénario, oui. Le classement s'inverse. Mais le coût de sortie est conditionnel. En réalité, compare aussi les connecteurs, le temps interne, la maintenance et le risque d'interruption.

— Sauf que si je reste, j'ai payé plus cher pour pouvoir partir. T'as chiffré le changement, mais pas ce qui me donne envie de rester.

— Ah, bien vu. Si le premier service est adapté, fiable et ses conditions acceptables, choisis-le. Je ne te demande pas de payer une assurance à n'importe quel prix. Si tes besoins évoluent vite, pouvoir remplacer un outil vaut davantage.

## Cent vingt réservations. Enfin, cent cinq.

— Ça t'est déjà arrivé de conseiller un système hyper propre et vraiment pas pratique ?

— Oui. Pour un hôtel indépendant, j'avais conçu un système dont certaines briques étaient remplaçables. Les connexions marchaient bien dans nos essais. J'étais fière de notre travail.

À la réception, déplacer un client de chambre en cours de séjour demandait plus de manipulations qu'avant. On avait réparti sur plusieurs écrans des informations que l'équipe avait l'habitude de trouver ensemble.

— Ah, la masterclass. Tu leur avais livré de la liberté. Et des écrans.

— Ouais. Avant, je voulais pouvoir remplacer chaque logiciel séparément. Aujourd'hui, je compte aussi les personnes qu'il faut mobiliser pour que ça tourne. Avec un client devant toi, t'as pas le temps de reconstituer mon architecture.

— Et le salaire du mec qui passe sa journée à faire fonctionner tes logiciels, tu le mets où dans ton devis ?

— Dans le coût du système. Avec la coordination, les interventions et le temps de réception. J'ai mis du temps à comprendre que ce n'était pas qu'un problème de formation. On a repris certaines intégrations. La direction a gardé des fonctions regroupées. Ce n'était pas mon choix initial.

— Ah, la honte ! T'étais vexée ?

— Ouais. J'avais beaucoup défendu le projet. Mais c'était pas moi qui allais faire ces manipulations à chaque arrivée. Ça va, hein. T'as jamais fait de conneries dans ton boulot ?

— Pas de cette ampleur. Qu'est-ce que tu fais différemment, maintenant ?

— Je fais rejouer les situations de travail : changer des dates, traiter un séjour payé en partie, changer de chambre. Je compare le temps et les gestes avant et après. Et je teste la reprise des informations avant la migration.

— Quand tu récupères les informations, au final, c'est un fichier Excel ?

Elle a ouvert un écran avec des réservations fictives, identifiées par des numéros. Pas un vrai nom de client.

— Ça peut être un fichier structuré ou une extraction par une interface. Ici, on a cent vingt dossiers concernant des dates à venir.

— Et l'hôtel doit honorer cent vingt réservations.

— Vérifie. Je te laisse le clavier, madame la gestionnaire.

Elle m'a tendu le clavier. J'ai repéré une colonne qui indiquait l'état de chaque dossier et appliqué un filtre.

— Ah non. Quinze sont annulées. Donc cent cinq. Et si j'importe les quinze autres comme des réservations actives, je viens de bloquer des chambres pour des gens qui viendront pas.

— Exactement. Et parmi les cent cinq réservations actives, huit ont été modifiées depuis leur création. Il faut reprendre leur dernière version, pas seulement la première. On rapproche les références, les dates, les chambres et les conditions, puis on traite ce qui a changé pendant la transition.

— Et si le fournisseur m'annonce « export disponible, interfaces ouvertes, assistance à la migration », je peux dormir tranquille ?

— Non. Fais-lui montrer l'export, puis ce que le logiciel suivant sait en faire. Une interface peut ne donner accès qu'à certaines fonctions, l'assistance ne couvrir qu'une partie du travail. Une promesse écrite et une capacité démontrée, ce n'est pas la même chose.

— J'adore. Un projet informatique à plusieurs milliers d'euros qui se termine par quelqu'un qui compte des lignes.

— Si tu as cent cinq réservations dans les deux systèmes, mais pas les cent cinq mêmes, tu n'es pas beaucoup plus avancée.

— Et les paiements, je récupère ça comment ? T'exportes aussi les cartes bancaires des clients ?

— Surtout pas comme ça. Les informations pour rapprocher les règlements et les données de carte, dont l'utilisation est encadrée, sont deux choses différentes. Certains identifiants de paiement ne fonctionnent que chez un prestataire. Il faut vérifier la reprise des garanties et des acomptes, sans envoyer de données de carte en clair.

— Donc je peux récupérer la réservation, mais pas ce qui me permettra de prélever le solde ?

— Selon les contrats et les modalités de paiement, oui. Parfois, il faut garder provisoirement l'ancien dispositif ou prévoir une autre procédure autorisée et sécurisée.

— Bon, je suis pas informaticienne. Au rendez-vous commercial, je lui demande de me faire changer de logiciel devant moi ?

— Prends quatre dossiers fictifs : un actif, un modifié, un annulé, un avec acompte. Fais-les exporter puis reprendre dans un autre outil. Compare les dates, les états, les montants, ce qui manque. Qui rapprochera les paiements ? Combien de temps ça prend ? Que reste-t-il à faire à la main ? Si personne n'a testé la reprise, note-le. Le bouton d'export n'est pas une preuve de réversibilité.

## La dernière chambre de l'hôtel

— Bon, je reviens à mon séjour au soleil. Il reste une chambre sur ton site. Une autre personne la voit sur une plateforme. On clique toutes les deux. Qui gagne ?

— Il faut que les sites sachent assez vite ce qu'il reste à vendre et que le système vérifie les disponibilités avant de confirmer. Mais ils ne décident pas tous au même moment. La chambre peut disparaître avant la confirmation. Mieux vaut ça que deux confirmations pour une chambre.

Gwenaelle a ouvert deux fenêtres sur son écran. Dans les deux, la dernière chambre de l'hôtel fictif était affichée.

— On peut parfois bloquer la disponibilité pendant que la vente se termine et la libérer si le client abandonne. Ça ne règle pas à lui seul les problèmes avec les canaux externes.

— Pourquoi tu mets pas juste un énorme « VENDU » dès que je clique ?

— Beaucoup de gens cliquent sans acheter. Et si un canal a déjà vendu la chambre, encore faut-il que l'information arrive. Un autre peut entre-temps la croire libre.

— Et si un message est envoyé mais que l'autre logiciel le reçoit pas ?

— Si tu envoies une réservation sans recevoir de réponse, est-ce que le message a été perdu ou est-ce que c'est la réponse qui s'est perdue ?

— C'est comme quand on envoie « t'es où ? » et qu'on sait pas si la personne a pas de réseau ou si elle nous ignore.

— Mais meuf, si tu renvoies le message, tu ne veux pas créer une deuxième réservation.

— Non, dans mon cas non plus, d'ailleurs.

On s'est mises à rire toutes les deux.

— Des références stables permettent de reconnaître la même opération. On surveille aussi les échanges qui n'ont pas abouti.

— Ça arrive vraiment chez les grandes plateformes ou juste dans ton hôtel imaginaire ?

— Booking.com documente des procédures de récupération quand les échanges de réservations se passent mal. Ça ne veut pas dire qu'il fonctionne mal : c'est un risque à anticiper.

— Et si je garde trois chambres pour mon site, trois pour une plateforme ?

— On peut répartir des contingents ou fixer des restrictions, selon les outils et les contrats. Mais une chambre réservée à un canal peut rester invendue alors qu'un autre aurait pu la vendre. Je regarde le volume de réservations, le risque de survente et ce que l'équipe peut faire si ça arrive.

— Si un logiciel tombe, on peut en mettre un deuxième en secours ? Comme quand on a deux abonnements Internet.

— A-t-il des données à jour ? Peut-il reprendre sans vendre des disponibilités fausses ? L'équipe sait-elle l'utiliser ? Les deux dépendent-ils du même service en panne ? Une copie inutilisable ne t'aide pas.

— Bon, samedi soir, le logiciel tombe en panne. L'assistance est ouverte du lundi au vendredi. T'as remarqué que les hôtels, eux, sont ouverts le week-end ?

— Je regarde les horaires d'assistance, les incidents couverts, le délai de réponse et les éventuels engagements de rétablissement. Répondre à un appel, ce n'est pas remettre le service en marche. Si plusieurs fournisseurs interviennent, qui pilote ? Et en attendant, comment l'hôtel accueille-t-il ses clients ?

— En plein mois d'août, j'ai des familles qui arrivent au camping. Mon planning marche plus. Je leur demande de patienter jusqu'à lundi ?

— Ça se prépare avant la saison. Une liste d'arrivées récente, accessible de façon sécurisée, avec les informations indispensables. On vérifie les confirmations et les affectations connues, on note les nouveaux événements, on évite les ventes dont on ne maîtrise plus la disponibilité. À la reprise, on rapproche les modifications. Qui peut suspendre les ventes ? À partir de quel écart l'équipe ne peut-elle plus travailler de façon fiable ? Et on répète la procédure avec les salariés. Une liste ancienne ou inaccessible ne suffit pas.

— Comment tu sais qu'il y a une panne ? Si personne réserve, je peux aussi juste avoir un site tout claqué.

— On surveille les erreurs, les écarts entre logiciels, le parcours et les délais de traitement. On peut tester sans vraie vente. L'absence de réservations n'est pas une preuve de panne, mais c'est un signal, selon les volumes habituels.

## Je voulais une chambre, pas un profil client

Gwenaelle est revenue à la piscine. La création de compte était toujours obligatoire.

— T'es d'accord, là, que t'as perdu une cliente ?

— Je sais que ça te saoule, cette étape. Je ne sais pas combien de gens abandonnent ici ni pourquoi.

— Tu peux proposer les deux ! Je réserve sans compte ou j'en crée un si j'ai envie. Pourquoi me forcer à choisir un mot de passe pour une nuit d'hôtel ?

— Ça se teste. Il faut recevoir une confirmation, accéder au dossier et éventuellement le modifier selon les conditions de vente. On peut prévoir un accès sécurisé sans compte permanent.

— Tu vois que je fais avancer le projet. J'dis ça, j'dis rien.

— Doucement, hein. Tu veux tester l'autre version ?

Elle m'a tendu le clavier. Dans l'autre version, j'ai choisi de poursuivre sans compte et renseigné des informations fictives.

— OK, c'est beaucoup mieux.

— T'as vérifié les conditions d'annulation, au moins ?

— Oui.

Elle a rigolé en me voyant rouvrir la page.

— Roh, j'allais le faire.

— T'es sur une offre non remboursable. Bien joué.

— J'avoue, pour un hôtel qui n'existe pas, je trouve ça assez violent.

— On veut que les gens comprennent les conditions avant de confirmer, pas juste les amener au paiement. Si les réclamations et le travail à la réception augmentent, un meilleur taux de conversion n'est pas forcément un progrès.

— Conversion, c'est combien de gens réservent quand ils vont sur mon site ?

— Par exemple, la proportion des sessions mesurées qui aboutissent à au moins une réservation confirmée, hors tests. Une session, c'est une visite délimitée selon une règle de durée. On garde la même définition, des périodes et des offres comparables. On suit aussi les annulations. Et plus de ventes directes ne signifie pas forcément plus de ventes au total.

— Et les hôtels qui veulent garder mes données, ils ont pas un intérêt à me faire créer un compte ?

— Ils peuvent faciliter les prochains séjours et mieux connaître leur clientèle. Mais je distingue les données utiles au contrat et au séjour de celles qu'on voudrait utiliser autrement.

— Donc l'hôtelier qui récupère mon adresse mail pour m'envoyer une confirmation, il peut pas forcément m'envoyer ses offres jusqu'à la fin de mes jours.

— En France, la prospection électronique des particuliers suppose en principe leur consentement. Il existe une exception sous conditions pour des clients, pour des produits ou services similaires de la même entreprise, avec information et possibilité de s'opposer. Créer un compte ne suffit pas.

Et pour les outils publicitaires ou de mesure d'audience, il y a les règles sur les traceurs. Certains outils très précisément configurés peuvent être exemptés de consentement pour des usages limités, d'autres non. Gratuit ne veut pas dire sans obligations.

J'ai pointé du doigt la ligne où figurait ma remarque.

— Tu vas enlever le « À justifier », du coup ?

Elle a remplacé « À justifier » par une exigence de parcours sans compte, si les besoins le permettent. Elle a noté trois critères : terminer la réservation, recevoir la confirmation, accéder aux informations nécessaires.

— Mais attends. Tu viens quand même de modifier ton projet parce que je t'ai dit que ton truc était chiant.

— Parce que tu as proposé une alternative qu'on a pu essayer. Et il faudra encore vérifier qu'elle fonctionne sur d'autres dossiers, pour d'autres utilisateurs.

— Avoue que j'ai grave raison. Enfin bon, t'as le droit de dire que j'ai eu une bonne idée, hein.

— T'emballe pas non plus. T'as eu une bonne idée.

J'avais pas prévu de le noter dans mon carnet. Je l'ai noté.

## Qui trouvera l'hôtel de demain ?

— J'ai construit le meilleur moteur de réservation de l'histoire. Comment je fais pour que les gens arrivent dessus ?

— Anciens clients, référencement, campagnes, partenaires locaux. Google propose aussi des liens gratuits de réservation et des annonces payantes. Il faut lui transmettre les prix et les disponibilités, souvent via un partenaire de connectivité.

— Donc j'apparais sur Google, mais les gens achètent chez moi ?

— Oui, quand le lien renvoie vers l'offre directe et que les prix et conditions correspondent. Ça ne garantit pas de ventes.

— En gros, j'ai remplacé Booking par Google ?

— Pas nécessairement. Mais si ta seule source de nouveaux clients devient un autre intermédiaire, ta dépendance commerciale a changé de forme.

— Si demain je demande à une IA de me trouver un hôtel à 300 euros au bord de la mer, l'hôtelier doit se mettre à draguer les intelligences artificielles ?

— Je ne sais pas quelle place ces assistants prendront. Si les voyageurs leur délèguent la recherche, il faudra des informations fiables, accessibles aux services autorisés. Et s'ils agissent pour le client, qui leur donne le droit de faire quoi ? Comment le client valide-t-il l'offre ? Qui traite les modifications ?

— Tu leur conseillerais d'investir dès maintenant dans des trucs qui parlent à des IA ?

— Je ne développerais pas une connexion pour chaque nouvel assistant. Je conseillerais aux hôtels de maîtriser leurs offres, règles et disponibilités et de savoir les transmettre de façon documentée et sûre. Des services partagés peuvent les aider. Tous les hôtels n'ont pas à devenir des entreprises technologiques.

— C'est quoi, le truc dont tu rêves dans ton métier ?

— Que les conditions de sortie fassent partie de l'achat. Je ne rêve pas de migrations instantanées. Je voudrais juste qu'on ne découvre pas en partant ce qu'on ne pourra pas emporter.

— Tu rêves de ruptures amicales entre les hôtels et leurs logiciels.

— Je rêve surtout qu'ils ne restent pas ensemble par peur de se séparer.

— J'avoue, c'est hyper sain. Et si je suis hôtelière, quelles questions je dois poser avant de signer ?

— Je demanderais au fournisseur : « Qu'est-ce que je conserve si vous n'êtes plus mon fournisseur ? Qu'est-ce que je perds ? Combien de temps et de travail faut-il pour reprendre mon activité ? Comment puis-je vérifier vos réponses ? Et qui reste responsable envers moi ? »

— Ça, je peux le demander sans savoir écrire une ligne de code.

— Carrément. Et un interlocuteur sérieux doit pouvoir l'expliquer.

## Tous les hôtels n'ont pas besoin de leur propre direction informatique

— Si je tiens un hôtel de douze chambres dans un village ou si je gère les réservations de deux cents établissements, je fais les mêmes choix ?

— Non. Dans un petit hôtel, la distribution, les achats et les arrivées peuvent être gérés par la même personne. Quatre outils à administrer, trois fournisseurs à coordonner : ça prend du temps.

— Tu conseillerais quoi à cette personne ?

— Un parcours clair, un planning fiable, les connexions nécessaires, un paiement bien traité et une assistance adaptée. Si une suite intégrée couvre ces besoins à un coût acceptable et que sa sortie a été testée, pourquoi la démonter ?

— Et dans une chaîne ?

— Une chaîne peut avoir besoin de présenter les offres de nombreux hôtels, de centraliser des ventes, de gérer la fidélité et de suivre les résultats. Elle a parfois les moyens de maintenir des outils spécialisés ou d'en développer.

Mais la chaîne et l'établissement n'ont pas toujours les mêmes intérêts. L'une veut un parcours commun et une fidélité centralisée. Le franchisé veut parfois vendre une offre locale ou changer d'outil. Qui décide, qui paie, qui signe, qui assume les obligations liées aux données ? En sortant, l'hôtel doit savoir ce qu'il peut reprendre pour honorer ses séjours futurs. Il ne gardera pas nécessairement le programme de fidélité, la marque ou les dispositifs qui lui apportaient des clients.

— Donc j'ai récupéré mes réservations, mais pas forcément les moyens d'en obtenir de nouvelles. Et si des hôtels indépendants se payaient un système ensemble ?

— Plusieurs hôtels peuvent financer ensemble des compétences qu'ils ne pourraient pas se payer seuls, négocier des services et organiser leur visibilité. Mais qui maîtrise quoi ? Quelles conditions d'entrée, d'évolution, de sortie ? Une dépendance collective peut aussi être difficile à quitter.

— Qu'est-ce qui change quand l'hôtel travaille surtout l'été ?

— Le calendrier. Éviter les périodes critiques de vente et d'arrivée, reprendre les réservations, former les saisonniers, disposer d'une assistance adaptée.

— Tu changerais le système le jour de la fermeture ?

— Même fermé, un hôtel peut vendre la saison suivante. Et il y a parfois moins de personnel pour vérifier la migration. Je cherche un moment où l'équipe est disponible et le risque maîtrisable.

— Donc même deux hôtels qui ont le même nombre de chambres et les mêmes logiciels peuvent pas forcément faire leur changement au même moment.

— Oui. Un hôtel de ville qui reçoit des professionnels toute l'année peut envisager une bascule par phases. En montagne, il faut aussi regarder le calendrier des réservations de vacances scolaires et la disponibilité de l'équipe.

— Dans un hôtel de ville, je vends souvent une nuit. Dans mon camping, je vends surtout des vacances à la semaine. C'est le même moteur ?

— Imagine un camping familial : un mobil-home du samedi au samedi, six personnes maximum, un acompte, une option de ménage et une place de voiture en plus. Le moteur doit vérifier la durée minimale, le jour d'arrivée, la capacité et la disponibilité des prestations, puis transmettre les conditions et le solde. Un excellent moteur pour une nuit d'hôtel peut être inadapté. Même un gîte loué en entier et un camping avec des emplacements nus ne gèrent pas forcément leurs disponibilités de la même façon.

— Est-ce que dans tous les pays les hôtels ont les mêmes besoins numériques ?

— Les canaux, les moyens de paiement, les attentes et les règles varient. Pour une clientèle internationale, je regarde les langues, la présentation des prix et les conditions de vente. Un hôtel d'affaires qui facture des entreprises et un hébergement de loisirs qui vend à des familles n'ont pas les mêmes besoins.

— Un logiciel qui équipe trois mille hôtels dans le monde peut ne pas savoir répondre à mon problème ?

— Oui. Je lui demanderais de me montrer des situations comparables : quelles fonctions utilisent les hôtels, quelles connexions existent réellement, qui assure le support ?

— Y a même des hôteliers qui n'ont pas besoin de ton fameux moteur ?

— Oui. Avec peu de séjours et beaucoup de demandes particulières, une demande suivie d'une confirmation peut suffire. Le volume et les attentes peuvent rendre ça insuffisant.

— Donc je commence pas par chercher le meilleur moteur sur Google.

— Je pars des fonctions indispensables. Puis je regarde les outils, les responsabilités, les coûts et les preuves. Une bonne solution, c'est celle que ton équipe sait utiliser, faire évoluer et remplacer. Pas celle qui a le plus de fonctionnalités.

— T'es quand même une consultante en informatique qui conseille parfois aux gens de garder leur ancien logiciel.

— Bah oui. Si c'est la meilleure décision pour eux.

— Je respecte.

J'ai rangé mon carnet. Avant de partir, j'ai demandé à Gwenaelle de me montrer ce qu'elle avait fait de ma remarque.

— Regarde. J'ai ajouté un scénario pour la réservation sans compte. On pourra le rejouer quand on fera évoluer le parcours.

— Tu vas l'appeler comment, ton test ?

— Réservation sans compte.

— T'aurais pu l'appeler le test Lola.

— Et à quoi servirait ton prénom ?

— Bah à me remercier, déjà.

Elle a ri. Puis elle m'a montré une colonne où l'on pouvait indiquer l'origine d'une demande. Elle y a écrit mon nom.

J'ai quand même vérifié qu'elle avait bien enregistré.
