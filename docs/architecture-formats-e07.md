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
