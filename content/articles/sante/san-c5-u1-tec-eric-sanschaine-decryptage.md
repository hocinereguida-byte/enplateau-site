---
title: "Un patient peut sortir de l'hôpital sans que son dossier en sorte vraiment."
summary: "Éric Sanschaîne, directeur associé chez Cap Gemaxi, conçoit des systèmes de santé dont les composants peuvent évoluer indépendamment les uns des autres. Winnie Bouba partage son goût de l'indépendance. Encore faut-il savoir qui devra faire le travail nécessaire pour que des logiciels différents puissent se comprendre. De l'hôpital au domicile, jusqu'où faut-il standardiser pour que chacun reste libre de choisir ses technologies ?"
format: "entretien"
traitement_editorial: "grand-entretien-approfondi"
genre_narratif: "grand-entretien"
cycle: "sante"
conversation: "C5"
contexte: "C5-U1"
lecture_principale: "technologie-innovation"
perspective_principale: "technologie-innovation"
code_editorial: "SAN-C5-U1-TEC-PA03-D"
unite_programmation: "SAN-C5-U1"
angle: "Partager un dossier de sortie interopérable entre hôpital et intervenants à domicile"
reference_angle: "SAN-C5-U1-TEC-PA03-L54"
signature_auteur: "Winnie Bouba"
source_document_version: "V2.0"
source_document_url: "https://docs.google.com/document/d/1mnoIudGRlQyoSdJfEMVVEchJB2aLGNmAde2yhklLobc/edit"
validation_document_url: "https://docs.google.com/document/d/1nYd6BeB5kDSrdnbHaiMHZMD_K0S1j7ZawbTt8SzrAgA/edit"
validation_narrative: "Dérogation direction — préproduction uniquement ; visa indépendant non attesté."
validation_documentaire: "Références reproduites de la source ; nouvelle vérification documentaire différée."
autorisation_publication: "preproduction_uniquement"
statut_editorial: "prepublication"
published: true
mise_en_avant: "standard"
affichage_accueil: "automatique"
affichage_rubrique: "automatique"
source_notice: "Winnie Bouba, Éric Sanschaîne et le cabinet Cap Gemaxi sont fictifs. L'entretien et les situations professionnelles rapportées relèvent de la fiction. Les mécanismes et dispositifs publics sont documentés dans les références finales ; les simulations économiques sont illustratives."
references_documentaires: [{"title":"https://esante.gouv.fr/volet-idl-informations-de-liaison","url":"https://esante.gouv.fr/volet-idl-informations-de-liaison"},{"title":"https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000032922482","url":"https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000032922482"},{"title":"https://esante.gouv.fr/volet-de-transmission-dun-document-cda-r2-en-hl7v2","url":"https://esante.gouv.fr/volet-de-transmission-dun-document-cda-r2-en-hl7v2"},{"title":"https://esante.gouv.fr/volet-de-reference-modeles-de-contenus-cda","url":"https://esante.gouv.fr/volet-de-reference-modeles-de-contenus-cda"},{"title":"https://www.hl7.org/fhir/R4/overview.html","url":"https://www.hl7.org/fhir/R4/overview.html"},{"title":"https://www.hl7.org/fhir/R5/implementationguide.html","url":"https://www.hl7.org/fhir/R5/implementationguide.html"},{"title":"https://hl7.org/fhir/R4/security.html","url":"https://hl7.org/fhir/R4/security.html"},{"title":"https://www.hl7.org/fhir/R5/valueset-data-absent-reason.html","url":"https://www.hl7.org/fhir/R5/valueset-data-absent-reason.html"},{"title":"https://prod-convergence.esante.gouv.fr/produits-services/referentiel-ins","url":"https://prod-convergence.esante.gouv.fr/produits-services/referentiel-ins"},{"title":"https://www.legifrance.gouv.fr/loda/id/JORFTEXT000039682814/","url":"https://www.legifrance.gouv.fr/loda/id/JORFTEXT000039682814/"},{"title":"https://esante.gouv.fr/produits-services/pro-sante-connect","url":"https://esante.gouv.fr/produits-services/pro-sante-connect"},{"title":"https://www.oecd.org/en/publications/towards-an-integrated-health-information-system-in-the-netherlands_a1568975-en/full-report/component-6.html","url":"https://www.oecd.org/en/publications/towards-an-integrated-health-information-system-in-the-netherlands_a1568975-en/full-report/component-6.html"}]
methodology_specific: "Nouvelle admission courte V2.0 — GO direction 18/12/2026 préproduction uniquement. Ligne matricielle 54 / Santé A150, codes article et angle techniques provisoires (pas d’allocation officielle). Annexe E07.6 00e362bc. Dossier de préparation, non visa : https://docs.google.com/document/d/1nYd6BeB5kDSrdnbHaiMHZMD_K0S1j7ZawbTt8SzrAgA/edit. Contrôles approfondis différés."
publication_date: "2026-12-18T02:00:00+01:00"
---

