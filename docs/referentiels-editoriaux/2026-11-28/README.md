# Référentiels éditoriaux — instantané du 28 novembre 2026

Import documentaire depuis Google Drive. Source de vérité : classeurs et décisions éditoriales, non ce snapshot. Cette archive n'est pas consommée par le build Astro ni par Pages CMS et ne constitue pas une autorisation de publication. Aucune modification des articles ni des routes actives.

## Contenu

- cycles-conversations.json : inventaire général des 20 cycles et 134 conversations distinctes de la prédistribution V0 (deux emplacements par conversation, libellés et statuts conservés). Santé inclut C8. Immobilier : seule C1 documentée dans cette prédistribution ; ne pas extrapoler les autres.
- contextes-sectoriels-v2.json : 198 unités issues des 14 onglets sectoriels V2.
- mobilites-v3-tourisme-v2.json : Mobilités V3 cible, 7 conversations, 17 contextes, 85 angles (68 principaux + 17 compléments), 25 angles C2, 10 correspondances historiques V2–V3. Tables Mobilités V2 conservées. Tourisme V2 : 14 contextes, 70 angles, deux recadrages proposés non appliqués ; audit de frontière conservé.
- architectures-historiques-v3.json : huit tableaux d'architecture et de programmation Immobilier, Industrie, Agriculture et Énergie, statuts et réserves d'origine conservés.

## Règles de synchronisation

Les données d'origine peuvent diverger entre prédistribution V0, versions sectorielles V2/V3 et taxonomie technique active. Ne jamais écraser automatiquement une classification validée par une proposition plus récente. Le découpage Mobilités C2 en cinq contextes est retenu dans son principe, mais ses identifiants et angles restent à auditer. Les identifiants historiques C2-U1 et C2-U2 ne sont pas les mêmes objets que les codes cibles V3. Les deux reformulations Tourisme restent des propositions, pas des substitutions acquises. Un seul cycle, contexte principal et angle propriétaire par décision ; respecter les frontières intercycles. Pour toute activation CMS, valider la correspondance exacte, l'identifiant stable et l'absence de collision avant de modifier les routes, la taxonomie active et les tests.

À la date de l'import, la taxonomie d'Astro comprend 20 cycles, 30 conversations et 27 contextes déclarés. Ce nombre ne signifie pas que toutes ces rubriques ont des publications. Le stock de 24 manuscrits intégrés et le design existant ne sont pas modifiés. L'archive contient des propositions éditoriales, qui ne doivent pas être interprétées comme des articles publics ou des angles validés.

Sources : classeur maître https://docs.google.com/spreadsheets/d/17v-eEeMTimqUQp4Pw9QCZdLl7HOF_bLFqcHIFStVQi4/edit ; prédistribution https://docs.google.com/spreadsheets/d/1QaP8JAI2jrEriefhOu8Pga7pm562mb8bIiqhteUZ5fM/edit ; audit Mobilités C2/Tourisme https://docs.google.com/document/d/1jYSLpXkTjf3HuqqKiZJdyjoHq2z_vTLtcLvvHYIISLg/edit .
