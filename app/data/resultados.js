// Competencias con resultados publicados (/resultados/[slug]). A cada una se
// llega desde su evento: en data/events.js, results: "<slug>".
// Cada una tiene su JSON en data/resultados/, generado desde los PDF de
// Meet Manager con scripts/meet-results-pdf-to-json.py. load() lo importa solo
// en su página, para no cargarlo en el resto del sitio.
// docs: los PDF originales, en public/docs/resultados/<slug>/.
const DOCS = "/docs/resultados/v-copa-delfines-swim-club-2026";

const resultados = [
  {
    slug: "v-copa-delfines-swim-club-2026",
    title: "V Copa Delfines Swim Club",
    kicker: "Torneo avalado por la FENA",
    dates: "27 al 30 de mayo de 2026",
    venue: "Casa de los Delfines",
    city: "Quito",
    pool: "Piscina de 25 m",
    image: "/assets/images/img_bank/img_14.webp",
    docs: [
      { label: "Resultados · Jornada 1", file: `${DOCS}/jornada-1.pdf` },
      { label: "Resultados · Jornada 2", file: `${DOCS}/jornada-2.pdf` },
      { label: "Resultados · Jornada 3", file: `${DOCS}/jornada-3.pdf` },
      { label: "Resultados · Jornada 4", file: `${DOCS}/jornada-4.pdf` },
      { label: "Marca técnica", file: `${DOCS}/marca-tecnica.pdf` },
      { label: "Medallero", file: `${DOCS}/medallero.pdf` },
    ],
    load: () => import("./resultados/v-copa-delfines-swim-club-2026.json"),
  },
];

export default resultados;
