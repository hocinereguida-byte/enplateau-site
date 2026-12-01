# Audit des dialogues — Reportages et chroniques — 1er décembre 2026

Statut : candidat technique consolidé, sans déploiement. Base : DIALOGUES-PE V1.0, commit e061e294ba9a31ac6f55e287c5e0f30d59b6ff7c.

## Périmètre et résultats
Comparaison exacte des répliques autonomes des quinze articles avec leurs sources Google Drive (version figée), lecture contextuelle des attributions en place et vérification des empreintes des corps Markdown, des groupes et de la couverture des répliques.

| Signature | Article | Version | Répliques | Groupes | Empreinte |
|---|---|---|---:|---:|---|
| Oscar Sansfroid | Sophie Bornée | V10.0 | 60 | 27 | e5f17f78 |
| Oscar Sansfroid | Claire Bordelle et Kevin Sauveur | V9.1 | 59 | 32 | 148b9321 |
| Oscar Sansfroid | Caserne | V6.6 | 60 | 24 | ebd7d23e |
| Oscar Sansfroid | Blanchisserie | V2.0 | 20 | 13 | d85dfabd |
| Oscar Sansfroid | Sortie Plus | V2.0 | 32 | 19 | e102e2b6 |
| Lola Genzed | Nathalie Solo | V5.1 | 19 | 15 | 1069a906 |
| Lola Genzed | Patrick Delaplace | V10.0 | 12 | 12 | 9e427296 |
| Lola Genzed | Claire Pleinpot | V2.0 | 17 | 12 | 69305f6c |
| Lola Genzed | Véronique Alachaine et Sandrine Chill | V2.2 | 12 | 8 | c0e513ae |
| Lola Genzed | Sophie Touclic | V2.1 | 11 | 10 | 460353d6 |
| Thierry Chmonfils | Bernard Daiterre | V1.7 | 7 | 5 | 1da83a7a |
| Thierry Chmonfils | Luc Sapousse | V2.4 | 45 | 23 | 1dce4d38 |
| Thierry Chmonfils | Gérard Messie | V2.1 | 19 | 11 | 8c3c008a |
| Thierry Chmonfils | Stéphane Bledur | V2.1 | 27 | 16 | 7ab45770 |
| Thierry Chmonfils | Romain Duvent | V2.1 | 39 | 17 | 44e689ff |
| Total | 15 articles | | 439 | 244 | 15/15 conformes |

Aucune erreur de locuteur détectée, aucun doublon ni réplique autonome non couverte, aucune divergence textuelle avec Drive. Aucun paragraphe narratif ne correspond au motif de reformatage générique hérité côté navigateur. Les citations intégrées au récit restent dans la narration. Les locuteurs non nommés ne sont pas inventés. Aucune modification du manuscrit ou des fichiers de distribution des reportages.

## Consolidation
Les cinq corrections des Petits Entretiens (Marc Voitou et Kevin Obstin) restent incluses par filiation du commit parent. Total des deux campagnes : 30 articles et 2 346 répliques autonomes contrôlées, cinq corrections d'attribution dans deux articles.

## Réserves
Contrôle statique et comparaison des répliques, non recette visuelle en navigateur ni compilation Astro. Ce commit est isolé ; aucune fusion, mise à jour de branche ou mise en ligne autorisée par cet audit.

## Rapprochement avec la branche active

Le rapport ci-dessus conserve le constat du candidat 62f9f215. Les cinq corrections des Petits Entretiens sont déjà intégrées et déployées en préproduction (PR 62, commit d940c32882df50ac774097e72545cb94254893b0, vérification Cloudflare 46570338824 réussie). Le présent rapprochement reprend uniquement ce rapport ; aucun changement supplémentaire aux trente fictions ni aux attributions. La recette visuelle complète des trente articles reste distincte.
