// Registre éditorial de la page d’accueil. Ordre : intégrations les plus récentes d'abord, à date égale.
// Modifier uniquement à réception d'un figeage et après vérification Drive/Markdown. Pas de comparaison numérique de versions.
import {allEditorialAdmissions} from './editorial-admissions.mjs';
export const finalManuscripts = [
  ...allEditorialAdmissions.map(a=>({id:a.path.slice(0,-3),version:a.version,source:a.driveId,date:a.date,fingerprint:a.homeFingerprint,status:'integrated'})),
  {
    "id": "sante/cmd-naf-10",
    "version": "V1.0",
    "source": "1b80n-A3t-UDHyr_cbqV4etYMrScIlVYUT2rFT5GH7xY",
    "date": "2026-11-30",
    "fingerprint": "740d812d",
    "status": "integrated"
  },
  {
    "id": "ess/cmd-naf-08-ess-c2-u1-blanchisserie",
    "version": "V1.0",
    "source": "1SSdmrrnkq4CBgbeVVbAqaBxgLa7TG16_leICkYlcUo4",
    "date": "2026-11-29",
    "fingerprint": "5d04c83a",
    "status": "integrated"
  },
  {
    "id": "services-entreprises/b2b-c1-u2-str-01-arnaud-lambissieux",
    "version": "V1.0",
    "source": "1cd-6z0CO-JkypAbMiKCcrs8dDVigDP8jdfIjCEQHpNo",
    "date": "2026-12-18",
    "fingerprint": "57985ea2",
    "status": "integrated"
  },
  {
    "id": "emploi-travail/cmd-naf-13",
    "version": "V1.0",
    "source": "1niblpvW8wQUa9P_Knfl7sYytdj8tCtw_pEaQy5PKJ_c",
    "date": "2026-12-18",
    "fingerprint": "4414a20d",
    "status": "integrated"
  },
  {
    "id": "banque-financement/ban-c2-u1-fin-01-etienne-valbrun",
    "version": "V2.1",
    "source": "18dogE-MrqUDgm_IFNqD_m-5Zd7qCpVVlNcw3ue-OL3U",
    "date": "2026-11-29",
    "fingerprint": "9bcbdd10",
    "status": "integrated"
  },
  {
    "id": "mobilites/mob-c2-u3-str-01-michel-geai-de-cabrio",
    "version": "V1.0",
    "source": "1yS1SykpwVpUoGbEJhUU_54K3x6cMDhjLknVYHEWSEis",
    "date": "2026-12-18",
    "fingerprint": "6244dd3f",
    "status": "integrated"
  },
  {
    "id": "energie/ene-c5-e02-alain-chossadouille",
    "version": "V2.0",
    "source": "1gZa-KFuwJMpdALj2LcQLTacfIc-g8OE_nVdBTiloG40",
    "date": "2026-11-28",
    "fingerprint": "fb5359f9",
    "status": "integrated"
  },
  {
    "id": "action-publique/cmd-naf-14",
    "version": "V1.0",
    "source": "1zgBy-CDLfFtD5_HK4oEMY1HOuR0RmVLoGO_Zi1IzFgM",
    "date": "2026-11-28",
    "fingerprint": "62caa9d7",
    "status": "integrated"
  },
  {
    "id": "agriculture/agr-c1-b04-cereales",
    "version": "V1.0",
    "source": "1vedbjou5qE3UgS73o9NvYnm15AcfRalA0Rh2hanpd7w",
    "date": "2026-11-28",
    "fingerprint": "ce17ff09",
    "status": "integrated"
  },
  {
    "id": "agriculture/agr-c1-b01-maraichage",
    "version": "V1.0",
    "source": "1qz1s0EVEQizDcK0haAUzdMxykb-LvYZRGZfLYZIOElo",
    "date": "2026-12-18",
    "fingerprint": "371e5355",
    "status": "integrated"
  },
  {
    "id": "recherche-innovation/cmd-naf-17",
    "version": "V1.1",
    "source": "1V4oP-WmjZF5DhhGP9j_9y0mn9g6tmZn4NmayAKjDgKc",
    "date": "2026-11-27",
    "fingerprint": "478db0c2",
    "status": "integrated"
  },
  {
    "id": "culture-medias/cmd-naf-15",
    "version": "V1.0",
    "source": "1v2s-obgiGP70_l44QP6w4gEXXGVdWd20kGIeik6nBV4",
    "date": "2026-11-27",
    "fingerprint": "2cbc2193",
    "status": "integrated"
  },
  {
    "id": "industrie/ind-c1-cst-05-brouillon",
    "version": "V1.0",
    "source": "1x0pwpSARBEpCO2mdu2ut921tYXcXLbYElzUWhAzNcQg",
    "date": "2026-12-18",
    "fingerprint": "1c545f8f",
    "status": "integrated"
  },
  {
    "id": "immobilier/imm-c1-rc-02-thomas",
    "version": "V1.0",
    "source": "17EuZJtESn81CmLb73C79w4KoQk7BiZCPALwd1a75NSw",
    "date": "2026-11-27",
    "fingerprint": "c7ace376",
    "status": "integrated"
  },
  {
    "id": "internationalisation/cmd-naf-09",
    "version": "V2.1",
    "source": "1YN5LSd1obZ-UOTyhIn5EKG3qbKHDvi5jIH9jXUNW-Po",
    "date": "2026-11-27",
    "fingerprint": "6d4c56b0",
    "status": "integrated"
  },
  {
    "id": "social-medicosocial/cmd-naf-11",
    "version": "V2.0",
    "source": "1XjkBU8Znsj_wR8BQAPxvSwiOvc3TiK-7HXX9eizDJkw",
    "date": "2026-11-27",
    "fingerprint": "709f9f7e",
    "status": "integrated"
  },
  {
    "id": "tourisme/tou-c2-u1-fin-01-marianne-delmas",
    "version": "V1.1",
    "source": "1nuJFpKT6onviW08bmAv9B5lV8FzH4-3rFanZDe64it0",
    "date": "2026-11-27",
    "fingerprint": "0917ed99",
    "status": "integrated"
  },
  {
    "id": "numerique-telecom/cmd-naf-16",
    "version": "V1.0",
    "source": "1SMC2uBUZjPIa0smL9TS_FE1_z-KGBUVT1yGDj6J2dAA",
    "date": "2026-11-27",
    "fingerprint": "519d103e",
    "status": "integrated"
  },
  {
    "id": "education-formation/cmd-naf-12",
    "version": "V1.0",
    "source": "1dOko5cbMyyf7q8YlASO9BMWOsnOaxjgj5K2qWUZqmvA",
    "date": "2026-11-27",
    "fingerprint": "f92c1f2f",
    "status": "integrated"
  },
  {
    "id": "commerce/com-c3-u2-fin-01-chronique",
    "version": "V1.0",
    "source": "1PkHqV95eIWpQVOiOwSuONFuxaTil0O_JLa5bgXhDfEs",
    "date": "2026-11-27",
    "fingerprint": "6324f6c4",
    "status": "integrated"
  },
  {
    "id": "eau-ressources/eau-c1-u1-str-01-chronique",
    "version": "V1.0",
    "source": "1Dc3rWoy4zN719SERa-pjywAMP5jqNidA1wHhkgtkhZ4",
    "date": "2026-11-27",
    "fingerprint": "db73a7b1",
    "status": "integrated"
  },
  {
    "id": "agriculture/agr-c1-a02-chronique-vergers",
    "version": "V1.0",
    "source": "1U-L80fYKmaJLl74sTizD6mWQUxtipTY_7svLZ92TeII",
    "date": "2026-11-27",
    "fingerprint": "f01e20a3",
    "status": "integrated"
  },
  {
    "id": "immobilier/imm-c1-rc-06-alain",
    "version": "V1.0",
    "source": "1XFwq3ksAtBj0inSVyKkV666y5aA-qCoLyNtsFVHBLeI",
    "date": "2026-12-18",
    "fingerprint": "1abe8725",
    "status": "integrated"
  },
  {
    "id": "immobilier/imm-c1-rc-07-patrick",
    "version": "V1.0",
    "source": "1Gzx2LVf-4LmufkgUTpaCC9HIuf4pZYAMu99Bg-XmuCU",
    "date": "2026-11-30",
    "fingerprint": "de48106c",
    "status": "integrated"
  },
  {
    "id": "industrie/ind-c1-cst-03-brouillon",
    "version": "V1.0",
    "source": "1UW2-mXx-BO46e0yv4XwfyrgaOxGbLv_wy5vZPAahyQY",
    "date": "2026-12-18",
    "fingerprint": "4299c43a",
    "status": "integrated"
  },
  {
    "id": "industrie/ind-c1-cst-01-brouillon",
    "version": "V1.0",
    "source": "1UPkdSHET3DzPLE5Y2AL0plpXS8A5kYxbX6iIRiLW53o",
    "date": "2026-12-18",
    "fingerprint": "57370bd1",
    "status": "integrated"
  },
  {
    "id": "industrie/ind-c1-cst-02-brouillon",
    "version": "V1.0",
    "source": "1-mMxTGAhWzlVU9FHyNB3GkZIpm6mjp_5q3PyX44R1eI",
    "date": "2026-12-18",
    "fingerprint": "3ff07aeb",
    "status": "integrated"
  },
  {
    "id": "industrie/ind-c1-cst-04-brouillon",
    "version": "V1.0",
    "source": "1YyNsnZlv5ld7TIAGL9VuYGgZKz0nrGTVJnxzyWBX6hI",
    "date": "2026-12-18",
    "fingerprint": "db2e2e05",
    "status": "integrated"
  },
  {
    "id": "immobilier/imm-c1-rc-04-karim",
    "version": "V1.0",
    "source": "1prXSv1M3joGAjN-97rQOmSwnDuDrWtPz781TSRJi2dY",
    "date": "2026-12-18",
    "fingerprint": "c6c400af",
    "status": "integrated"
  },
  {
  "id": "immobilier/imm-c1-rc-05-caserne",
  "version": "V1.0",
  "source": "1bQZxMiu11N38Mp-bLUb94Cy1NZQD9WzfjRs553jZcwk",
  "date": "2026-11-26",
  "fingerprint": "5d215d91",
  "status": "integrated"
}
];