## Le métier de ne plus être nécessaire

Sur la table, Éric Sanschaîne a posé une carte de visite à côté de son téléphone. Winnie la retourne. Le verso est blanc. Il la remet dans le bon sens, le nom du cabinet face à lui, et sort son carnet.

— Qui êtes-vous ?

— Éric Sanschaîne, quarante-neuf ans. Directeur associé chez Cap Gemaxi. J'ai développé des applications métiers avant de travailler sur leur intégration : faire fonctionner ensemble des applications qui n'avaient pas été conçues les unes pour les autres.

— Directeur associé, vous codez encore ou vous avez des gens qui vous expliquent que vous avez codé ?

— Je code pour comprendre. Ce qui me plaît, c'est de remplacer un composant sans reconstruire le reste.

— Genre l'hôpital change de logiciel, l'infirmière qui vient chez le patient n'a rien à faire ?

— Si son outil est compatible avec les mêmes règles et si la migration est bien préparée, elle ne devrait pas avoir à refaire son organisation pour cette seule raison.

— Donc votre objectif, c'est que le client n'ait plus besoin de vous ?

— De moi pour chaque modification, certainement.

Winnie écrit : « Ne plus être indispensable ». Il incline le carnet dans la direction de son invité.

— Vous pouvez ajouter « à chaque modification ».

— Ah. Ça vous arrange un peu quand même de rester indispensable.

— Je préférerais que vous notiez exactement ce que je dis.

— C'est ce que je fais. J'améliore un peu.

— Vous travaillez dans le même secteur que moi, finalement.

## Quand le papier est devenu un écran

— On entend parler de dossier numérique depuis que je suis petit. À quel moment on s'est dit que les ordinateurs devaient aussi se parler entre eux ?

— On a d'abord numérisé des fonctions : les admissions, les résultats du laboratoire, les comptes rendus, les prescriptions, les images. Chacune répondait aux besoins de l'organisation qui l'achetait.

— Elle voulait que ça marche chez elle.

— Voilà. Mais le patient arrive avec une histoire et repart avec une histoire enrichie. Son médecin ou son infirmière ne change pas nécessairement d'outil quand il entre ou sort.

— C'est quand même lui qui fait la tournée des logiciels.

— Longtemps, le papier, le téléphone et les personnes elles-mêmes ont permis de faire la liaison. La numérisation règle un problème local ; les échanges obligent à négocier avec d'autres systèmes.

— Et maintenant ?

— Les messages HL7 servent notamment à transmettre événements et résultats. CDA permet de construire des documents cliniques contextualisés. FHIR représente des éléments plus modulaires, à échanger selon des règles précises. [1–3]

— Et donc FHIR, c'est le dernier truc et les autres, c'est fini ?

— Non. Vous pouvez avoir besoin d'un document validé, dont on veut conserver le contexte, ou d'une donnée à traiter. Un message ancien peut rendre un service fiable. Une interface récente peut être inutilisable si les éditeurs n'ont pas convenu du même profil. Le mot moderne n'est pas une spécification technique.

— Et la sortie de l'hôpital, concrètement ?

— En France, la lettre de liaison est remise au patient lors de sa sortie et transmise le même jour au médecin traitant et, le cas échéant, au praticien qui l'a adressé, dans le respect de la confidentialité. [1] Le numérique permet de la partager sans faire du patient le seul transporteur.

— Pourquoi vous dites « permet » ?

— Une règle dit ce qui est attendu. Un logiciel compatible offre une capacité. Une preuve de livraison ne dit pas si le destinataire a retrouvé l'information et l'a utilisée. Je ne dispose pas d'une mesure nationale française homogène de réception, d'intégration et d'usage effectif à domicile.

— Vous avez dit ça très vite. Ça veut dire que vous ne savez pas ?

