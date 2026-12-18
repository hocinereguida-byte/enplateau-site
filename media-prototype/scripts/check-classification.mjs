// Verrou de classement éditorial V6 des manuscrits en préproduction.
// Registre des versions actuellement retenues sur Google Drive pour la consultation de préproduction.
import { readFileSync, readdirSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { admissions } from './admissions.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../content/articles');
const records = [
  "services-entreprises/b2b-c1-u2-str-01-arnaud-lambissieux.md|B2B-C1-U2-STR-01|services-entreprises|V1.0|strategie-gouvernance|B2B-C1-U2||C1-U2|entretien|grand-entretien|1cd-6z0CO-JkypAbMiKCcrs8dDVigDP8jdfIjCEQHpNo",
  "mobilites/mob-c2-u3-str-01-michel-geai-de-cabrio.md|MOB-C2-U3-STR-01|mobilites|V1.0|strategie-gouvernance|MOB-C2-U3||C2-U3|entretien|grand-entretien|1yS1SykpwVpUoGbEJhUU_54K3x6cMDhjLknVYHEWSEis",
  "energie/ene-c5-e02-alain-chossadouille.md|ENE-C5-E02|energie|V2.0|strategie-gouvernance|ENE-C5-E||C5-E|entretien|grand-entretien|1gZa-KFuwJMpdALj2LcQLTacfIc-g8OE_nVdBTiloG40",
  "recherche-innovation/cmd-naf-17.md|CMD-NAF-17|recherche-innovation|V1.1|strategie-gouvernance|REC-C2-U1||C2-U1|entretien|grand-entretien|1V4oP-WmjZF5DhhGP9j_9y0mn9g6tmZn4NmayAKjDgKc",
  "numerique-telecom/cmd-naf-16.md|CMD-NAF-16|numerique-telecom|V1.0|operations-organisation|NUM-C4-U1||C4-U1|chronique|chronique|1SMC2uBUZjPIa0smL9TS_FE1_z-KGBUVT1yGDj6J2dAA",
  "culture-medias/cmd-naf-15.md|CMD-NAF-15|culture-medias|V1.0|finance-investissement|CUL-C5-U1||C5-U1|entretien|grand-entretien|1v2s-obgiGP70_l44QP6w4gEXXGVdWd20kGIeik6nBV4",
  "action-publique/cmd-naf-14.md|CMD-NAF-14|action-publique|V1.0|droit-regulation|ACT-C7-U1||C7-U1|chronique|chronique|1zgBy-CDLfFtD5_HK4oEMY1HOuR0RmVLoGO_Zi1IzFgM",
  "emploi-travail/cmd-naf-13.md|CMD-NAF-13|emploi-travail|V1.0|finance-investissement|EMP-C4-U1||C4-U1|entretien|grand-entretien|1niblpvW8wQUa9P_Knfl7sYytdj8tCtw_pEaQy5PKJ_c",
  "education-formation/cmd-naf-12.md|CMD-NAF-12|education-formation|V1.0|strategie-gouvernance|EDU-C5-U1||C5-U1|chronique|chronique|1dOko5cbMyyf7q8YlASO9BMWOsnOaxjgj5K2qWUZqmvA",
  "social-medicosocial/cmd-naf-11.md|CMD-NAF-11|social-medicosocial|V2.0|strategie-gouvernance|SOC-C2-U1||C2-U1|entretien|grand-entretien|1XjkBU8Znsj_wR8BQAPxvSwiOvc3TiK-7HXX9eizDJkw",
  "sante/cmd-naf-10.md|CMD-NAF-10|sante|V1.0|operations-organisation|SAN-C5-U1||C5-U1|chronique|chronique|1b80n-A3t-UDHyr_cbqV4etYMrScIlVYUT2rFT5GH7xY",
  "internationalisation/cmd-naf-09.md|CMD-NAF-09|internationalisation|V2.1|operations-organisation|INT-C3-U1||C3-U1|entretien|grand-entretien|1YN5LSd1obZ-UOTyhIn5EKG3qbKHDvi5jIH9jXUNW-Po",
  "ess/cmd-naf-08-ess-c2-u1-blanchisserie.md|CMD-NAF-08|ess|V1.0|strategie-gouvernance|ESS-C2-U1||C2-U1|chronique|chronique|1SSdmrrnkq4CBgbeVVbAqaBxgLa7TG16_leICkYlcUo4",
  "banque-financement/ban-c2-u1-fin-01-etienne-valbrun.md|BAN-C2-U1-FIN-01|banque-financement|V2.1|finance-investissement|BAN-C2-U1||C2-U1|entretien|grand-entretien|18dogE-MrqUDgm_IFNqD_m-5Zd7qCpVVlNcw3ue-OL3U",
  "tourisme/tou-c2-u1-fin-01-marianne-delmas.md|TOU-C2-U1-FIN-01|tourisme|V1.1|finance-investissement|TOU-C2-U1||C2-U1|entretien|grand-entretien|1nuJFpKT6onviW08bmAv9B5lV8FzH4-3rFanZDe64it0",
  "commerce/com-c3-u2-fin-01-chronique.md|COM-C3-U2-FIN-01|commerce|V1.0|finance-investissement|COM-C3-U2||C3-U2|chronique|chronique|1PkHqV95eIWpQVOiOwSuONFuxaTil0O_JLa5bgXhDfEs",
  "eau-ressources/eau-c1-u1-str-01-chronique.md|EAU-C1-U1-STR-01|eau-ressources|V1.0|strategie-gouvernance|EAU-C1-U1|partage-eau-agriculture-potable|C1-U1|chronique|chronique|1Dc3rWoy4zN719SERa-pjywAMP5jqNidA1wHhkgtkhZ4",
  "industrie/ind-c1-cst-01-brouillon.md|IND-C1-CST-01|industrie|V7.1|strategie-gouvernance|IND-C1-CST||CST|entretien|grand-entretien|1J7l_G223uKkqx6C5tBlAFP__CsAeMsZMsP1BgZtZZmQ",
  "industrie/ind-c1-cst-02-brouillon.md|IND-C1-CST-02|industrie|V1.0|operations-organisation|IND-C1-CST||CST|chronique|chronique|1-mMxTGAhWzlVU9FHyNB3GkZIpm6mjp_5q3PyX44R1eI",
  "industrie/ind-c1-cst-03-brouillon.md|IND-C1-CST-03|industrie|V1.0|technologie-innovation|IND-C1-CST||CST|chronique|chronique|1UW2-mXx-BO46e0yv4XwfyrgaOxGbLv_wy5vZPAahyQY",
  "industrie/ind-c1-cst-04-brouillon.md|IND-C1-CST-04|industrie|V1.0|ressources-humaines-competences|IND-C1-CST||CST|chronique|chronique|1YyNsnZlv5ld7TIAGL9VuYGgZKz0nrGTVJnxzyWBX6hI",
  "industrie/ind-c1-cst-05-brouillon.md|IND-C1-CST-05|industrie|V2.0|finance-investissement|IND-C1-CST||CST|entretien|grand-entretien|1_L0aJaSLkw_qGP1wEF3Q4wM2ymZi4W4mEjZDzfAW-RA",
  "industrie/ind-c1-cst-regard-croise-01-brouillon.md|IND-C1-CST-RC-01|industrie|V4.1||IND-C1-CST||CST|regard-croise||1K-_S-NSi6cIQF5BsbqyXBG5stOJl5NvfGa8M9Zy-7nE",
  "immobilier/imm-c1-rc-06-alain.md|IMM-C1-RC-06|immobilier|V4.7|finance-investissement|IMM-C1-RC||territoire-reconversion|entretien|grand-entretien|1pz8eR8tpFGw5Zw6tjow7QQ4Qq9jCOXulxWBS4zEMucU",
  "immobilier/imm-c1-rc-02-thomas.md|IMM-C1-RC-02|immobilier|V1.0|operations-organisation|IMM-C1-RC||territoire-reconversion|chronique|chronique|17EuZJtESn81CmLb73C79w4KoQk7BiZCPALwd1a75NSw",
  "immobilier/imm-c1-rc-07-patrick.md|IMM-C1-RC-07|immobilier|V1.0|strategie-gouvernance|IMM-C1-RC||territoire-reconversion|chronique|chronique|1Gzx2LVf-4LmufkgUTpaCC9HIuf4pZYAMu99Bg-XmuCU",
  "immobilier/imm-c1-rc-04-karim.md|IMM-C1-RC-04|immobilier|V1.0|droit-regulation|IMM-C1-RC||territoire-reconversion|entretien|grand-entretien|1prXSv1M3joGAjN-97rQOmSwnDuDrWtPz781TSRJi2dY",
  // Succession autorisée V6.6 → V1.0 courte ; historique conservé dans Git.
  "immobilier/imm-c1-rc-05-caserne.md|IMM-C1-RC-05|immobilier|V1.0|territoires-politiques-publiques|IMM-C1-RC||territoire-reconversion|chronique|chronique|1bQZxMiu11N38Mp-bLUb94Cy1NZQD9WzfjRs553jZcwk",
  "immobilier/imm-c1-rc-regard-01.md|IMM-C1-RC-REGARD-01|immobilier|V2.5||IMM-C1-RC||territoire-reconversion|regard-croise||1ItF2l_2TeCC0A4r48MNMjimYpEbdhLBs0wW8gtZ-z7s",
  "agriculture/agr-c1-a02-chronique-vergers.md|AGR-C1-A02|agriculture|V1.0|strategie-gouvernance|AGR-C1-A|engagement-productif-longue-duree|arboriculture-sous-revue-strategique|chronique|chronique|1U-L80fYKmaJLl74sTizD6mWQUxtipTY_7svLZ92TeII",
  "agriculture/agr-c1-b01-maraichage.md|AGR-C1-B01|agriculture|V1.0|strategie-gouvernance|AGR-C1-B|debouches-variables|maraichage-debouches-concurrents|entretien|grand-entretien|1qz1s0EVEQizDcK0haAUzdMxykb-LvYZRGZfLYZIOElo",
  "agriculture/agr-c1-b04-cereales.md|AGR-C1-B04|agriculture|V1.0|operations-organisation|AGR-C1-B|debouches-variables|cereales-recolte-excedentaire|chronique|chronique|1vedbjou5qE3UgS73o9NvYnm15AcfRalA0Rh2hanpd7w"
].map(line => {
  const [path, code, cycle, version, perspective, unit, family, context, format, genre, driveId] = line.split('|');
  return { path, code, cycle, version, perspective, unit, family, context, format, genre, driveId };
});
for (const a of admissions) {
  if(a.admissionSchema===2){
    if(!['reportage','entretien','chronique'].includes(a.narrativeFormat)||typeof a.narrativeGenre!=='string'||!a.narrativeGenre.trim()) throw new Error('Classification narrative explicite requise : '+a.code);
    records.push({...a,formatEditorial:a.format,format:a.narrativeFormat,genre:a.narrativeGenre,admission:true});
  } else records.push({...a,formatEditorial:a.format,format:'entretien',genre:'grand-entretien',admission:true});
}
const angleRegistry=JSON.parse(readFileSync(resolve(root,'../programmation/angles.json'),'utf8'));
const errors = [];
const perspectives = new Set(['strategie-gouvernance','finance-investissement','droit-regulation','operations-organisation','technologie-innovation','ressources-humaines-competences','energie-ressources','territoires-politiques-publiques']);
const parse = source => {
  const match = source.match(/^---\n([\s\S]*?)\n---\n/);
  if (!match) return null;
  const result = {};
  for (const line of match[1].split('\n')) {
    const m = line.match(/^([a-z_0-9]+):\s*(.*)$/);
    if (!m) continue;
    const value = m[2].trim();
    try { result[m[1]] = JSON.parse(value); } catch { result[m[1]] = value; }
  }
  return result;
};
const actual = readdirSync(root,{withFileTypes:true}).filter(d=>d.isDirectory()).flatMap(d => readdirSync(join(root,d.name)).filter(x=>x.endsWith('.md')).map(x=>d.name+'/'+x));
const expectedPaths = new Set(records.map(r=>r.path));
for (const p of actual) if (!expectedPaths.has(p)) errors.push('Fichier non référencé : '+p);
const usedCodes = new Set(), usedPerspectives = new Map();
for (const r of records) {
  let source;
  try { source = readFileSync(join(root,r.path),'utf8'); } catch { errors.push('Fichier manquant : '+r.path); continue; }
  const d = parse(source);
  if (!d) { errors.push('Frontmatter absent : '+r.path); continue; }
  const tests = {code_editorial:r.code,cycle:r.cycle,conversation:r.conversation??(r.code==='MOB-C2-U3-STR-01'?'C2':r.code==='ENE-C5-E02'?'C5':r.code==='CMD-NAF-09'?'C3':r.code==='CMD-NAF-10'?'C5':r.code==='CMD-NAF-11'?'C2':r.code==='CMD-NAF-12'?'C5':r.code==='CMD-NAF-13'?'C4':r.code==='CMD-NAF-14'?'C7':r.code==='CMD-NAF-15'?'C5':r.code==='CMD-NAF-16'?'C4':r.code==='CMD-NAF-17'?'C2':['tourisme','banque-financement','ess'].includes(r.cycle)?'C2':r.cycle==='commerce'?'C3':'C1'),source_document_version:r.version,unite_programmation:r.unit,contexte:r.context,format:r.format,statut_editorial:'prepublication'};
  if (r.perspective) { tests.perspective_principale=r.perspective; tests.genre_narratif=r.genre; }
  if (r.family) tests.famille_decisionnelle=r.family;
  if (r.admission) Object.assign(tests,{traitement_editorial:r.formatEditorial??'grand-entretien-approfondi',signature_auteur:r.author,reference_angle:r.angleId,angle:r.question,autorisation_publication:'preproduction_uniquement'});
  if (r.code==='CMD-NAF-10') { tests.autorisation_publication='preproduction_uniquement'; tests.signature_auteur='Oscar Sansfroid'; }
  if (r.code==='CMD-NAF-08') { tests.angle="Maintenir le service ou recentrer l'organisation"; tests.autorisation_publication='preproduction_uniquement'; }
  if (r.code==='B2B-C1-U2-STR-01') { tests.angle="Accepter pour apprendre ou refuser pour protéger la réputation"; tests.autorisation_publication='preproduction_uniquement'; }
  if (r.code==='CMD-NAF-13') { tests.angle="Financer un accompagnement intensif malgré des sorties différées"; tests.autorisation_publication='preproduction_uniquement'; }
  if (r.code==='BAN-C2-U1-FIN-01') { tests.angle="Allonger l'échéance ou demander des garanties supplémentaires"; tests.autorisation_publication='preproduction_uniquement'; }
  if (r.code==='MOB-C2-U3-STR-01') { tests.angle="Maintenir des lignes fixes ou basculer vers un transport à la demande dans les zones à faible densité"; tests.autorisation_publication='preproduction_uniquement'; }
  if (r.code==='ENE-C5-E02') { tests.angle='Adaptation du modèle de rémunération'; tests.autorisation_publication='preproduction_uniquement'; }
  for (const [key,value] of Object.entries(tests)) if (d[key] !== value) errors.push(r.code+' : '+key+' attendu '+JSON.stringify(value)+', trouvé '+JSON.stringify(d[key]));
  if (r.code === 'IMM-C1-RC-04' && d.title !== "Un promoteur veut acheter des murs. Il aurait préféré qu’ils soient vides.") errors.push('Titre Édouard V1.0 court différent du titre source');
  if (d.published !== true) errors.push(r.code+' : consultation préproduction désactivée');
  const actualDriveId = d.source_document_url?.match(/^https:\/\/(?:docs\.google\.com\/document|drive\.google\.com\/file)\/d\/([A-Za-z0-9_-]+)(?:\/|$)/)?.[1] ?? '(absent ou URL invalide)';
  if (r.driveId && actualDriveId !== r.driveId) {
    errors.push(r.code+' : URL Drive ne correspond pas à la version verrouillée'
      +'\n   Version : '+r.version+' ; registre Drive ID : '+r.driveId+' ; Markdown Drive ID : '+actualDriveId
      +'\n   Action : vérifier la version de référence puis synchroniser source_document_version, source_document_url ET le registre check-classification.mjs avant le commit.');
  }
  if (usedCodes.has(r.code)) errors.push('Identifiant dupliqué : '+r.code); else usedCodes.add(r.code);
  if (r.perspective) {
    if (!perspectives.has(r.perspective)) errors.push(r.code+' : perspective inconnue');
    const key=r.cycle+'/'+d.conversation+'/'+r.unit+'/'+r.perspective;
    const previous=usedPerspectives.get(key);
    if (previous) {
      const pair=r.admission&&!previous.admission&&angleRegistry.angles.some(a=>a.statut==='valide'&&a.id===r.angleId&&a.articles?.terrain===previous.path.slice(0,-3)&&a.articles?.approfondissement===r.path.slice(0,-3));
      const standalone=r.admission&&r.collectionPolicy==='none'&&r.historicalCompanion===previous.path.slice(0,-3)&&!previous.admission&&r.angleId===previous.code&&angleRegistry.angles.some(a=>a.statut==='valide'&&a.id===r.angleId&&a.historical_companion_pending===r.historicalCompanion&&a.articles?.terrain===null&&a.articles?.approfondissement===r.path.slice(0,-3))&&angleRegistry.rattachements_a_valider.some(a=>a.article_id===r.historicalCompanion&&a.code_editorial===previous.code&&a.statut==='a_valider');
      const multi=angleRegistry.schema===2&&angleRegistry.angles.some(a=>a.statut==='valide'&&a.id===d.reference_angle&&a.cycle===r.cycle&&a.conversation===d.conversation&&a.unite_programmation===r.unit&&a.perspective_principale===r.perspective&&a.contexte===r.context&&a.treatments?.some(t=>t.article_id===r.path.slice(0,-3)&&typeof t.validation_ref==='string'&&t.validation_ref.trim()));
      if(!pair&&!standalone&&!multi)errors.push('Perspective dupliquée sans binôme validé ou admission autonome documentée : '+key);
    }
    usedPerspectives.set(key,r);
    if (d.lecture_principale && d.lecture_principale !== r.perspective) errors.push(r.code+' : lecture historique et perspective V6 divergent');
  } else if (d.genre_narratif || d.perspective_principale) errors.push(r.code+' : un Regard croisé est transversal, sans genre de Scène ni perspective principale');
  if (source.includes('FICHE DE CLASSEMENT CMS — HORS TEXTE PUBLIC') || source.includes('REGISTRE ÉDITORIAL INTERNE — HORS PUBLICATION') || source.includes('ANNEXE INTERNE — NON DESTINÉE AU TEXTE PUBLIC')) errors.push(r.code+' : note interne importée dans le texte');
}
if (errors.length) { process.stderr.write('Échec classement éditorial V6 :\n'+errors.map(e=>' - '+e).join('\n')+'\n'); process.exit(1); }
console.log('Classement V6 vérifié : '+records.length+' contenus, versions Drive verrouillées, genres, perspectives et unités contrôlées selon le registre des angles.');
