// Ecuador Aquatics Academy: cursos en línea de la FENA (/academia y
// /academia/[slug]). Las inscripciones todavía no están abiertas (botón
// desactivado en AcademiaCourseDetail).
//
// Cada curso:
// soon: true lo muestra como "Próximamente", sin página propia ni sitemap.
//   Deporte Seguro lo lleva porque su temario, precio y certificado son de
//   ejemplo: al quitarlo, borrar también su redirección (nuxt.config.ts y
//   public/_redirects).
// slug, title, summary (tarjeta y SEO), image, position (encuadre).
// category: área del curso (chip de la tarjeta y del detalle).
// level, language, modality, price (texto: "Sin costo", "$25.00").
// audience: a quién va dirigido. certificate: cómo se obtiene el certificado.
// description: párrafos del detalle.
// outcomes: lo que se aprende ({ icon, title, text }, como los puntos de un evento).
// requirements: lista de textos.
// modules: temario. Cada módulo { title, lessons: [{ title, type, minutes }] }.
//   type: video, lectura, actividad o cuestionario (icono y nombre en
//   utils/academia.js).
// La cantidad de lecciones y la duración total se calculan del temario.

export const academy = {
  name: "Ecuador Aquatics Academy",
  tagline: "Formación en línea de la Federación Ecuatoriana de Natación",
  description: "La academia de la FENA reúne en un solo lugar los cursos para entrenadores, dirigentes, jueces, oficiales, familias y deportistas de las disciplinas acuáticas del Ecuador: a tu ritmo, desde cualquier dispositivo y con certificado al aprobar.",
  image: "/assets/images/img_bank/img_1.webp",
  features: [
    { icon: "fas fa-laptop", title: "100 % en línea", text: "Clases en video y lecturas cortas que avanzas a tu ritmo, desde el celular o la computadora." },
    { icon: "fas fa-user-graduate", title: "Para toda la comunidad", text: "Entrenadores, dirigentes, jueces, oficiales, familias y deportistas." },
    { icon: "fas fa-certificate", title: "Certificado FENA", text: "Al aprobar la evaluación final descargas tu certificado digital." },
  ],
};

