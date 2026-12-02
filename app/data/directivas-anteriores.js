// Directivas anteriores de FENA (sección "Directivas anteriores" de
// Institución). No incluye la directiva actual, que ya se muestra arriba.
// El orden aquí no importa: el riel los muestra del más reciente (izquierda)
// al más antiguo (derecha) y abre el más reciente.
// leaders: presidencia y vicepresidencia (tarjetas con foto; sin image se
// muestra el marcador azul). board: resto del directorio, solo nombre y
// cargo; opcional (si no hay registro, no se muestra).
//
// ⚠️ PENDIENTE: periodos y nombres son provisionales (ficticios). Reemplazar
// con el registro oficial de FENA antes de publicar.
export default {
  periods: [
    {
      from: 2004,
      to: 2008,
      leaders: [
        { name: "Jorge Luis Paredes", role: "Presidente" },
        { name: "Carmen Elena Vásquez", role: "Vicepresidenta" },
      ],
    },
    {
      from: 2008,
      to: 2012,
      leaders: [
        { name: "Ricardo Andrés Molina", role: "Presidente" },
        { name: "Patricia Salgado Ruiz", role: "Vicepresidenta" },
      ],
      board: [
        { name: "Hugo Fernando Ríos", role: "Secretario" },
        { name: "Verónica Alvarado Mena", role: "Tesorera" },
      ],
    },
    {
      from: 2012,
      to: 2016,
      leaders: [
        { name: "Mónica Beatriz Ortiz", role: "Presidenta" },
        { name: "Fernando Castro Lema", role: "Vicepresidente" },
      ],
      board: [
        { name: "Lucía Andrade Pazmiño", role: "Secretaria" },
        { name: "Diego Armando Celi", role: "Tesorero" },
        { name: "Rosa María Quintero", role: "1º Vocal principal" },
        { name: "Marco Vinicio Herrera", role: "2º Vocal principal" },
        { name: "Andrés Pólit Navarrete", role: "Síndico" },
      ],
    },
    {
      from: 2016,
      to: 2020,
      leaders: [
        { name: "Luis Alberto Cordero", role: "Presidente" },
        { name: "Gabriela Rosales Vera", role: "Vicepresidenta" },
      ],
      board: [
        { name: "Javier Esteban Muñoz", role: "Secretario" },
        { name: "Daniela Fierro Coronel", role: "Tesorera" },
        { name: "Paúl Sebastián Ayala", role: "1º Vocal principal" },
        { name: "Karina Elizabeth Mora", role: "2º Vocal principal" },
        { name: "Roberto Carlos Vélez", role: "3º Vocal principal" },
        { name: "Silvia Patricia Romero", role: "Síndica" },
        { name: "Mateo Granda Espinoza", role: "Representante de los deportistas" },
      ],
    },
  ],
};
