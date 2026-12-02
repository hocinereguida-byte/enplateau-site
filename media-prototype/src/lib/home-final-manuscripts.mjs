// Registre éditorial de la page d’accueil. Ordre : intégrations les plus récentes d'abord, à date égale.
// Modifier uniquement à réception d'un figeage et après vérification Drive/Markdown. Pas de comparaison numérique de versions.
import {grandInterviewAdmissions} from './editorial-admissions.mjs';
export const finalManuscripts = [
  ...[...grandInterviewAdmissions].reverse().map(a=>({id:a.path.slice(0,-3),version:a.version,source:a.driveId,date:a.date,fingerprint:a.homeFingerprint,status:'integrated'})),
  {
    "id": "sante/cmd-naf-10",
    "version": "V2.0",
    "source": "1UCAEnvl4hTOeKlw42nS8LSyGU42hPdBhuTvlA1SpCnk",
    "date": "2026-11-30",
    "fingerprint": "c641b002",
    "status": "integrated"
  },
  {
    "id": "ess/cmd-naf-08-ess-c2-u1-blanchisserie",
    "version": "V2.0",
    "source": "1ENQxUs4Ekox9mhJre_Y2IXeYIoeF31NbQav3jkAH4Ns",
    "date": "2026-11-29",
    "fingerprint": "ba11e373",
    "status": "integrated"
  },
  {
    "id": "services-entreprises/b2b-c1-u2-str-01-arnaud-lambissieux",
    "version": "V2.0",
    "source": "1UNIExmDb9t8e_lU0xwYFKVbU2Xadgcbfn1XjP_-Yuf8",
    "date": "2026-11-29",
    "fingerprint": "6606f7d1",
    "status": "integrated"
  },
  {
    "id": "emploi-travail/cmd-naf-13",
    "version": "V2.2",
    "source": "1NPEWTsFFQYcz9YpW4hkoRmgoijNcPh0qwYKB2M_VqXo",
    "date": "2026-11-29",
    "fingerprint": "cb62e7fb",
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
    "version": "V2.1",
    "source": "18xXyFZHY2AH712LMegS4QSTBeV3D6QT9fe7WXljiIAw",
    "date": "2026-11-29",
    "fingerprint": "39b8f436",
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
    "version": "V2.1",
    "source": "1iGKTju5Ed3ilUIs4Ryjegl7tGgx69DvSAxoUxoqTAWQ",
    "date": "2026-11-28",
    "fingerprint": "25d77c8f",
    "status": "integrated"
  },
  {
    "id": "agriculture/agr-c1-b04-cereales",
    "version": "V2.1",
    "source": "1erRRTWdAG3qJ2cFD43XZOgAbC5EyzCLjT4JIx-46SSQ",
    "date": "2026-11-28",
    "fingerprint": "3e7db772",
    "status": "integrated"
  },
  {
    "id": "agriculture/agr-c1-b01-maraichage",
    "version": "V2.1",
    "source": "1uNJRbq0DN20NxWjuHPYy-svkM61a1_w2dbOgR96wSBU",
    "date": "2026-11-27",
    "fingerprint": "757877f7",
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
    "version": "V2.0",
    "source": "1_L0aJaSLkw_qGP1wEF3Q4wM2ymZi4W4mEjZDzfAW-RA",
    "date": "2026-11-30",
    "fingerprint": "691d86ff",
    "status": "integrated"
  },
  {
    "id": "immobilier/imm-c1-rc-02-thomas",
    "version": "V1.7",
    "source": "1nfw5jh7_47jsEcyuS2vCQ3kdK9e7WOeY6t65V07DdPY",
    "date": "2026-11-27",
    "fingerprint": "948fab3f",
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
    "version": "V2.1",
    "source": "1CPOk-Pb9oSTzCAwEJRACHMOFZhWX6nQctBDHHbOb-sE",
    "date": "2026-11-27",
    "fingerprint": "4af4de3d",
    "status": "integrated"
  },
  {
    "id": "education-formation/cmd-naf-12",
    "version": "V2.2",
    "source": "10zwyzZJngRCYAaaPK_FBV_nTeA86JAVKRuQvXpsnwJY",
    "date": "2026-11-27",
    "fingerprint": "e3093074",
    "status": "integrated"
  },
  {
    "id": "commerce/com-c3-u2-fin-01-chronique",
    "version": "V2.0",
    "source": "1LLRhaXRMJkNlqslr4V-2tsWevWA4zyyukufG7izuyek",
    "date": "2026-11-27",
    "fingerprint": "06177025",
    "status": "integrated"
  },
  {
    "id": "eau-ressources/eau-c1-u1-str-01-chronique",
    "version": "V2.1",
    "source": "1leFC17oOSeRBPsKudsFCwwNiG9L-D-b9npJSLYrPe0Y",
    "date": "2026-11-27",
    "fingerprint": "6634a586",
    "status": "integrated"
  },
  {
    "id": "agriculture/agr-c1-a02-chronique-vergers",
    "version": "V2.4",
    "source": "1yIBM_R7K865X2UJ7R3JfiHYpkPZrnryo5O1q27bnki8",
    "date": "2026-11-27",
    "fingerprint": "f98592a2",
    "status": "integrated"
  },
  {
    "id": "immobilier/imm-c1-rc-06-alain",
    "version": "V4.7",
    "source": "1pz8eR8tpFGw5Zw6tjow7QQ4Qq9jCOXulxWBS4zEMucU",
    "date": "2026-11-30",
    "fingerprint": "8a8a86a7",
    "status": "integrated"
  },
  {
    "id": "immobilier/imm-c1-rc-07-patrick",
    "version": "V10.0",
    "source": "1toSe9V4y2dygTKCILFs3K7DZWdmQ1os7-xmxZt73qNU",
    "date": "2026-11-30",
    "fingerprint": "8aeb196b",
    "status": "integrated"
  },
  {
    "id": "industrie/ind-c1-cst-03-brouillon",
    "version": "V5.1",
    "source": "1Q7eG4Jx0SRNl3sn3AeQQvsLPnnzy3BqcAVP8_rFwPhY",
    "date": "2026-11-30",
    "fingerprint": "7ef958dd",
    "status": "integrated"
  },
  {
    "id": "industrie/ind-c1-cst-01-brouillon",
    "version": "V7.1",
    "source": "1J7l_G223uKkqx6C5tBlAFP__CsAeMsZMsP1BgZtZZmQ",
    "date": "2026-11-30",
    "fingerprint": "c7016f29",
    "status": "integrated"
  },
  {
    "id": "industrie/ind-c1-cst-02-brouillon",
    "version": "V10.0",
    "source": "1dlXuJoIMA7mOc1UYIX-Tb-jicWK_M5tlAqI4WLbwSPs",
    "date": "2026-11-30",
    "fingerprint": "7b037ec8",
    "status": "integrated"
  },
  {
    "id": "industrie/ind-c1-cst-04-brouillon",
    "version": "V9.1",
    "source": "1GuXNHeOk68FVREqmqOSh627MQcdEfZJ0oi8-dckB7aM",
    "date": "2026-11-30",
    "fingerprint": "c9a40c00",
    "status": "integrated"
  },
  {
    "id": "immobilier/imm-c1-rc-04-karim",
    "version": "V1.3",
    "source": "1cqzdHlJtcaKzj7SiSgbsuDhKEmPGLr8iBdNOIcSdbiE",
    "date": "2026-11-26",
    "fingerprint": "2fd5c7d3",
    "status": "integrated"
  },
  {
    "id": "immobilier/imm-c1-rc-05-caserne",
    "version": "V6.6",
    "source": "1ATDiWeBE1l1PrfGfjYA-sP3qHGRYJCL-jYnSHLjulaI",
    "date": "2026-11-26",
    "fingerprint": "24fe9181",
    "status": "integrated"
  }
];
