// Currículum deportivo de la directiva: se abre al tocar la tarjeta de la
// persona en "Nuestra directiva" (TeamSection → DirectivaCurriculum).
// Etapas de la más antigua a la actual; la última con current: true.
// type: deportista | formacion | entrenador | dirigente (icono y etiqueta).
// year: inicio de la etapa; end: fin (opcional, sin end y sin current = un solo año).
// achievements: logros destacados de la etapa (lista con medalla).
// shortRole: cargo actual corto para las cifras de la cabecera (los años de
// trayectoria y las etapas se calculan de timeline).
//
// ⚠️ DATOS DE EJEMPLO para la propuesta del diseño: etapas, años y logros son
// ilustrativos. Reemplazar con el currículum oficial y quitar `demo`.
export default {
  demo: true,
  people: {
    "santiago-enderica": {
      name: "Santiago Enderica",
      role: "Presidente de la Federación Ecuatoriana de Natación",
      shortRole: "Presidente FENA",
      timeline: [
        {
          year: "1994",
          end: "2002",
          type: "deportista",
          title: "Nadador federado",
          org: "Club de natación",
          place: "Guayaquil, Ecuador",
          text: "Formación competitiva en piscina, con participación en campeonatos provinciales y nacionales de categorías formativas.",
          achievements: ["Medallista en campeonatos nacionales de categorías formativas"],
        },
        {
          year: "2000",
          end: "2002",
          type: "deportista",
          title: "Preselección nacional juvenil",
          org: "Federación Ecuatoriana de Natación",
          place: "Ecuador",
          text: "Integrante de procesos de preselección juvenil y concentraciones de la selección nacional.",
          achievements: ["Representación del Ecuador en torneos internacionales juveniles"],
        },
        {
          year: "2004",
          type: "formacion",
          title: "Certificación como entrenador de natación",
          org: "Formación técnica",
          place: "Ecuador",
          text: "Especialización en planificación del entrenamiento y desarrollo de categorías formativas.",
        },
        {
          year: "2006",
          end: "2014",
          type: "entrenador",
          title: "Entrenador de club",
          org: "Club de natación",
          place: "Guayaquil, Ecuador",
          text: "Dirección técnica de grupos formativos y de competencia, con nadadores clasificados a campeonatos nacionales.",
          achievements: ["Nadadores finalistas y medallistas en campeonatos nacionales"],
        },
        {
          year: "2014",
          end: "2020",
          type: "dirigente",
          title: "Dirigente deportivo",
          org: "Asociación provincial de natación",
          place: "Guayas, Ecuador",
          text: "Gestión de calendarios, eventos y desarrollo de clubes a nivel provincial.",
        },
        {
          year: "2020",
          type: "dirigente",
          current: true,
          title: "Presidente",
          org: "Federación Ecuatoriana de Natación",
          place: "Ecuador",
          text: "Lidera la planificación, regulación y promoción de las disciplinas acuáticas en el país y su representación internacional.",
          achievements: [
            "Fortalecimiento del calendario nacional y de los eventos avalados",
            "Impulso a las aguas abiertas y a la Copa del Pacífico",
          ],
        },
      ],
    },
  },
};
