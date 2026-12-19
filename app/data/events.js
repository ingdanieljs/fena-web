// Eventos de la home (/), el calendario (/calendario) y el detalle (/eventos/[slug]).
// Orden: del más nuevo al más antiguo (la home toma los 4 primeros; el
// calendario además los ordena por fecha).
// streams: videos de YouTube del evento, uno por fila y en orden:
//   { date: "AAAA-MM-DD", video: ID o link de YouTube, title: opcional }.
//   Sin title se nombra solo: "Jornada N" según el día del evento, y si hay
//   varios sin título el mismo día, "Jornada N · Parte 1", "Parte 2"…
//   (utils/eventStreams.js). Con más de uno, el detalle muestra la lista.
// stream: un solo video (forma corta, equivale a streams con uno del día de
//   inicio).
// live: true marca el evento en vivo (va en la tarjeta grande de la home) y
// el último video de la lista es el directo: cada día se agrega una fila.
// Cuando termina se pone live: false y quedan los videos: el evento lleva
// la marca "Retransmisión", conserva su foto y en el detalle el botón "Ver
// retransmisión" la cambia por el último video.
// start / end: desde y hasta (AAAA-MM-DD). end solo en los de varios días.
// Ordenan el calendario, dan el año del filtro y el recuadro de fecha:
// antes del evento marca el inicio, mientras dura el día en curso y al
// terminar se queda en el último día.
// date: la fecha en texto que se lee en el detalle ("15 al 18 de diciembre, 2026").
// position: encuadre de la foto en las tarjetas (object-position).
// convocatoria: PDF oficial descargable en public/docs/convocatorias.
// results: slug de data/resultados.js; el detalle enlaza a /resultados/<slug>.
// circuit: slug de `circuits` (abajo); define el chip del calendario donde
// aparece. Sin circuit, el evento solo sale en "Calendario completo".
// highlight: dato destacado (deportista o FENA, con su cifra: récords, clubes).
// detail: contenido del detalle (descripción, costo, sede y puntos clave).
// Futuras Promesas 2026: categorías de 9 a 13 años, 5 paradas y clasificación
// final con un mínimo de 3; la Parada Final comparte convocatoria con el
// XVI Interclubes Diana Quintana Noboa.
const events = [
  {
    slug: "fenita-swimming-fest-round-12",
    title: "Fenita Swimming Fest · Round 12",
    summary: "Samborondón · Dic 2026 · Festival",
    image: "/assets/images/img_bank/img_47.webp",
    position: "center 40%",
    start: "2026-12-19",
    date: "19 de diciembre, 2026",
    city: "Samborondón",
    category: "Festival",
    discipline: "Natación",
    circuit: "fenita",
    convocatoria: "/docs/convocatorias/fenita-swimming-fest-round-12.pdf",
    detail: {
      description: "La FENA, en colaboración con el Club Deportivo Diana Quintana, organiza el Round 12 del Fenita Swimming Fest, el festival para niños y niñas de 4 a 12 años que dan sus primeros pasos en la competencia. Una sola jornada el sábado 19 de diciembre en la piscina de 25 m del club, abierta a clubes, escuelas, federaciones y ligas del Ecuador y del exterior.",
      fee: "$25.00 por nadador",
      venue: "Club Deportivo Diana Quintana · Piscina de 25 m, Km 2.5 vía a Samborondón",
      mapQuery: "Club Deportivo Diana Quintana, Samborondón, Ecuador",
      points: [
        { icon: "fas fa-users", title: "Categorías", text: "4 a 6 años (2019 y menores), 7 y 8 años (2018 y 2017), 9 (2016), 10 (2015), 11 (2014) y 12 años (2013), en damas y varones." },
        { icon: "fas fa-swimmer", title: "Pruebas", text: "4 a 6 años: 25 patada libre con tabla gigante, 25 libre y 25 espalda; 7 y 8 años suman 25 mariposa con aleta. 9 a 12 años: libre, espalda, pecho y mariposa con aleta, con 50 libre para 11 y 12 años." },
        { icon: "fas fa-calendar-alt", title: "Jornada", text: "Única jornada el sábado 19 de diciembre: calentamiento de 14h30 a 15h00 y competencias desde las 15h00, con 30 pruebas." },
        { icon: "fas fa-clipboard-list", title: "Inscripciones", text: "Por club en fenainscripciones.controlkd.com, con los deportistas registrados antes en el portal de afiliaciones. La plataforma se cerró el jueves 17 de diciembre." },
        { icon: "fas fa-medal", title: "Premiación", text: "Medalla de participación para cada nadador. En la premiación se usa el uniforme completo del club, sin banderas ni prendas que dejen al descubierto rodillas u hombros." },
      ],
    },
  },
  {
    slug: "xvi-campeonato-nacional-interclubes-diana-quintana-noboa",
    title: "XVI Campeonato Nacional Interclubes Diana Quintana Noboa",
    summary: "Samborondón · Dic 2026 · Nacional",
    image: "/assets/images/img_bank/img_32.webp",
    position: "center 40%",
    start: "2026-12-15",
    end: "2026-12-19",
    date: "15 al 19 de diciembre, 2026",
    city: "Samborondón",
    category: "Nacional",
    discipline: "Natación",
    circuit: "nacional",
    convocatoria: "/docs/convocatorias/xvi-campeonato-nacional-interclubes-diana-quintana-noboa.pdf",
    results: "xvi-campeonato-nacional-interclubes-diana-quintana-noboa-2026",
    detail: {
      description: "El Club Deportivo Diana Quintana, con el aval de la FENA, organiza el XVI Campeonato Nacional Interclubes Diana Quintana Noboa en piscina de 50 m, del 15 al 19 de diciembre. Los tiempos de este certamen se consideran para conformar las selecciones nacionales de los eventos internacionales 2027.",
      fee: "$35.00 por nadador · $6.00 por relevo",
      venue: "Club Deportivo Diana Quintana · Piscina de 50 m, Km 2.5 vía a Samborondón",
      mapQuery: "Club Deportivo Diana Quintana, Samborondón, Ecuador",
      points: [
        { icon: "fas fa-users", title: "Categorías", text: "Juvenil A (13-14 años), Juvenil B (15-17) y Mayores, en damas y varones. Mayores nada con Juvenil B, con premiación aparte." },
        { icon: "fas fa-swimmer", title: "Pruebas", text: "50 a 400 libre, 800 libre damas y 1500 libre varones; 50, 100 y 200 mariposa, espalda y pecho; 200 y 400 combinado; relevos 4x50 libre y combinado, por sexo y mixtos. Máximo 8 pruebas individuales por nadador." },
        { icon: "fas fa-calendar-alt", title: "Jornadas", text: "Martes 15 desde las 16h00 (800 y 1500 libre); del miércoles 16 al viernes 18 desde las 08h30 y el sábado 19 desde las 09h00." },
        { icon: "fas fa-clipboard-list", title: "Inscripciones", text: "Por club en fenainscripciones.controlkd.com con Licencia FENA 2026 (licencia express: $15.00) hasta el viernes 11 de diciembre a las 23h59. Un solo pago por club al Club Diana Quintana hasta el lunes 14." },
        { icon: "fas fa-stopwatch", title: "Marcas mínimas", text: "Para 400, 800 y 1500 libre y 400 combinado se exige marca mínima, con un máximo de 2 nadadores por club. Junta de representantes el martes 15 a las 10h00 por Zoom." },
        { icon: "fas fa-trophy", title: "Premiación", text: "Trofeos al campeón, vicecampeón y tercer lugar por clubes; medallas a los tres primeros de cada prueba, bonificación por récords nacionales y placas a los mejores puntajes World Aquatics." },
      ],
    },
  },
  {
    slug: "circuito-futuras-promesas-parada-final",
    title: "Circuito Futuras Promesas · Parada Final",
    summary: "Samborondón · Dic 2026 · Nacional",
    image: "/assets/images/img_bank/img_48.webp",
    position: "center 30%",
    start: "2026-12-15",
    end: "2026-12-18",
    date: "15 al 18 de diciembre, 2026",
    city: "Samborondón",
    category: "Nacional",
    discipline: "Natación",
    circuit: "futuras-promesas",
    convocatoria: "/docs/convocatorias/xvi-campeonato-nacional-interclubes-diana-quintana-noboa.pdf",
    results: "circuito-futuras-promesas-parada-final-2026",
    live: false,
    streams: [
      { date: "2026-12-16", video: "7Lj4fY3j8BI" },
      { date: "2026-12-16", video: "YTV1BDD3Mew" },
      { date: "2026-12-17", video: "pDjIGQvC0G4" },
      { date: "2026-12-18", video: "mCfEBN4Mt7Q" },
    ],
    detail: {
      description: "Última parada del Circuito Futuras Promesas 2026, que se nada junto al XVI Campeonato Nacional Interclubes Diana Quintana Noboa en la piscina de 50 m del Club Deportivo Diana Quintana. Cuatro jornadas, del martes 15 al viernes 18 de diciembre, que cierran la clasificación final del circuito.",
      fee: "$35.00 por nadador · $6.00 por relevo",
      venue: "Club Deportivo Diana Quintana · Piscina de 50 m, Km 2.5 vía a Samborondón",
      mapQuery: "Club Deportivo Diana Quintana, Samborondón, Ecuador",
      points: [
        { icon: "fas fa-users", title: "Categorías", text: "Infantil A1 (9 años), A2 (10), B1 (11), B2 (12) y Juvenil A1 (13 años), en damas y varones." },
        { icon: "fas fa-swimmer", title: "Pruebas", text: "9 y 10 años: 50, 100 y 200 libre, 50 mariposa, espalda y pecho, 200 combinado. 11 a 13 años: además 400 libre y 200 mariposa, espalda y pecho, con hasta 2 pruebas por jornada. Relevos 4x50 libre y combinado, por sexo y mixtos." },
        { icon: "fas fa-calendar-alt", title: "Jornadas", text: "Del martes 15 al viernes 18 de diciembre, competencias desde las 16h00 (calentamiento 15h00)." },
        { icon: "fas fa-clipboard-list", title: "Inscripciones", text: "Por club en fenainscripciones.controlkd.com hasta el viernes 11 de diciembre a las 23h59, con pago al Club Diana Quintana hasta el lunes 14. Los nadadores de 13 años inscritos también en el Interclubes pagan $60.00 por ambos." },
        { icon: "fas fa-star", title: "Bonificaciones", text: "5 puntos por vuelta americana en el 200 combinado y por salidas y vueltas subacuáticas en 200 pecho, 200 espalda, 200 libre y 400 libre." },
        { icon: "fas fa-medal", title: "Premiación", text: "Medallas del 1.º al 8.º lugar por categoría y sexo según la suma de puntos individuales, y medallas de oro, plata y bronce en relevos." },
      ],
    },
  },
  {
    slug: "circuito-futuras-promesas-parada-4",
    title: "Futuras Promesas Parada 4 · Samantha Arévalo Salinas",
    summary: "Cuenca · Ago 2026 · Nacional",
    image: "/assets/images/img_bank/img_30.webp",
    position: "center 30%",
    start: "2026-08-05",
    end: "2026-08-07",
    date: "5, 6 y 7 de agosto, 2026",
    city: "Cuenca",
    category: "Nacional",
    discipline: "Natación",
    circuit: "futuras-promesas",
    convocatoria: "/docs/convocatorias/circuito-futuras-promesas-parada-4.pdf",
    detail: {
      description: "El Club Deportivo Tecniclub y la FENA invitan a la cuarta parada del Circuito Futuras Promesas 2026, dedicada a Samantha Arévalo Salinas. Cinco jornadas en la piscina de 25 m del Colegio Técnico Salesiano de Cuenca, del miércoles 5 al viernes 7 de agosto.",
      fee: "$30.00 por nadador (IVA incluido)",
      venue: "Colegio Técnico Salesiano · Piscina de 25 m",
      mapQuery: "Colegio Técnico Salesiano, Cuenca, Ecuador",
      points: [
        { icon: "fas fa-users", title: "Categorías", text: "Infantil A de 9 y 10 años (2016 y 2015), Infantil B de 11 y 12 años (2014 y 2013) y Juvenil A de 13 años (2012), en damas y varones." },
        { icon: "fas fa-swimmer", title: "Pruebas", text: "100 libre, 100 y 200 combinado, 25 subacuático mariposa y relevo 4x50 All Around; 200 libre y 100 espalda-pecho para 9 y 10 años, 400 libre y 200 espalda-pecho de 11 a 13 años." },
        { icon: "fas fa-calendar-alt", title: "Jornadas", text: "Miércoles 5 y jueves 6 con jornadas desde las 10h30 y las 18h00; viernes 7 desde las 18h00." },
        { icon: "fas fa-clipboard-list", title: "Inscripciones", text: "Por club en fenainscripciones.controlkd.com hasta el 31 de julio; revisión de inscripciones y retiros el lunes 3 de agosto. Cada relevo cuesta $5.00." },
        { icon: "fas fa-star", title: "Bonificaciones", text: "5 puntos por salida subacuática en espalda-pecho (15 m de 11 a 13 años, 10 m en 9 y 10 años) y por vuelta americana en el 100 combinado." },
        { icon: "fas fa-medal", title: "Premiación", text: "Trofeo al club campeón, vicecampeón y tercer lugar; medallas en relevos y premio a los ocho mejores nadadores de cada categoría." },
      ],
    },
  },
  {
    slug: "v-copa-juan-pablo-chiriboga",
    title: "V Copa Juan Pablo Chiriboga · Futuras Promesas Parada 3",
    summary: "Quito · Jun 2026 · Nacional",
    image: "/assets/images/img_bank/img_39.webp",
    position: "center 30%",
    start: "2026-06-04",
    end: "2026-06-06",
    date: "4, 5 y 6 de junio, 2026",
    city: "Quito",
    category: "Nacional",
    discipline: "Natación",
    circuit: "futuras-promesas",
    convocatoria: "/docs/convocatorias/v-copa-juan-pablo-chiriboga.pdf",
    detail: {
      description: "El Quito Tenis y Golf Club, junto con la FENA, organiza la V Copa Juan Pablo Chiriboga, tercera parada del Circuito Futuras Promesas 2026. Tres jornadas en la piscina de 25 m del club, del jueves 4 al sábado 6 de junio, con pruebas individuales, relevos y el 50 libre en formato knock out.",
      fee: "$30.00 por nadador (IVA incluido)",
      venue: "Quito Tenis y Golf Club · Piscina de 25 m",
      mapQuery: "Quito Tenis y Golf Club, Quito, Ecuador",
      points: [
        { icon: "fas fa-users", title: "Categorías", text: "Infantil A (9 años), Infantil B y Prejuvenil (10 a 13 años), en damas y varones." },
        { icon: "fas fa-swimmer", title: "Pruebas", text: "50 libre knock out, 200 libre, mariposa, espalda y pecho (50 m en Infantil A y 100 m en el resto), 100 combinado JPCH y relevos 4x50 libre y combinado." },
        { icon: "fas fa-calendar-alt", title: "Jornadas", text: "Jueves 4 y viernes 5 de junio desde las 17h00 (calentamiento 15h30); sábado 6 desde las 09h30 con las finales del 50 libre K.O." },
        { icon: "fas fa-clipboard-list", title: "Inscripciones", text: "Por club en fenainscripciones.controlkd.com hasta el viernes 29 de mayo a las 23h59. El pago se transfiere al Quito Tenis y Golf Club; cada relevo cuesta $5.00." },
        { icon: "fas fa-star", title: "Bonificaciones", text: "Por salida subacuática en el 200 libre y por fase subacuática tras la vuelta en mariposa y espalda, con distancias según la categoría." },
        { icon: "fas fa-trophy", title: "Premiación", text: "Trofeo Juan Pablo Chiriboga al club campeón y premios de $250, $200, $150, $120 y $100 del 1.º al 5.º lugar; medallas en relevos y a los ocho mejores por categoría." },
      ],
    },
  },
  {
    slug: "v-copa-delfines-swim-club",
    title: "V Copa Delfines Swim Club",
    summary: "Quito · May 2026 · Nacional",
    image: "/assets/images/img_bank/img_14.webp",
    start: "2026-05-27",
    date: "27 de mayo, 2026",
    city: "Quito",
    category: "Nacional",
    discipline: "Natación",
    circuit: "nacional",
    results: "v-copa-delfines-swim-club-2026",
    highlight: { name: "FENA", value: "32", label: "Clubes", icon: "fas fa-users" },
    detail: {
      description: "La V Copa Delfines Swim Club, torneo avalado por la FENA, reunió en Quito a nadadores de clubes de varias provincias durante cuatro jornadas en piscina de 25 metros, del 27 al 30 de mayo, con pruebas individuales y relevos en tres categorías por edad.",
      venue: "Casa de los Delfines · Piscina de 25 m",
      mapQuery: "Delfines Swim Club, Quito, Ecuador",
      points: [
        { icon: "fas fa-swimmer", title: "Pruebas", text: "Más de 40 pruebas en piscina corta: libre, espalda, pecho, mariposa y combinado, con relevos libres, combinados y mixtos." },
        { icon: "fas fa-users", title: "Categorías", text: "Tres categorías por edad en mujeres y varones: 13–14 años, 15–17 años y 18 años y más." },
        { icon: "fas fa-calendar-alt", title: "Jornadas", text: "Cuatro jornadas de competencia, del miércoles 27 al sábado 30 de mayo de 2026." },
        { icon: "fas fa-medal", title: "Participación", text: "344 nadadores de 32 clubes, con medallero por clubes y premio a la mejor marca técnica por categoría." },
      ],
    },
  },
  {
    slug: "circuito-futuras-promesas-parada-2",
    title: "Circuito Futuras Promesas · Parada 2",
    summary: "Samborondón · Abr 2026 · Nacional",
    image: "/assets/images/img_bank/img_31.webp",
    position: "center 30%",
    start: "2026-04-25",
    end: "2026-04-26",
    date: "25 y 26 de abril, 2026",
    city: "Samborondón",
    category: "Nacional",
    discipline: "Natación",
    circuit: "futuras-promesas",
    convocatoria: "/docs/convocatorias/circuito-futuras-promesas-parada-2.pdf",
    detail: {
      description: "Segunda parada del Circuito Futuras Promesas 2026, organizada por la FENA en colaboración con el Club Deportivo Diana Quintana. Tres jornadas el sábado 25 y domingo 26 de abril, con cronometraje electrónico Colorado Time Systems y marcas válidas como marcas base para las competencias nacionales oficiales.",
      fee: "$30.00 por nadador",
      venue: "Club Deportivo Diana Quintana · Km 2.5 vía a Samborondón",
      mapQuery: "Club Deportivo Diana Quintana, Samborondón, Ecuador",
      points: [
        { icon: "fas fa-users", title: "Categorías", text: "Infantil de 9 (2016), 10 (2015), 11 (2014) y 12 años (2013), y Juvenil A de 13 años (2012), en damas y varones." },
        { icon: "fas fa-swimmer", title: "Pruebas", text: "50 libre, 100 espalda-pecho, 100 mariposa-espalda y 100 combinado para todas las categorías; 200 libre para 9 y 10 años y 400 libre de 11 a 13 años." },
        { icon: "fas fa-calendar-alt", title: "Jornadas", text: "Ceremonia inaugural el sábado 25 a las 08h45; competencias el sábado desde las 09h00 y las 16h00, y el domingo 26 desde las 09h00." },
        { icon: "fas fa-clipboard-list", title: "Inscripciones", text: "Por club en fenainscripciones.controlkd.com, con los deportistas registrados antes en el portal de afiliaciones. Cierre: sábado 18 de abril a las 23h59; retiros hasta el lunes 20 a las 18h00." },
        { icon: "fas fa-star", title: "Bonificaciones", text: "Por salida y fases subacuáticas de 10 m (11 a 13 años) o 7 m (9 y 10 años), y por vuelta americana en el 100 espalda-pecho." },
        { icon: "fas fa-medal", title: "Premiación", text: "Reconocimiento al club campeón por sumatoria de puntos y premio a los ocho mejores nadadores de cada categoría." },
      ],
    },
  },
  {
    slug: "circuito-futuras-promesas-parada-1",
    title: "Circuito Futuras Promesas · Parada 1",
    summary: "Quito · Feb 2026 · Nacional",
    image: "/assets/images/img_bank/img_40.webp",
    position: "center 40%",
    start: "2026-02-12",
    end: "2026-02-13",
    date: "12 y 13 de febrero, 2026",
    city: "Quito",
    category: "Nacional",
    discipline: "Natación",
    circuit: "futuras-promesas",
    convocatoria: "/docs/convocatorias/circuito-futuras-promesas-parada-1.pdf",
    detail: {
      description: "Primera parada del Circuito Futuras Promesas 2026, convocada por la FENA para clubes, escuelas, federaciones y ligas del Ecuador y del exterior. Tres jornadas en el Club Regatas de Quito, el jueves 12 y viernes 13 de febrero, con cronometraje electrónico Colorado Time Systems y marcas válidas como marcas base para las competencias nacionales oficiales.",
      fee: "$30.00 por nadador",
      venue: "Club Regatas · Gral. Anda Aguirre, Quito",
      mapQuery: "Club Regatas, Gral. Anda Aguirre, Quito, Ecuador",
      points: [
        { icon: "fas fa-users", title: "Categorías", text: "Infantil de 9 (2016), 10 (2015), 11 (2014) y 12 años (2013), y Juvenil A de 13 años (2012), en damas y varones." },
        { icon: "fas fa-swimmer", title: "Pruebas", text: "9 y 10 años: 100 y 200 libre, 50 espalda, pecho y mariposa, 100 y 200 combinado. 11 a 13 años: 100 y 400 libre, 100 espalda, pecho y mariposa, 100 y 200 combinado." },
        { icon: "fas fa-calendar-alt", title: "Jornadas", text: "Ceremonia inaugural el jueves 12 a las 15h30 y competencias desde las 17h00; el viernes 13, jornadas desde las 09h00 y las 17h00." },
        { icon: "fas fa-clipboard-list", title: "Inscripciones", text: "Por club en fenainscripciones.controlkd.com, con los deportistas registrados antes en el portal de afiliaciones. Cierre: sábado 7 de febrero a las 23h59; retiros hasta el lunes 9 a las 18h00." },
        { icon: "fas fa-star", title: "Bonificaciones", text: "4 puntos por nado subacuático de 10 m tras la salida, 2 por 7 m subacuáticos tras la vuelta y 1 por no respirar en los últimos 5 m del libre." },
        { icon: "fas fa-medal", title: "Premiación", text: "Reconocimiento al club campeón por sumatoria de puntos y premio a los ocho mejores nadadores de cada categoría." },
      ],
    },
  },
];

// Chips del calendario (/calendario?circuito=<slug>), en este orden después
// de "Calendario completo". Un circuito sin eventos muestra un aviso.
export const circuits = [
  { slug: "nacional", label: "Circuito Nacional", icon: "fas fa-swimmer" },
  { slug: "aguas-abiertas", label: "Circuito Aguas Abiertas", icon: "fas fa-water" },
  { slug: "futuras-promesas", label: "Futuras Promesas", icon: "fas fa-seedling" },
  { slug: "fenita", label: "Fenita Swimming Fest", icon: "fas fa-child" },
  { slug: "master", label: "Master", icon: "fas fa-medal" },
];

export default events;
