// Competencias con resultados publicados (/resultados/[slug]). A cada una se
// llega desde su evento: en data/events.js, results: "<slug>".
// Cada una tiene su JSON en data/resultados/, generado desde los PDF de
// Meet Manager con scripts/meet-results-pdf-to-json.py. load() lo importa solo
// en su página, para no cargarlo en el resto del sitio.
// docs: los PDF originales, en public/docs/resultados/<slug>/. Con el evento en
// curso se publica cada jornada al cerrarla (se suma un --session y su PDF).
// Si las actas escriben distinto un club o traen mal un nombre, las
// correcciones van en scripts/resultados-alias/<slug>.json (--aliases).
const DOCS = "/docs/resultados";

const resultados = [
  {
    slug: "xvi-campeonato-nacional-interclubes-diana-quintana-noboa-2026",
    title: "XVI Campeonato Nacional Interclubes Diana Quintana Noboa",
    kicker: "Con el aval de la FENA",
    dates: "15 al 19 de diciembre de 2026",
    venue: "Club Deportivo Diana Quintana",
    city: "Samborondón",
    pool: "Piscina de 50 m",
    image: "/assets/images/img_bank/img_32.webp",
    docs: [
      { label: "Resultados · Jornada 1", file: `${DOCS}/xvi-campeonato-nacional-interclubes-diana-quintana-noboa-2026/jornada-1.pdf` },
      { label: "Resultados · Jornada 2", file: `${DOCS}/xvi-campeonato-nacional-interclubes-diana-quintana-noboa-2026/jornada-2.pdf` },
      { label: "Resultados · Jornada 3", file: `${DOCS}/xvi-campeonato-nacional-interclubes-diana-quintana-noboa-2026/jornada-3.pdf` },
      { label: "Resultados · Jornada 4", file: `${DOCS}/xvi-campeonato-nacional-interclubes-diana-quintana-noboa-2026/jornada-4.pdf` },
      { label: "Resultados · Jornada 5", file: `${DOCS}/xvi-campeonato-nacional-interclubes-diana-quintana-noboa-2026/jornada-5.pdf` },
    ],
    load: () => import("./resultados/xvi-campeonato-nacional-interclubes-diana-quintana-noboa-2026.json"),
  },
  {
    slug: "circuito-futuras-promesas-parada-final-2026",
    title: "Circuito Futuras Promesas · Parada Final",
    kicker: "Circuito Futuras Promesas FENA 2026",
    dates: "15 al 18 de diciembre de 2026",
    venue: "Club Deportivo Diana Quintana",
    city: "Samborondón",
    pool: "Piscina de 50 m",
    image: "/assets/images/img_bank/img_48.webp",
    docs: [
      { label: "Resultados · Jornada 1", file: `${DOCS}/circuito-futuras-promesas-parada-final-2026/jornada-1.pdf` },
      { label: "Resultados · Jornada 2", file: `${DOCS}/circuito-futuras-promesas-parada-final-2026/jornada-2.pdf` },
    ],
    load: () => import("./resultados/circuito-futuras-promesas-parada-final-2026.json"),
  },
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
      { label: "Resultados · Jornada 1", file: `${DOCS}/v-copa-delfines-swim-club-2026/jornada-1.pdf` },
      { label: "Resultados · Jornada 2", file: `${DOCS}/v-copa-delfines-swim-club-2026/jornada-2.pdf` },
      { label: "Resultados · Jornada 3", file: `${DOCS}/v-copa-delfines-swim-club-2026/jornada-3.pdf` },
      { label: "Resultados · Jornada 4", file: `${DOCS}/v-copa-delfines-swim-club-2026/jornada-4.pdf` },
      { label: "Marca técnica", file: `${DOCS}/v-copa-delfines-swim-club-2026/marca-tecnica.pdf` },
      { label: "Medallero", file: `${DOCS}/v-copa-delfines-swim-club-2026/medallero.pdf` },
    ],
    load: () => import("./resultados/v-copa-delfines-swim-club-2026.json"),
  },
];

export default resultados;