— Ça veut dire que je sais quelles questions poser avant d'affirmer que je sais.

## Le fichier, les pistes et le morceau

— Attendez, je vais vous donner un exemple de mon métier. J'envoie une session à un ingé son. On a le même logiciel, mais il n'a pas toutes mes extensions. Il manque des effets, certaines pistes ne sonnent pas pareil. Je peux lui envoyer les pistes audio séparément. Il les entend, mais ne peut pas forcément refaire mes réglages.

— C'est une très bonne distinction.

— Je sais. C'est mon métier.

— Vous transmettez le résultat d'un travail ou de quoi le poursuivre. Un professionnel peut lire un document clinique sans que son logiciel sache exploiter ses éléments. Une donnée structurée doit encore être intelligible pour la personne qui l'utilise.

— Le morceau mixé, les pistes et le projet. Trois choses différentes.

— En santé, il y a aussi l'identité, l'origine de la donnée, les droits, son sens, sa version, sa validation.

— Je vous ai pas dit de soigner des gens avec un séquenceur, hein.

— Je vous explique jusqu'où votre analogie nous aide.

— Vous auriez pu vous arrêter à « très bonne distinction ».

Éric se penche pour lire le dessin de pistes dans le carnet de Winnie. Il ne le corrige pas.

— Prenons un changement de traitement, sans médicament ni posologie. Un PDF lisible, un document CDA et des ressources FHIR n'offrent pas les mêmes possibilités de traitement. La structure ne garantit ni le sens ni un rapprochement correct. [2–3]

— Bon, si c'est écrit « arrêté », ça veut dire arrêté.

— Encore faut-il savoir quoi, quand, par qui. Une information inconnue, absente ou non applicable n'a pas le même sens qu'une réponse négative.

— Ah oui. Si quelqu'un a pas répondu à mon message, c'est différent de me dire qu'il m'a dit non.

— Tout à fait.

— Enfin, ça commence à y ressembler au bout de trois semaines.

— Un logiciel ne peut pas se permettre cette interprétation.

— Moi, si.

— Il faut donc distinguer connexion sûre, syntaxe, sens et usage réel.

— Ça, c'est magnifique. Vous avez inventé quatre moments où on peut dire que c'est pas de sa faute.

— Ou quatre moments où on peut comprendre pourquoi ça ne marche pas. Augmenter le débit ne règle pas une mauvaise identité.

— Et c'est à qui de vérifier qu'on parle de la bonne personne ?

— La qualité de l'identité se construit dès la production puis lors du rapprochement chez le destinataire. En France, l'Identité nationale de santé sert au référencement depuis 2021 dans les conditions du référentiel ; elle doit être qualifiée. [4] Il faut prévoir les exceptions et les corrections.

— Et ça prouve que l'infirmière a le droit de voir le dossier ?

— Vous mélangez l'identité du patient, l'identité du professionnel et ses droits. Pro Santé Connect permet l'authentification des professionnels raccordés. [5] Savoir qui ouvre la porte ne dit pas quelles pièces cette personne peut visiter.

— Vous voyez, là, j'ai mélangé deux trucs que vous aviez séparés exprès.

— Trois.

— Ça va, vous allez pas me faire payer chaque erreur.

— Je ne facture pas les trois séparément.

— Donc l'hôpital envoie le document. Et ensuite ?

— Le destinataire reçoit le contenu, une notification ou le recherche. On vérifie son identité et ses droits, on rapproche le contenu du dossier local. Il faut propager les corrections, préserver origine, version, traces et validation humaine si nécessaire.

— Vous voudriez mettre « reçu », « lu », « utilisé » comme sur mon téléphone ?

— Un accusé technique n'est pas une preuve de consultation, ni la consultation une preuve de prise en charge.

— Donc l'information doit aller plus loin que l'hôpital, mais pas plus loin que nécessaire.

— Oui.

— Voilà. Celle-là vous pouvez la noter, vous.

## Tout le monde dans le même logiciel ?

— Si tous les hôpitaux et tous les gens qui travaillent après l'hôpital avaient le même logiciel, on n'aurait pas ce débat.

— On aurait un débat différent.

— Ah bah forcément.

— Une suite commune peut avoir un vrai intérêt si les besoins sont proches, la migration finançable et les fonctions utiles préservées. Elle réduit certains travaux d'intégration.

— Vous recommanderiez le logiciel unique ?

