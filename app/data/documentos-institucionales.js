// Documentos institucionales (convocatorias, actas, informes) de las
// asambleas y la gestión de la federación.
// - Listado con buscador: /institucion/documentos
// - Vista de cada documento (visor del PDF): /institucion/documentos/<slug>
// - Institución (/institucion) muestra solo el más reciente con enlace al listado.
// El orden lo da published (más reciente primero), no la posición en la lista.
// type: etiqueta y filtro del listado (Convocatoria, Acta, Informe…).
// date: fecha visible del documento (la de la asamblea, si es de una asamblea).
// published: fecha ISO de publicación en el sitio; define el orden y el año.
// file: PDF en public/docs/institucional/.
const documentos = [
  {
    slug: "informe-gestion-presidencia-2026",
    type: "Informe",
    title: "Informe de gestión de Presidencia 2026",
    summary: "Avances de la gestión institucional del ejercicio 2026, acciones ejecutadas y resultados alcanzados, presentados a la Segunda Asamblea General Ordinaria del 22 de diciembre de 2026 en Cuenca.",
    published: "2026-12-17",
    date: "22 de diciembre de 2026",
    file: "/docs/institucional/asambleas/2026-12-22-informe-gestion-presidencia.pdf",
  },
  {
    slug: "informe-financiero-2026",
    type: "Informe",
    title: "Informe financiero 2026",
    summary: "Ejecución del POA, del PAID y de los fondos de autogestión del ejercicio fiscal 2026, con corte al 28 de noviembre, presentada a la Asamblea General Ordinaria.",
    published: "2026-12-17",
    date: "22 de diciembre de 2026",
    file: "/docs/institucional/asambleas/2026-12-22-informe-financiero.pdf",
  },
  {
    slug: "convocatoria-segunda-asamblea-general-ordinaria-2026",
    type: "Convocatoria",
    title: "Segunda Asamblea ordinaria 2026",
    summary: "Orden del día y modalidad de participación de la Asamblea General Ordinaria del 22 de diciembre de 2026 en Cuenca.",
    published: "2026-12-11",
    date: "22 de diciembre de 2026",
    file: "/docs/institucional/asambleas/2026-12-22-convocatoria-asamblea-general-ordinaria.pdf",
  },
];

const sorted = [...documentos].sort((a, b) => b.published.localeCompare(a.published));

export const documentTypes = [...new Set(sorted.map((doc) => doc.type))].sort();
export const documentYears = [...new Set(sorted.map((doc) => doc.published.slice(0, 4)))];

export default sorted;
