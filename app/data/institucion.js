// Contenido de la página Institución. Cuando exista backend, estos datos vendrán de la API.

import curriculums from "~/data/directiva-cv.js";

// Pestañas de "El organismo rector" (Misión, Visión, Compromiso).
export const pillars = [
  {
    id: "mision",
    label: "Misión",
    text: "Planificar, dirigir, regular y promover el desarrollo de la natación y las disciplinas acuáticas en el Ecuador, impulsando la formación deportiva y la competencia nacional e internacional.",
    points: [
      { icon: "fas fa-user-shield", text: "Protección al deportista" },
      { icon: "fas fa-balance-scale", text: "Competencia justa y transparente" },
      { icon: "fas fa-chart-line", text: "Desarrollo técnico y masificación" },
      { icon: "fas fa-globe-americas", text: "Representación internacional" },
    ],
  },
  {
    id: "vision",
    label: "Visión",
    text: "Ser una federación referente en la región, con deportistas de alto rendimiento, clubes fortalecidos y una natación masificada que represente con orgullo al Ecuador en el mundo.",
    points: [
      { icon: "fas fa-flag", text: "Referente en la región" },
      { icon: "fas fa-medal", text: "Deportistas de alto rendimiento" },
      { icon: "fas fa-users", text: "Clubes fortalecidos" },
      { icon: "fas fa-swimmer", text: "Natación masificada" },
    ],
  },
  {
    id: "compromiso",
    label: "Compromiso",
    text: "Nuestro compromiso es la protección del deportista, la competencia justa, el desarrollo técnico y la transparencia en cada decisión de la natación ecuatoriana.",
    points: [
      { icon: "fas fa-hand-holding-heart", text: "Bienestar del deportista" },
      { icon: "fas fa-gavel", text: "Juego limpio" },
      { icon: "fas fa-user-check", text: "Jueces y entrenadores certificados" },
      { icon: "fas fa-file-alt", text: "Transparencia en cada decisión" },
    ],
  },
];

// Directiva: presidente y vicepresidente, con foto (tarjetas grandes).
// PENDIENTE: fotos reales; sin image se muestra un marcador azul.
// cv: currículum deportivo (data/directiva-cv.js); la tarjeta lo abre en un modal.
export const directiva = [
  { name: "Santiago Enderica", role: "Presidente", cv: curriculums.people["santiago-enderica"] },
  { name: "Samantha Arévalo", role: "Vicepresidenta" },
];

// Equipo FENA: resto del directorio, sin fotos (tarjetas de nombre y cargo).
// icon: viñeta del círculo azul (Font Awesome) según el cargo.
// PENDIENTE: nombre real de la secretaria (el actual es provisional).
export const equipo = [
  { name: "María Fernanda Andrade", role: "Secretaria", icon: "fas fa-file-signature" },
  { name: "Pedro Jose Gordillo Jarrin", role: "Tesorero", icon: "fas fa-coins" },
  { name: "Andrea Alexandra Garcia Saeteros", role: "1º Vocal principal", icon: "fas fa-user-tie" },
  { name: "Martin Omar Ycaza Quintana", role: "2º Vocal principal", icon: "fas fa-user-tie" },
  { name: "Oscar Javier Niquinga Salazar", role: "3º Vocal principal", icon: "fas fa-user-tie" },
  { name: "Arianna Paula Garcia Vera", role: "1º Vocal suplente", icon: "fas fa-user-tie" },
  { name: "Alba Paulina Salazar Ojeda", role: "2º Vocal suplente", icon: "fas fa-user-tie" },
  { name: "Dario Eduardo Tandazo Cando", role: "3º Vocal suplente", icon: "fas fa-user-tie" },
  { name: "Mauricio Andres Oramas Pesantez", role: "Síndico", icon: "fas fa-balance-scale" },
  { name: "David Manuel Martinez Luzbet", role: "Representante fuerza técnica", icon: "fas fa-stopwatch" },
  { name: "Andrea Angelina Pereira Cruz", role: "Representante de los deportistas", icon: "fas fa-swimmer" },
];