— Sur un périmètre défini. Pas le logiciel unique de toute la médecine. Même une suite très complète doit parler à l'extérieur. On ne fait pas disparaître l'extérieur en agrandissant l'intérieur.

— Vous, vous voulez que tout le monde garde ses logiciels.

— Je veux qu'on puisse choisir ce qu'il est pertinent de garder. Une fédération repose sur des systèmes autonomes, des conventions communes et des échanges.

— Vous choisissez la complication.

— Je choisis parfois d'éviter une migration plus compliquée. Mais la fédération exige des profils communs, des tests, des services de confiance et de la maintenance.

— Et si le petit logiciel n'arrive plus à suivre les versions du gros ?

— Il faut prévoir compatibilité, calendrier de migration ou transition. Sinon on crée une liberté sur le papier. Je suis favorable aux composants indépendants, pas à ce que chacun invente la signification d'une information qu'il partage.

— Ah, quand vous parlez d'indépendance, c'est sur des trucs qui vous arrangent.

— L'indépendance de choix d'une application et celle de définition d'un vocabulaire commun ne se situent pas au même endroit.

— Dans la musique, je veux bien que tout le monde ait ses propres réglages, mais quand je dis qu'on démarre à la mesure vingt, faut quand même qu'on sache où elle est.

— Exactement.

— Et un dépôt partagé ?

— Il permet de retrouver des informations sans imposer une application commune. Qui l'alimente ? Quelle version fait foi ? Comment garantir sa disponibilité ?

— Donc la boîte commune et les logiciels chacun de leur côté. C'est la fédération avec une boîte.

— Ça peut en être une composante. Ne confondons pas les applications, l'emplacement des données, les services transversaux et la gouvernance des règles.

— On vous demande d'installer un logiciel, et vous finissez par parler de constitution.

— Il faut décider de ce qui est commun et de ce que chacun peut décider seul. Et ce qu'on doit envoyer à quelqu'un ou lui permettre de rechercher.

— Vous envoyez le courrier ou vous dites où il est ?

— Un envoi ciblé est utile quand le destinataire est connu. Une recherche peut limiter l'envoi de données inutiles. On peut notifier un événement puis permettre une récupération ciblée.

— La notification dit que le patient sort. Le dossier dit ce qui s'est passé et ce dont on a besoin après.

— C'est une distinction essentielle.

— Donc la quatrième option, c'est un mélange de tout ça.

— Une architecture hybride, oui. Un document de référence partagé, des applications distinctes, des services communs. Elle permet des transitions graduelles. Elle peut aussi devenir un empilement de couches dans lequel plus personne ne sait qui traite une correction, quelle source fait foi et qui répare la connexion.

— Moi je veux qu'un hôpital puisse changer d'éditeur sans que le domicile ait une facture.

— Cela ne signifie pas que le changement ne coûte rien. Il faut éviter de transférer sans le dire le coût de chaque changement vers les autres.

— Ça, je suis d'accord.

— Très bien.

— Sur ce point.

## Le propriétaire de la prise

— Dans tout ça, c'est qui les gens les plus puissants ? Ceux qui ont les données ? Ceux qui ont les logiciels ? Ceux qui savent faire marcher les deux ?

— Ça dépend du passage obligé. Un hôpital peut produire des données sans savoir les extraire. Un éditeur équipe un parc ; un opérateur commun peut être indispensable. Un intégrateur possède parfois un savoir que ni le client ni l'éditeur ne maîtrisent. Le pouvoir tient aussi à la difficulté de se passer de quelqu'un.

— Mais chaque changement, ça vous fait du boulot ?

— Oui. L'intégrateur peut aussi avoir intérêt à réutiliser ses composants plutôt qu'à refaire chaque adaptation. La question, c'est ce qu'on lui paie : une capacité commune et durable, ou l'entretien de particularités dont le client ne sait plus se passer.

— Vous pourriez donc me vendre un truc qui va vous faire gagner moins d'argent la prochaine fois ?

— Si je peux le réutiliser ailleurs, j'ai aussi un intérêt économique à le faire.

— Imaginez douze logiciels. Ça fait douze connexions ?

— Dans un modèle fictif avec un échange spécifique par paire : douze fois onze, divisé par deux, soit soixante-six paires. Avec un socle réellement commun, le dessin peut se ramener à douze connexions.

— Vous passez de soixante-six à douze. Vous avez viré cinquante-quatre contrats.

