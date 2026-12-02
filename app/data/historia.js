// Historia institucional de FENA: sección introductoria de Institución
// (InstitucionHistoria) y página completa /institucion/historia.
//
// ⚠️ PENDIENTE: contenido provisional para la propuesta del diseño. Fechas,
// lugares, nombres e hitos NO son oficiales: reemplazar con la historia
// verificada de la federación antes de publicar.

// Resumen de la sección introductoria.
export const summary = "Desde su fundación, la Federación Ecuatoriana de Natación ha organizado, regulado y promovido los deportes acuáticos en el país, formando generaciones de deportistas, entrenadores y jueces que han llevado la bandera del Ecuador a las piscinas y aguas abiertas del mundo.";

export const foundation = {
  year: 1950,
  date: "Agosto de 1950",
  place: "Guayaquil, Ecuador",
  founders: "Clubes de natación de Guayaquil y Quito",
  image: "/assets/images/img_bank/img_43.webp",
  title: "Nace la federación",
  text: [
    "La Federación Ecuatoriana de Natación nació de la iniciativa de clubes y dirigentes que buscaban dar orden y continuidad a la natación competitiva del país, con reglas comunes y un calendario nacional.",
    "Desde entonces asumió la tarea de planificar, dirigir y promover las disciplinas acuáticas, y de representar al Ecuador ante los organismos internacionales del deporte.",
  ],
};

// Presidentes vitalicios (distinción honorífica). image opcional: sin foto
// se muestra el marcador azul de las tarjetas de la directiva.
export const lifePresidents = [
  {
    name: "Alfredo Benítez Carrión",
    period: "1950 – 1962",
    text: "Primer presidente de la federación; impulsó el primer reglamento y el calendario nacional.",
  },
  {
    name: "Gustavo Elizalde Ponce",
    period: "1968 – 1980",
    text: "Promovió la construcción de piscinas olímpicas y la formación de entrenadores.",
  },
  {
    name: "Rosa Elena Villavicencio",
    period: "1986 – 1996",
    text: "Fortaleció las categorías formativas y la participación femenina en el alto rendimiento.",
  },
];

// Hitos de la trayectoria, del más antiguo al más reciente. highlight: se
// muestran en la línea de tiempo corta de la sección introductoria.
export const milestones = [
  {
    year: 1950,
    icon: "fas fa-landmark",
    title: "Fundación de FENA",
    text: "Clubes de Guayaquil y Quito constituyen la federación y aprueban sus primeros estatutos.",
    highlight: true,
  },
  {
    year: 1952,
    icon: "fas fa-globe-americas",
    title: "Afiliación internacional",
    text: "La federación se afilia al organismo rector de los deportes acuáticos y adopta su reglamento.",
  },
  {
    year: 1955,
    icon: "fas fa-trophy",
    title: "Primer Campeonato Nacional",
    text: "Se disputa el primer campeonato nacional de natación con clubes de varias provincias.",
    highlight: true,
  },
  {
    year: 1968,
    icon: "fas fa-swimming-pool",
    title: "Nuevas disciplinas",
    text: "Clavados y polo acuático se suman a la federación con sus propios campeonatos.",
  },
  {
    year: 1982,
    icon: "fas fa-medal",
    title: "Récords nacionales oficiales",
    text: "Se crea el registro oficial de récords nacionales en piscina corta y larga.",
  },
  {
    year: 1996,
    icon: "fas fa-water",
    title: "Aguas abiertas",
    text: "Las competencias en aguas abiertas se incorporan al calendario oficial de la federación.",
    highlight: true,
  },
  {
    year: 2010,
    icon: "fas fa-user-friends",
    title: "Natación máster",
    text: "Nace la liga máster para nadadores desde los 25 años y su sistema de licencias.",
  },
  {
    year: 2026,
    icon: "fas fa-flag",
    title: "Copa del Pacífico en Salinas",
    text: "Ecuador es sede de la XX Copa del Pacífico de Aguas Abiertas, parada de la Copa Panamericana.",
    highlight: true,
  },
];
