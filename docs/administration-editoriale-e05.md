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

## E06 — Contrôle d’intégrité et circuit de publication

- Le registre `media-prototype/editorial-locks.json` est calculé à partir du corpus de référence 9dcf5e9aca45b1b1175a749ed02d5c8659115d34. Il contient les empreintes SHA-256 du corps (seules fins de ligne CRLF/LF normalisées) et du frontmatter protégé (YAML interprété, clés triées). Seuls image_alt, taille_image_liste, mise_en_avant, affichage_accueil, affichage_rubrique et seo sont exclus de l'empreinte de métadonnées. Le registre ne signe pas le contenu et ne constitue pas un contrôle d'accès.
- Chaque build vérifie le corpus complet, détecte ajout, suppression, renommage, modification du texte ou des métadonnées protégées. Les réglages de préproduction doivent conserver preview, indexable=false et analyticsToken vide. Le contrôle qualité s'exécute sur toutes les PR vers prototype-pages-cms et les modifications de configuration CMS déclenchent les vérifications.
- Pour un remplacement autorisé : consulter manuscrit figé, PV et passation ; vérifier le GO ; comparer l'ancienne et la nouvelle source ; produire les empreintes avec `cd media-prototype && node scripts/check-frozen-corpus.mjs --snapshot` ; actualiser uniquement les deux empreintes du fichier concerné dans le registre après comparaison de toutes les autres ; actualiser registres éditoriaux et tests ; faire examiner le diff de la PR ; attendre le succès du contrôle qualité ; fusionner puis vérifier Cloudflare. Ne jamais régénérer silencieusement le registre pour faire passer un échec.
- La protection de branche reste à configurer dans GitHub Settings > Branches ou Rules > Rulesets : exiger une PR vers prototype-pages-cms et main, checks requis adaptés aux workflows de chaque branche, interdiction force-push et suppression, limiter les contournements. Ne pas exiger d'approbation tierce sans relecteur disponible ni imposer à main un check qui ne s'y exécute pas. Vérifier les droits de Pages CMS et le workflow de branches sur la branche de recette avant de rendre ces règles obligatoires. Aucun droit de collaborateur ni réglage de visibilité n'a été changé. Le dépôt public et le site noindex restent accessibles ; confidentialité à traiter séparément si souhaitée.
