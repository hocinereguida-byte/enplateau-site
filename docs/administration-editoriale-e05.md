# E05 — Administration éditoriale du corpus figé

## Règles opérationnelles

- Branche autorisée : prototype-pages-cms. Ne jamais enregistrer sur main.
- Les 20 collections sectorielles servent à consulter les 32 articles figés. Les champs de contenu, signatures, classement, sources, visas et dates sont en lecture seule. La création, le renommage et la suppression sont désactivés dans ces collections. Le pilote V1 est isolé en consultation, sans récursion.
- Champs éditables : texte alternatif, taille d'image dans les listes, mise en avant, affichages accueil/rubrique et SEO. Si seo.image_alt est renseigné, il prévaut sur image_alt. Ne pas remplacer un visuel sans validation.
- Les six signatures sont des personas éditoriales, non des comptes utilisateurs : Oscar Sansfroid, Lola Genzed, Thierry Chmonfils, Jean Toksik, Emma Santhune, Winnie Bouba. Ne pas créer de droits ou de comptes à leur nom.
- Nouvelle version : figeage Drive + PV + passation + GO technique ; PR dédiée ; actualiser registre de classification et de sélection, empreintes et rendu spécifique ; vérifier les tests avant fusion ; vérifier le SHA servi. Aucune publication publique sans décision distincte.

## Recette authentifiée (à effectuer sur une branche de test, pas sur la préproduction active)

1. Ouvrir https://app.pagescms.org/ avec son compte autorisé, sélectionner le dépôt et une branche de test issue du commit de recette. Vérifier 20 collections et 32 entrées (hors archive).
2. Ouvrir Luc Sapousse, Patrick, Nathalie et les deux Regards croisés. Vérifier champs, options, lecture seule et absence de création/renommage/suppression. Laisser vides les genres/perspectives des analyses transversales.
3. Enregistrer une modification réversible d'un texte alternatif ou d'une présentation sur la branche de test. Comparer le diff Git : aucune mutation de corps, de dates, de notices, de références ou de champs inconnus ; contrôler le maintien des tableaux de métadonnées imbriquées. Annuler la modification sur cette branche après test.
4. Vérifier le rôle GitHub/CMS des collaborateurs autorisés et l'accès réel aux branches. Les champs readonly et operations limitent le formulaire, pas les permissions GitHub ni l'accès au site. Ne pas fournir de mot de passe ni de jeton dans un chat.
5. Exécuter check:cms, check:classification, build et recette de préproduction. Si une sérialisation CMS modifie les manuscrits, interdire les sauvegardes des collections figées jusqu'à résolution.

Le corpus reste en préproduction uniquement. Le noindex ne constitue pas un contrôle d'accès. Aucun test authentifié ni contrôle des droits réels n'est attesté par cette configuration.
