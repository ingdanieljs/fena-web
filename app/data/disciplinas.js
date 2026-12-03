// Secciones de la página de cada disciplina (/disciplinas/[slug]), en el orden
// en que aparecen. Todas tienen Eventos (si hay eventos) y Noticias (si hay
// noticias); Natación y Aguas Abiertas suman las suyas. Los chips del inicio
// de la página enlazan a cada sección que se muestre.
export const SECTION_META = {
  records: { label: "Récords", icon: "fas fa-trophy" },
  ranking: { label: "Ranking", icon: "fas fa-list-ol" },
  circuitos: { label: "Circuitos", icon: "fas fa-route" },
  master: { label: "Máster", icon: "fas fa-medal" },
  eventos: { label: "Eventos", icon: "far fa-calendar-alt" },
  noticias: { label: "Noticias", icon: "far fa-newspaper" },
};

export const EXTRA_SECTIONS = {
  "natacion": ["records", "ranking", "circuitos", "master"],
  "aguas-abiertas": ["ranking", "circuitos", "master"],
};

// Ranking, Circuitos y Máster todavía no tienen datos: se muestran como
// secciones "en preparación" con lo que tendrán. items: qué se va a encontrar.
// link: enlace opcional a una página que ya existe.
export const PLACEHOLDERS = {
  "natacion": {
    ranking: {
      title: "Ranking nacional",
      text: "Las mejores marcas de la temporada en piscina de 25 y 50 m, por prueba, categoría y género, con los tiempos oficiales de los torneos avalados por la FENA.",
      items: [
        { icon: "fas fa-stopwatch", text: "Mejores marcas por prueba y categoría" },
        { icon: "fas fa-filter", text: "Filtros por género, piscina y temporada" },
        { icon: "fas fa-link", text: "La competencia donde se logró cada marca" },
      ],
    },
    circuitos: {
      title: "Circuitos de natación",
      text: "Las fechas de cada circuito nacional, la tabla de puntos acumulados y los clubes y deportistas que lo lideran.",
      items: [
        { icon: "far fa-calendar-alt", text: "Calendario de las fechas del circuito" },
        { icon: "fas fa-list-ol", text: "Tabla de puntos por club y por deportista" },
        { icon: "fas fa-flag-checkered", text: "Resultados de cada etapa" },
      ],
    },
    master: {
      title: "Natación máster",
      text: "Competencias, marcas y récords de la categoría máster, para nadadores desde los 25 años, en piscina de 25 y 50 m.",
      items: [
        { icon: "fas fa-users", text: "Ranking máster por grupo de edad" },
        { icon: "fas fa-trophy", text: "Récords máster nacionales" },
        { icon: "far fa-file-alt", text: "Convocatorias y resultados máster" },
      ],
      link: { label: "Ver Masters", to: "/disciplinas/masters" },
    },
  },
  "aguas-abiertas": {
    ranking: {
      title: "Ranking de aguas abiertas",
      text: "La clasificación de la temporada en 3, 5, 7.5 y 10 km, por categoría y género, con los resultados oficiales de cada competencia.",
      items: [
        { icon: "fas fa-water", text: "Clasificación por distancia y categoría" },
        { icon: "fas fa-filter", text: "Filtros por género y temporada" },
        { icon: "fas fa-link", text: "La competencia de cada resultado" },
      ],
    },
    circuitos: {
      title: "Circuito de aguas abiertas",
      text: "Las etapas del circuito nacional en mar, lagos y ríos del país, con la tabla de puntos acumulados de la temporada.",
      items: [
        { icon: "fas fa-map-marker-alt", text: "Sedes y fechas de cada etapa" },
        { icon: "fas fa-list-ol", text: "Tabla de puntos acumulados" },
        { icon: "fas fa-flag-checkered", text: "Resultados de cada etapa" },
      ],
    },
    master: {
      title: "Aguas abiertas máster",
      text: "Las pruebas y clasificaciones de la categoría máster en aguas abiertas, por grupo de edad y distancia.",
      items: [
        { icon: "fas fa-users", text: "Clasificación máster por grupo de edad" },
        { icon: "fas fa-water", text: "Pruebas y distancias máster" },
        { icon: "far fa-file-alt", text: "Convocatorias y resultados máster" },
      ],
      link: { label: "Ver Masters", to: "/disciplinas/masters" },
    },
  },
};