— Je n'ai viré aucun contrat. C'est une topologie, pas la comptabilité d'un marché. Une paire peut couvrir plusieurs flux et le socle plusieurs services ou traductions.

— Mais c'est qui qui possède le truc au milieu ?

— Si une seule entreprise sait exploiter le socle, si les règles ne sont pas documentées ou les tests inaccessibles aux autres fournisseurs, on risque de remplacer douze dépendances par une seule, plus importante. Qui modifie les règles, qui arbitre les désaccords, qui finance les transitions ?

— On a libéré tout le monde de son éditeur, et maintenant tout le monde attend votre appel.

— C'est possible. Pour l'éviter, on demande des spécifications utilisables, des tests reproductibles, des responsabilités identifiées, un transfert de compétences et une capacité de reprendre l'exploitation avec un autre prestataire. Le caractère ouvert d'un standard aide, mais ce n'est pas une preuve de substituabilité.

— Open source, c'est libre, non ?

— Le code libre et le standard ouvert, ce n'est pas la même chose. Un logiciel propriétaire peut appliquer un standard public. Un logiciel libre peut être exploité de manière si spécifique que le client ne sait pas changer de prestataire.

— En fait, les gens vendent trois libertés différentes sous le même mot.

— Choisir, utiliser avec d'autres, remplacer. Elles ne se déduisent pas automatiquement l'une de l'autre.

— Les petits éditeurs ont intérêt aux standards ?

— Si les règles sont prévisibles et les tests accessibles. Mais tous doivent financer les mises à niveau.

— Celui qui installe la connexion paie. Celui qui l'utilise gagne du temps.

— Parfois c'est le même, parfois non. Une étude de l'OCDE aux Pays-Bas, en 2022, rapporte cette difficulté : selon les experts interrogés, sans incitations suffisantes, les prestataires supportaient l'essentiel des coûts alors que les bénéfices revenaient surtout à d'autres acteurs. [6] Ce n'est pas transposable tel quel à la France.

— Moi, quand on me demande de faire gratuitement la promo d'un truc en me disant que ça va bénéficier à tout le monde, en général je demande la liste de tout le monde.

— Et parfois, vous avez raison.

— Parfois ?

— Il faudrait voir la liste.

## Le prix de la porte

— Deux systèmes. Dans le premier, tout le monde bosse dedans. Dans l'autre, chacun garde son outil et on les fait communiquer. Lequel est le plus cher ?

— Il faut comparer les mêmes usages, organisations, qualités de service et exigences de sécurité.

— On va dire que les deux font le boulot. Vous avez besoin qu'on vous précise énormément de choses avant de vous demander un prix.

— C'est même une de mes principales activités.

— Allez, on fait un exemple. Me donnez pas des milliards : à partir d'un certain montant, tout le monde devient très détendu avec l'argent des autres.

— Un modèle fictif. L'unification coûte quatre millions au départ et sept cent mille par an. L'interconnexion de systèmes existants : un million huit au départ et un million cent mille par an. Les services sont supposés comparables, y compris en matière de sécurité ; les coûts sont constants, sans actualisation ni coûts de rupture.

— Pourquoi l'unification coûte plus cher au départ ?

— Dans cette hypothèse, il faut migrer les données et applications, former les utilisateurs et organiser la transition. L'interconnexion conserve davantage d'existant mais coûte ici plus cher à maintenir : liens, versions, traductions et tests. Ce n'est pas une loi industrielle.

— Donc à cinq ans, quatre millions plus trois millions cinq. Sept millions cinq.

— Oui.

— Et de l'autre côté, un million huit, plus cinq millions cinq. Sept millions trois. C'est vous qui gagnez.

— Ce n'est pas moi qui gagne. C'est l'option d'interconnexion qui présente, dans cet exemple et à cet horizon, un coût cumulé inférieur de deux cent mille euros.

— C'est une manière très élaborée de refuser un compliment.

Winnie reprend les deux additions sur son téléphone.

— À dix ans, onze millions pour l'unification. Douze millions huit pour l'autre. Là, vous perdez un million huit.

— Toujours en coût cumulé, oui.

— Ah, maintenant c'est vous.

— Écoutez, si vous tenez absolument à m'attribuer une architecture, attribuez-moi au moins le droit de changer d'architecture.

— On va voir. À quel moment les deux se rejoignent ?

