// Histórico de récords nacionales: marcas que fueron récord ANTES del vigente,
// de la más antigua a la más reciente. El récord vigente no se repite aquí:
// sale de natacion-records.json.
//
// Clave: género|categoría|[grupo de edad (solo master)]|piscina|prueba
// (ver historyKey en DisciplinaRecordHistory.vue).
//
// ⚠️ DATOS DE EJEMPLO para la propuesta del modal: nombres y marcas son
// ficticios. Reemplazar con el histórico oficial de FENA y quitar `demo`.
export default {
  demo: true,
  records: {
    "hombres|absoluto|LCM|50-libre": [
      { time: "24.92", date: "1985-08-10", name: "Carlos Mendoza Ruiz", club: "Delfines", place: "Guayaquil, Ecuador" },
      { time: "24.35", date: "1989-11-18", name: "Andrés Villacís Paredes", club: "CDQ", place: "Quito, Ecuador" },
      { time: "23.88", date: "1993-03-27", name: "Andrés Villacís Paredes", club: "CDQ", place: "Cuenca, Ecuador" },
      { time: "23.40", date: "1996-07-14", name: "Diego Salazar Moreno", club: "PTC", place: "Mar del Plata, Argentina" },
      { time: "22.97", date: "1999-08-05", name: "Fernando Ortega Vera", club: "ECU", place: "Winnipeg, Canadá" },
    ],
    "mujeres|absoluto|LCM|50-libre": [
      { time: "27.10", date: "1995-04-22", name: "María José Cevallos", club: "Delfines", place: "Guayaquil, Ecuador" },
      { time: "26.48", date: "2002-10-12", name: "Paola Rivadeneira Luna", club: "CDQ", place: "Quito, Ecuador" },
      { time: "26.02", date: "2008-06-07", name: "Daniela Torres Mora", club: "ECU", place: "Lima, Perú" },
      { time: "25.81", date: "2014-11-20", name: "Gabriela Paz Cárdenas", club: "ECU", place: "Veracruz, México" },
    ],
  },
};
