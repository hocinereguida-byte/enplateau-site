# MEM-01 — accès membre gratuit
## Politique validée
- Premier tiers du corps de chaque article en accès anonyme ; texte intégral pour tout membre authentifié ; aucun paiement.
- Google, LinkedIn OIDC, Facebook, X OAuth 2.0 et e-mail ; TikTok à réexaminer.
- Titres, chapôs, accueil, catalogues, conversations, pensées et recueils restent publics par défaut (à confirmer pour les recueils).
- Coupure au bloc complet ou, exclusivement dans un dialogue structuré et validé, entre une réponse entière et une nouvelle question, au plus proche de 1/3 ; `reviewDrift` est une tolérance d'audit de ±8 points, non un seuil d'autorisation. Tout écart significatif doit être arbitré avant activation.
- `memberPolicy.enabled=false` : ne jamais masquer un contenu en préproduction active sans authentification effective.

## Architecture cible
1. Garder Astro statique pour les pages publiques et les extraits. Produire les deux parties depuis le même rendu littéraire ; aucune mutation du manuscrit.
2. Envoyer la partie réservée dans un stockage privé (R2 sans domaine public, ou équivalent), hors de `dist`. Une Pages Function valide réellement la session Supabase avant de renvoyer le contenu.
3. Supabase Auth : PKCE pour les fournisseurs, vérification e-mail, gestion sûre des sessions et révocation, une identité interne stable. Configurer les fournisseurs dans leurs consoles. Ne jamais stocker de clé secrète dans Git.
4. Retour uniquement vers une URL interne après connexion ; restaurer la lecture. Ne pas mettre en cache partagé les réponses réservées ; vérifier les routes directes, les anciennes previews et les chemins statiques.
5. Le dépôt GitHub est public et le corps intégral est présent dans `content/articles`. Décider de la migration des sources privées **avant activation** et traiter les anciennes copies et previews ; rendre un dépôt privé seul ne rappelle pas les copies déjà distribuées. Ne pas changer sa visibilité sans décision explicite.
6. Séparer newsletter et compte gratuit ; champs minimaux, politique de confidentialité, suppression du compte, consentements distincts. Limiter les abus par le contrôle de débit et une vérification e-mail.

## Recette
- Audit de tous les corps HTML par parse5, conservation exacte des deux fragments concaténés, titres non isolés, répliques complètes, fragments autonomes `publicPreviewHtml` et `privateRenderHtml` (avec fermeture/réouverture de la seule enveloppe du dialogue si nécessaire) ; concaténation exacte réservée aux fragments bruts `publicHtml` et `privateHtml` ; aucun export du fragment privé à cette étape.
- Vérification de la non-divulgation anonyme (HTML, JS, JSON, endpoint, cache, source, prévisualisations).
- Test réel de chaque fournisseur, du formulaire e-mail, retour au point de lecture, déconnexion, expiration, réinscription et échec fermé.
- Préproduction seulement. Aucun compte externe créé ni fournisseur activé par MEM-01. Aucun changement de droits du dépôt.
- Suite : MEM-02, provisionnement du projet Supabase et configuration sécurisée de la connexion e-mail ; puis MEM-03, fournisseurs sociaux.