— Deux millions deux d'écart initial, quatre cent mille euros d'écart annuel dans l'autre sens. Deux millions deux divisés par quatre cent mille : cinq ans et demi.

— Donc à partir de cinq ans et demi, il vaut mieux prendre le gros logiciel.

— Il coûte moins cher dans ce modèle après cinq ans et demi. Je ne vous ai pas encore dit ce qu'il vaut pour vous.

— C'est marrant, chaque fois que je trouve un résultat, vous me donnez une autre question.

— À neuf cent mille euros d'interconnexion par an, le seuil passe à onze ans ; à un million trois, à trois ans et huit mois environ. Si la migration unifiée coûte cinq millions plutôt que quatre, on passe à huit ans avec les coûts annuels initiaux. Le classement change sans changer de philosophie.

— Donc la réponse dépend des coûts qui n'ont pas encore eu lieu.

— Oui. On peut d'abord qualifier un échange critique de sortie avant de généraliser une architecture. On acquiert de l'information sur ses propres coûts.

— Vous prenez pas le plus cher parce que vous êtes libre. Vous prenez le plus cher parce que vous pensez que cette liberté pourra servir.

— La possibilité de remplacer un composant peut avoir de la valeur. Mais il faut vérifier qu'elle existe vraiment.

— Moi, si je mets un million huit de plus sur dix ans pour pouvoir changer, et qu'au moment où je veux changer vous me dites qu'il faut encore trois ans de boulot, je vais vous appeler.

— J'espère que vous aurez demandé le coût avant de signer. Il faut tester l'export, la réimportation, les historiques, les droits et la continuité.

— Donc la porte existe, mais vous savez pas toujours si on peut passer avec les meubles.

— Voilà. Une suite commune peut être réversible ; une fédération peut coûter très cher à faire évoluer. L'ouverture affichée ne suffit pas.

— Mais est-ce que cette porte vaut un million huit ?

— On ne le sait pas. Il faudrait connaître la probabilité des changements, les pertes évitées, les coûts de sortie, actualiser les flux. Notre million huit est un écart de coût cumulé à dix ans, pas la valeur calculée d'une option.

— C'est dommage, j'avais préparé le bouton « égal ».

— Gardez-le pour la prochaine question.

Winnie éteint l'écran de son téléphone. Il laisse le calcul ouvert.

— Ce qui m'intéresse, c'est à qui arrive la facture. Une grosse boîte change son logiciel, c'est les petites qui adaptent les leurs ?

— Il faut prévoir qui finance les adaptations et les tests, qui maintient les profils et combien de temps on garantit l'ancien mode d'échange. Sinon la décision peut être excellente dans les comptes d'un établissement et mauvaise pour l'ensemble.

— Quand on veut faire des économies, on aime bien que les conséquences apparaissent dans le tableau de quelqu'un d'autre.

— Il faut les faire apparaître dans le périmètre de comparaison, et tester les échanges avec les outils des destinataires.

## Des clients qui réussissent sans vous

— Ça vous est déjà arrivé qu'un client change un composant sans vous ?

— Oui. Une équipe a remplacé une partie d'un dispositif d'échange de documents sans nous solliciter. On avait livré les spécifications, mis en place des jeux de tests, formé l'équipe et documenté la reprise. Ils ont trouvé un autre composant, l'ont qualifié et ont poursuivi l'exploitation.

— Et vous étiez content ?

— Très. Cela signifiait que les connaissances n'étaient pas restées dans la tête de deux consultants.

— Ils vous avaient appelé pour vous le dire ?

— Non, j'ai appris ça par un ancien collègue.

— Même pas un message ?

— Non.

Éric repousse légèrement la carte de visite qui se trouve près de son verre.

— Ils auraient pu m'en parler, cela dit. J'aurais aimé voir comment ils avaient fait.

— Wesh, vous êtes vexé qu'ils aient réussi tout seuls.

— Je ne suis pas vexé qu'ils aient réussi. Je trouve dommage de n'avoir pas eu l'occasion de discuter du résultat avec eux. Il y a une différence.

— Moi je comprends. Y a un jeune, je lui avais prêté du matos, je lui avais fait rencontrer deux personnes. Il a sorti un morceau. Je l'ai appris par quelqu'un qui me l'a envoyé.

— Il ne vous avait pas donné de nouvelles ?

— Non. Mais je suis content pour lui, tranquille. C'est même le but. Faut pas que les jeunes aient besoin de toi toute leur vie.