const allCourses = [
  {
    slug: "curso-deporte-seguro",
    soon: true,
    title: "Curso Deporte Seguro",
    summary: "Prevención de la violencia, el acoso y el abuso en la natación y las disciplinas acuáticas: qué es el deporte seguro, cómo reconocer las señales de alerta y cómo actuar.",
    image: "/assets/images/img_bank/img_6.webp",
    position: "center 50%",
    category: "Protección al deportista",
    level: "Básico",
    language: "Español",
    modality: "En línea, a tu ritmo",
    price: "Sin costo",
    audience: "Entrenadores, dirigentes de clubes, jueces y oficiales, personal de apoyo, madres y padres, y deportistas desde los 16 años.",
    certificate: "Certificado digital de la FENA al aprobar la evaluación final con 80 % o más.",
    description: [
      "El deporte debe ser un lugar donde niñas, niños, adolescentes y adultos entrenen y compitan protegidos. Este curso da a toda la comunidad acuática las herramientas para prevenir la violencia, el acoso y el abuso en clubes, piscinas, viajes y concentraciones.",
      "Recorre los derechos de los deportistas, las formas de violencia que pueden darse en el deporte, las buenas prácticas para el día a día del club y la ruta para actuar ante una señal de alerta o una revelación, incluido el Canal de Denuncias de la FENA.",
    ],
    outcomes: [
      { icon: "fas fa-shield-alt", title: "Qué es el deporte seguro", text: "Los principios del deporte seguro y los derechos de los deportistas, en especial de niñas, niños y adolescentes." },
      { icon: "fas fa-exclamation-triangle", title: "Reconocer la violencia", text: "Las formas de violencia física, psicológica, sexual, en línea y la negligencia en el entorno deportivo." },
      { icon: "fas fa-users", title: "Prevenir en el club", text: "Códigos de conducta, espacios abiertos y reglas para vestidores, viajes y comunicación digital." },
      { icon: "fas fa-hands-helping", title: "Saber cómo actuar", text: "Escuchar sin juzgar, proteger a quien revela y seguir la ruta de denuncia de la FENA." },
    ],
    requirements: [
      "No necesitas conocimientos previos.",
      "Celular, tablet o computadora con conexión a internet.",
      "Unas 3 horas en total, repartidas como prefieras.",
    ],
    modules: [
      {
        title: "¿Qué es el deporte seguro?",
        lessons: [
          { title: "Bienvenida y objetivos del curso", type: "video", minutes: 6 },
          { title: "El deporte como espacio de protección", type: "lectura", minutes: 10 },
          { title: "Derechos de niñas, niños y adolescentes deportistas", type: "video", minutes: 12 },
        ],
      },
      {
        title: "Formas de violencia en el deporte",
        lessons: [
          { title: "Violencia física y psicológica", type: "video", minutes: 14 },
          { title: "Acoso y abuso sexual", type: "video", minutes: 15 },
          { title: "Negligencia y prácticas de entrenamiento dañinas", type: "lectura", minutes: 10 },
          { title: "Acoso en línea y redes sociales", type: "video", minutes: 9 },
        ],
      },
      {
        title: "Prevención en el club y la piscina",
        lessons: [
          { title: "Código de conducta para entrenadores y personal", type: "lectura", minutes: 12 },
          { title: "Espacios abiertos y la regla de dos adultos", type: "video", minutes: 8 },
          { title: "Vestidores, viajes y concentraciones", type: "video", minutes: 11 },
          { title: "Comunicación digital con deportistas", type: "lectura", minutes: 8 },
        ],
      },
      {
        title: "Señales de alerta y cómo actuar",
        lessons: [
          { title: "Reconocer las señales de alerta", type: "video", minutes: 12 },
          { title: "Escuchar y responder ante una revelación", type: "video", minutes: 10 },
          { title: "La ruta de denuncia de la FENA", type: "lectura", minutes: 8 },
        ],
      },
      {
        title: "Casos prácticos y evaluación",
        lessons: [
          { title: "Casos prácticos en la piscina y el club", type: "actividad", minutes: 25 },
          { title: "Evaluación final", type: "cuestionario", minutes: 20 },
        ],
      },
    ],
  },
];

// Cursos con página propia.
export const courses = allCourses.filter((course) => !course.soon);

// Cursos anunciados, todavía sin fecha ni temario: tarjeta "Próximamente" en
// /academia, sin página propia (no van al sitemap). Al tener la información
// completa, el curso pasa a `allCourses` y se borra de aquí.
// text (opcional): el lema del curso. teacher (opcional): quién lo imparte.
// Fotos sin caras reconocibles, por los temas que tratan.
export const upcomingCourses = [
  ...allCourses.filter((course) => course.soon)
    .map(({ title, summary, image, position }) => ({ title, text: summary, image, position })),
  {
    title: "Deporte Seguro: prevención de violencias en el deporte",
    text: "¿Qué significa entrenar en un entorno seguro?",
    teacher: "Iñaki Alonso (España)",
    image: "/assets/images/img_bank/img_46.webp",
    position: "center 30%",
  },
  {
    title: "Antidopaje",
    text: "Competir limpio, competir con integridad.",
    teacher: "UNADE",
    image: "/assets/images/img_bank/img_33.webp",
    position: "center 40%",
  },
  {
    title: "Ciberseguridad",
    teacher: "Daniel Olivo",
    image: "/assets/images/img_bank/img_11.webp",
    position: "center 50%",
  },
  {
    title: "Salud mental del deportista",
    text: "Cuidar la mente también es entrenar.",
    teacher: "Anelizabeth Torres",
    image: "/assets/images/img_bank/img_9.webp",
    position: "center 60%",
  },
  {
    title: "Marco legal de la protección",
    teacher: "José Velázquez",
    image: "/assets/images/img_bank/img_40.webp",
    position: "center 45%",
  },
];
