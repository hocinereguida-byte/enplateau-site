# Audit des dialogues — Grands Entretiens — 1er décembre 2026

## Périmètre
Branche de référence : prototype-pages-cms, commit d940c32882df50ac774097e72545cb94254893b0.
Le registre editorial-admissions.mjs contient une seule admission dans le format grand-entretien-approfondi, distinct des quinze Petits Entretiens historiques. Le contrôle ne couvre pas les manuscrits qui ne sont pas encore admis dans cette branche.

## Philippe Lardelaguère — Lola Genzed — IND-C4-RSS-04 — V2.5
Source : https://docs.google.com/document/d/1F9W7TfakOEB3AuksgpUkn8Q3LJ8vU4x24hp9htx2Skw/edit
Distribution : media-prototype/src/lib/grand-interview-dialogue.mjs.

| Contrôle | Résultat |
|---|---:|
| Paragraphes du corps éditorial | 299 |
| Répliques Lola Genzed | 133 |
| Répliques Philippe Lardelaguère | 125 |
| Total des répliques | 258 |
| Paragraphes de continuation de Philippe | 12 |
| Groupes de dialogue | 21 |
| Paragraphes narratifs | 20 |
| Intertitres | 9 |
| Divergences textuelles avec Drive (intertitres hors marqueur Markdown) | 0 |
| Erreurs d'attribution détectées | 0 |
| Empreinte du corps normalisé | 78b805a9, conforme |

Les 299 paragraphes correspondent à une séquence contiguë du manuscrit Drive ; les éléments liminaires et annexes documentaires ne sont pas comptés. Lecture contextuelle de chaque prise de parole et de chaque continuation : aucune inversion détectée. Exemple des paragraphes 13 et 14 (index zéro) : « Ah, je préfère. » puis « Vous conseillez des entreprises qui se demandent si elles doivent fermer leur usine ? » sont deux prises de parole successives de Lola. Les douze continuations sont rattachées à Philippe, sans création d'une nouvelle réplique. Les passages narratifs restent hors dialogue.

Le moteur de rendu JavaScript a été exécuté isolément avec le corps exact et neuf ancres de test ; il restitue 258 locuteurs, 12 continuations, 21 groupes et 9 intertitres. Aucun échec de structure ni continuation attribuée à Lola. Ceci n'est pas une compilation Astro ni une recette visuelle de la page déployée.

## Consolidation et décision
31 fictions contrôlées dans les trois campagnes : 15 Petits Entretiens (1 907 répliques, 5 corrections), 15 reportages (439 répliques, aucune correction), 1 Grand Entretien (258 répliques, aucune correction), total 2 604 répliques. Les 12 continuations ne sont pas comptées comme nouvelles répliques. Les deux Regards croisés sont hors périmètre.

La branche de référence intègre déjà les corrections des Petits Entretiens. Le rapport des reportages issu du candidat isolé 62f9f215188fb41bd381d71eb976bd9150ef5a31 est conservé dans ce nouveau candidat. Aucun manuscrit ni moteur de rendu modifié. Aucun changement de branche, fusion ou déploiement déclenché. Pour toute nouvelle admission, refaire le contrôle sémantique des locuteurs et des continuations, en plus des contrôles automatiques existants.

## Actualisation du périmètre après E07.7

Le constat initial ci-dessus est conservé comme historique du candidat e355fd1. Depuis, Caroline Guicheton V2.5 (CUL-C5-U2-FIN-01) a été admise par la PR 63, commit 6851e5d5da9bb208f4c667c95b3f7ce9b205cd5e, après GO explicite de la direction. Le rapport des reportages est déjà consolidé sur cette branche ; ne pas le remplacer par sa version candidate antérieure.

Caroline : 279 paragraphes du corps, 120 prises de parole de Lola et 122 de Caroline, 3 continuations de Caroline, 25 séquences, 26 narrations, 8 intertitres. Empreinte publique b149ffe0. Relevé éditorial E07.6 : https://docs.google.com/document/d/1qnNnCArCF51DcHRQSiDdWrED8hSgAHk7549R7VHROLY/edit. Lors de l'admission : 279 lignes rapprochées du manuscrit, zéro anomalie structurelle, choix contextuels 99 et 189 confirmés. Cette actualisation reprend le visa éditorial et la recette E07.6, et ne constitue pas une nouvelle relecture sémantique exhaustive indépendante de Caroline.

La compilation Astro E07.7 et la recette des 34 articles ont réussi (141 pages). Vérification Cloudflare 46572825739, job 142387865564 : le 1er décembre à 04:04 UTC, les deux articles étaient servis sur le commit attendu ; le HTML de Caroline a été comparé au corps exact et aux 242 attributions, 3 continuations, 8 intertitres ; les cinq corrections PE restent confirmées. La recette visuelle en navigateur demeure distincte.

Bilan combiné actualisé : 32 fictions (hors deux Regards croisés), 2 846 prises de parole, 5 corrections dans 2 articles. 15 continuations des deux Grands Entretiens sont exclues du nombre de prises de parole. Aucun changement de manuscrit ni de moteur de rendu requis.