— Vous avez écouté le morceau ?

— Bah oui.

— Plusieurs fois ?

— La première fois, j'écoutais le morceau. Après, je vérifiais un truc sur le son.

— Quel truc ?

— Un truc de professionnel.

Un silence. Éric ne relance pas.

— Revenons à vous.

— Volontiers.

— Quand les clients réussissent sans vous, ils ne vous paient plus. Ça va pas à l'encontre des intérêts de votre boîte ?

— Si notre chiffre d'affaires repose sur un système que personne d'autre ne comprend, oui. Mais on peut proposer de nouvelles solutions ou réutiliser la compétence ailleurs. Il faut accepter que le client ne revienne pas.

— Donc faut accepter d'être choisi.

— Et de ne pas l'être.

— C'est bien. C'est facile à dire quand on n'est pas en train de chercher une mission.

— Vous avez une autre définition de l'indépendance quand vous cherchez un contrat de musique ?

— Non, la mienne est constante. Je peux avoir des désaccords ponctuels avec elle.

Éric sourit. Winnie reprend sa carte, lit le nom du cabinet.

— Vous n'avez pas besoin de connaître la moitié du secteur pour vous assurer qu'un client pourra se passer de vous ?

— La liberté n'oblige pas le client à maîtriser chaque ligne de code. Il doit pouvoir vérifier une reprise et mobiliser des compétences autrement qu'en appelant toujours la même personne.

— Ce que j'entends, c'est que vous voudriez qu'on ait besoin de votre métier, mais pas de vous.

— J'aimerais quand même être parmi les personnes auxquelles on pense.

— Voilà. Merci.

## Ce qui devait rester différent

— Il y a eu des fois où vous avez trop voulu préserver cette liberté ?

— J'ai eu un désaccord sur un programme d'échange d'informations de sortie. Des applications anciennes, des versions différentes. Au départ, conserver cette coexistence était utile : les éditeurs ne pouvaient pas changer en même temps et les professionnels avaient besoin des documents.

— On ne va pas dire à un patient qu'il doit rester à l'hôpital parce qu'il y a une mise à jour.

— On avait maintenu un canal documentaire lisible, qualifié, en parallèle de l'intégration de certaines données. Une solution de continuité si la partie structurée posait problème. Mais la coexistence a duré.

— Qui décidait ?

— Les organisations pilotaient le programme. J'ai recommandé de laisser une grande latitude sur les profils et de maintenir leurs correspondances plutôt que d'imposer un noyau commun trop tôt.

— Pourquoi trop tôt ?

— Une règle commune peut devenir un obstacle à l'arrivée de nouveaux acteurs si elle est trop difficile à faire évoluer.

— Mais vous saviez que les profils différents créaient des problèmes ?

— Les retours de qualification signalaient le nombre de correspondances spécifiques, et les tests montraient que le traitement des corrections n'était pas compatible dans tous les cas.

— Et on vous a proposé quoi ?

— Un noyau minimal : la référence à un document, l'état d'une correction. Les éditeurs conservaient leurs extensions locales. Convergence progressive, qualification, maintien temporaire du canal documentaire. C'était techniquement possible.

— Ça ressemble à ce que vous me racontez depuis tout à l'heure.

— Une gouvernance était prévue. Mon objection concernait sa pérennité : qui empêcherait le noyau de devenir beaucoup plus important ? J'ai recommandé de maintenir les variantes et de renforcer leurs traductions.

— Même avec les alertes ?

— Je pensais traiter ces problèmes par la qualification des correspondances.

— Vous étiez certain d'avoir les moyens ?

— Pas certain. Il aurait fallu augmenter la maintenance et stabiliser les versions plus longtemps. Le noyau commun avait aussi été chiffré, avec un calendrier et une enveloppe mobilisable. Il fallait encore que les éditeurs réalisent leurs mises à niveau. Je ne peux pas vous dire qu'on aurait forcément réussi en le choisissant.

— On vous demandait pas de savoir si on allait réussir. On vous demandait de choisir avec ce qu'on savait.

— Oui. J'avais des raisons de considérer le risque d'enfermement.

— Les tests n'étaient pas bons, les équipes n'étaient pas certaines d'avoir assez de moyens, et vous avez choisi un truc qui leur demandait davantage de moyens ?

— On a conservé les variantes. Les tests de correction n'étaient pas tous satisfaisants et nous n'avions pas fixé de seuil commun pour revoir le choix.

— Qu'est-ce qui s'est passé ?

— Un document corrigé a été transmis et pouvait être lu. Mais l'application n'a pas reconnu automatiquement qu'il remplaçait la version précédente.

— On avait les deux versions ?

— Oui. L'ancienne dans l'historique local, la nouvelle par le canal lisible. L'intégration a été mise en attente et l'équipe destinataire alertée. Elle a dû vérifier la version de référence et procéder à une reprise manuelle. L'intégrateur a entretenu des adaptations supplémentaires. Deux effets distincts. Je ne prétends pas qu'il y a eu un dommage pour un patient.

— Et ça vous a fait changer d'avis ?

— Sur le besoin de financer correctement les traductions, cela a conforté ma position. Sur la décision de conserver les variantes, non.

Winnie laisse passer quelques secondes.

— Attendez. Vous aviez une solution pour avoir moins de traductions, vous ne l'avez pas choisie, les traductions ont posé problème, et vous en concluez qu'il fallait payer davantage de traductions ?

— Harmoniser les profils réduit certaines correspondances, mais exige une mise à niveau. Les traduire préserve davantage d'autonomie locale, mais suppose de prouver que le sens est conservé. On ne peut pas recréer une information absente du format d'origine.

— Je comprends les deux options. Mais la première était limitée à quelques éléments communs. C'est pas comme si on vous avait demandé d'installer le même logiciel partout.

— Non. Mais qui aurait eu le pouvoir d'étendre ce noyau, et qui aurait pu s'y opposer ?

— Et avec les traductions, vous aviez davantage de garanties ?

— Pas sur le résultat.

— Ce qui me gêne, c'est que le problème des traductions, lui, était déjà là.

— Et le coût de la mise à niveau aussi. Un petit éditeur pouvait ne pas suivre.

— Pour l'équipe à domicile, qu'est-ce que votre choix a changé ?

— Elle a conservé la possibilité d'utiliser son application.

— Avec l'autre option, elle la conservait aussi.

— Sous réserve que son éditeur effectue la mise à niveau et que la gouvernance ne change pas les conditions.

— Et avec votre option, sous réserve qu'il y ait assez d'argent pour les traductions.

— Oui.

Winnie relit ses notes. Il ne barre rien, cette fois.

— C'est vous qui avez décidé ?

— J'ai recommandé le choix, et je l'ai défendu. Le comité de pilotage l'a retenu. Je ne vais pas vous expliquer qu'il ne me concernait pas parce que la décision formelle appartenait à d'autres.

— Au moins, vous assumez ça.

— J'assume la recommandation. Et je maintiens qu'une convergence des usages par des mécanismes de traduction correctement qualifiés peut être préférable à une convergence des profils.

— J'ai pas dit le contraire. Je vous demande si, dans cette situation-là, vous estimez que vous avez bien choisi.

— Je considère que nous n'avons pas donné à l'option retenue les moyens nécessaires pour atteindre tous ses objectifs. Je ne considère pas que le choix était erroné.

— Et moi je considère que si on choisit une solution dont on sait qu'elle a besoin de moyens, les moyens font partie du choix.

— Certainement. Mais vous n'avez pas toujours la maîtrise de toutes les décisions budgétaires qui en découlent.

— L'infirmière qui doit reprendre à la main, elle l'a encore moins.

Éric acquiesce. Il ne revient pas sur sa recommandation.

— On fait comment pour éviter de s'engueuler pendant quinze ans sur le truc qui aurait marché ?

— On fixe les critères avant de choisir : tests des données manquantes, identifiants, corrections, intégration sans reprise manuelle, disponibilité, délais et coûts. On reprend l'arbitrage si les conditions changent.

— Vous auriez fait ça différemment ?

— J'aurais mieux exigé les moyens et les responsabilités de maintenance. Mais je ne renoncerais pas à la liberté d'évolution des systèmes.

— C'est votre réponse que je vais écrire.

— Alors écrivez la distinction.

— Je vais écrire les deux.

Winnie referme son carnet, puis le rouvre.

— Vous savez que je ne suis pas obligé de prendre votre conclusion ?

— Bien entendu. Vous êtes indépendant.

— Merci.

— Ce n'est pas une validation de votre conclusion.

Winnie glisse la carte de visite d'Éric dans sa poche.

— Je vais quand même garder votre numéro.
