<script setup>
// Resultados de una competencia (/resultados/[slug]), a partir del JSON que
// genera scripts/meet-results-pdf-to-json.py desde los PDF de Meet Manager.
// Vistas: resultados por prueba (con filtros y buscador de nadador o club),
// medallero, marca técnica y los PDF originales.
const props = defineProps({
  meet: { type: Object, required: true },
  data: { type: Object, required: true },
});

const VIEWS = [
  { id: "resultados", label: "Resultados", icon: "fas fa-list-ol" },
  { id: "medallero", label: "Medallero", icon: "fas fa-medal" },
  { id: "marca", label: "Marca técnica", icon: "fas fa-star" },
  { id: "documentos", label: "PDF originales", icon: "fas fa-file-pdf" },
];
const GENDERS = { F: "Mujeres", M: "Varones", X: "Mixto" };
const STATUS = { DQ: "Descalificado", NS: "No se presentó", DNS: "No se presentó", DNF: "No terminó", SCR: "Retirado" };
const PODIUM = 3; // filas visibles de cada prueba antes de "ver todos"
const PER_PAGE = 12; // pruebas por tanda

const view = ref("resultados");
const session = ref("all");
const gender = ref("all");
const group = ref("all");
const eventKey = ref("all");
const query = ref("");
const limit = ref(PER_PAGE);
const expanded = ref([]);

const views = computed(() => VIEWS.filter((item) =>
  (item.id !== "medallero" || props.data.medals?.length) && (item.id !== "marca" || props.data.points?.length)));

const SHORT_DAYS = { "Miércoles": "mié", "Jueves": "jue", "Viernes": "vie", "Sábado": "sáb", "Domingo": "dom", "Lunes": "lun", "Martes": "mar" };
const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const sessions = props.data.sessions.map((item) => {
  const [, month, day] = (item.date ?? "").split("-").map(Number);
  return {
    id: item.id,
    label: `Jornada ${item.id}`,
    date: item.date ? `${SHORT_DAYS[item.weekday] ?? ""} ${day} ${MONTHS[month - 1]}`.trim() : "",
  };
});

// "200 m Libre" o "Relevo 4×50 m Libre" (un relevo de 200 m son cuatro postas de 50).
const eventName = (event) => (event.relay
  ? `Relevo 4×${event.distance / 4} m ${event.stroke.replace("Relevo ", "")}`
  : `${event.distance} m ${event.stroke}`);
const groupLabel = (value) => (value.includes("más") ? value.replace("18", "18 años") : `${value.replace("-", "–")} años`);
const keyOf = (event) => `${event.number}-${event.gender}-${event.ageGroup}`;

const events = props.data.events.map((event) => ({ ...event, key: keyOf(event), name: eventName(event) }));
const groups = [...new Set(events.map((event) => event.ageGroup))];
const genders = Object.keys(GENDERS).filter((id) => events.some((event) => event.gender === id));
// Pruebas distintas para el selector, en el orden del programa.
const eventOptions = [...new Map(events.map((event) => [event.name, { id: event.name, relay: event.relay }])).values()];

const individual = events.filter((event) => !event.relay).flatMap((event) => event.results);
const stats = [
  { value: sessions.length, label: "Jornadas" },
  { value: new Set(events.map((event) => event.number)).size, label: "Pruebas" },
  { value: new Set(individual.map((row) => row.name)).size, label: "Nadadores" },
  { value: new Set(individual.map((row) => row.team).filter((team) => team !== "Sin club")).size, label: "Clubes" },
];

// Búsqueda sin tildes ni mayúsculas y por palabras sueltas, en cualquier orden:
// "munoz" encuentra "Muñoz" y "juan leon" encuentra "Leon, Juan Diego".
const fold = (text) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
const needle = computed(() => fold(query.value).replace(/,/g, " ").trim());
const words = computed(() => needle.value.split(/\s+/).filter(Boolean));
function matches(row) {
  const text = fold(`${row.name ?? ""} ${row.team} ${(row.swimmers ?? []).map((item) => item.name).join(" ")}`);
  return words.value.every((word) => text.includes(word));
}

const filtered = computed(() => events
  .filter((event) => (session.value === "all" || event.session === session.value)
    && (gender.value === "all" || event.gender === gender.value)
    && (group.value === "all" || event.ageGroup === group.value)
    && (eventKey.value === "all" || event.name === eventKey.value))
  .map((event) => ({ event, rows: needle.value ? event.results.filter(matches) : event.results }))
  .filter((item) => item.rows.length));
const rowCount = computed(() => filtered.value.reduce((sum, item) => sum + item.rows.length, 0));
const isFiltered = computed(() => session.value !== "all" || gender.value !== "all" || group.value !== "all"
  || eventKey.value !== "all" || Boolean(needle.value));

watch([session, gender, group, eventKey, needle], () => {
  limit.value = PER_PAGE;
});

function reset() {
  session.value = "all";
  gender.value = "all";
  group.value = "all";
  eventKey.value = "all";
  query.value = "";
}

function toggle(key) {
  expanded.value = expanded.value.includes(key) ? expanded.value.filter((item) => item !== key) : [...expanded.value, key];
}

// Con búsqueda se muestran todas las coincidencias; sin ella, el podio hasta que se abre la prueba.
const isOpen = (item) => Boolean(needle.value) || expanded.value.includes(item.event.key) || item.rows.length <= PODIUM + 1;
const visibleRows = (item) => (isOpen(item) ? item.rows : item.rows.slice(0, PODIUM));

const seconds = (time) => {
  if (!time) return null;
  const [rest, minutes = 0] = time.split(":").reverse();
  return Number(minutes) * 60 + Number(rest);
};
// Diferencia con el primer lugar: "+1.42" o "+1:03.20".
function gap(event, row) {
  const best = seconds(event.results.find((item) => item.place === 1)?.time);
  const mine = seconds(row.time);
  if (best === null || mine === null || row.place === 1 || !row.place) return "";
  const diff = mine - best;
  const minutes = Math.floor(diff / 60);
  const rest = (diff - minutes * 60).toFixed(2);
  return minutes ? `+${minutes}:${rest.padStart(5, "0")}` : `+${rest}`;
}
const surname = (name) => name.split(",")[0];
const given = (name) => name.split(",").slice(1).join(",").trim();
const sessionOf = (event) => sessions.find((item) => item.id === event.session);

function download() {
  const header = ["Jornada", "N° de prueba", "Prueba", "Género", "Categoría", "Puesto", "Nadador o equipo", "Edad", "Club", "Tiempo", "Estado", "Integrantes"];
  const lines = filtered.value.flatMap(({ event, rows }) => rows.map((row) => [
    event.session, event.number, event.name, GENDERS[event.gender], event.ageGroup, row.place ?? "",
    row.name ?? `${row.team} ${row.relayTeam ?? ""}`.trim(), row.age ?? "", row.team, row.time ?? "",
    row.status ? STATUS[row.status] ?? row.status : (row.exhibition ? "Exhibición" : ""),
    (row.swimmers ?? []).map((item) => item.name).join(" / "),
  ]));
  const csv = [header, ...lines].map((line) => line.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(";")).join("\r\n");
  // BOM para que Excel abra las tildes bien.
  const url = URL.createObjectURL(new Blob([String.fromCharCode(0xFEFF) + csv], { type: "text/csv;charset=utf-8" }));
  const link = Object.assign(document.createElement("a"), { href: url, download: `resultados-${props.meet.slug}.csv` });
  link.click();
  URL.revokeObjectURL(url);
}

const pointsByGender = computed(() => ["F", "M"]
  .map((id) => ({ id, label: GENDERS[id], rows: (props.data.points ?? []).filter((row) => row.gender === id) }))
  .filter((item) => item.rows.length));
</script>

<template>
  <section class="meet" aria-labelledby="meet-title">
    <div class="container">
      <div class="meet__head">
        <div>
          <p class="meet__kicker">{{ meet.kicker }}</p>
          <div class="section-title text-left">
            <h2 id="meet-title" class="section-title__title">Resultados <span>oficiales</span></h2>
          </div>
          <ul class="meet__facts">
            <li><span class="fas fa-calendar-alt" aria-hidden="true"></span>{{ meet.dates }}</li>
            <li><span class="fas fa-map-marker-alt" aria-hidden="true"></span>{{ meet.venue }}, {{ meet.city }}</li>
            <li><span class="fas fa-swimming-pool" aria-hidden="true"></span>{{ meet.pool }}</li>
          </ul>
        </div>
        <dl class="meet__stats">
          <div v-for="item in stats" :key="item.label" class="meet__stat">
            <dt>{{ item.label }}</dt>
            <dd>{{ item.value }}</dd>
          </div>
        </dl>
      </div>

      <div class="meet__views" role="group" aria-label="Sección de los resultados">
        <button
          v-for="item in views" :key="item.id" type="button" :class="['meet__view', { 'is-active': view === item.id }]"
          :aria-pressed="view === item.id" @click="view = item.id">
          <span :class="item.icon" aria-hidden="true"></span>{{ item.label }}
        </button>
      </div>

      <!-- Resultados por prueba -->
      <div v-show="view === 'resultados'">
        <div class="meet__sessions" role="group" aria-label="Jornada">
          <button
            type="button" :class="['faq-hub__filter', { 'is-active': session === 'all' }]"
            :aria-pressed="session === 'all'" @click="session = 'all'">
            Todas las jornadas
          </button>
          <button
            v-for="item in sessions" :key="item.id" type="button"
            :class="['faq-hub__filter', { 'is-active': session === item.id }]" :aria-pressed="session === item.id"
            @click="session = item.id">
            {{ item.label }}<span v-if="item.date" class="meet__session-date">{{ item.date }}</span>
          </button>
        </div>

        <form class="records__filters meet__filters" role="search" @submit.prevent>
          <label class="records__field meet__search">
            <span class="records__label">Buscar nadador o club</span>
            <span class="meet__search-box">
              <span class="fas fa-search" aria-hidden="true"></span>
              <input v-model="query" type="search" class="meet__input" placeholder="Ej.: León, Delfines…" autocomplete="off">
            </span>
          </label>
          <label class="records__field">
            <span class="records__label">Prueba</span>
            <select v-model="eventKey" class="ignore records__select">
              <option value="all">Todas las pruebas</option>
              <optgroup label="Individuales">
                <option v-for="item in eventOptions.filter((option) => !option.relay)" :key="item.id" :value="item.id">
                  {{ item.id }}
                </option>
              </optgroup>
              <optgroup label="Relevos">
                <option v-for="item in eventOptions.filter((option) => option.relay)" :key="item.id" :value="item.id">
                  {{ item.id }}
                </option>
              </optgroup>
            </select>
          </label>
          <label class="records__field">
            <span class="records__label">Género</span>
            <select v-model="gender" class="ignore records__select">
              <option value="all">Todos</option>
              <option v-for="id in genders" :key="id" :value="id">{{ GENDERS[id] }}</option>
            </select>
          </label>
          <label class="records__field">
            <span class="records__label">Categoría</span>
            <select v-model="group" class="ignore records__select">
              <option value="all">Todas</option>
              <option v-for="item in groups" :key="item" :value="item">{{ groupLabel(item) }}</option>
            </select>
          </label>
        </form>

        <div class="meet__bar">
          <p class="meet__count" aria-live="polite">
            <strong>{{ rowCount }}</strong> {{ rowCount === 1 ? "resultado" : "resultados" }} en
            <strong>{{ filtered.length }}</strong> {{ filtered.length === 1 ? "prueba" : "pruebas" }}
          </p>
          <div class="records__tools">
            <button v-if="isFiltered" type="button" class="records__tool" @click="reset">
              <span class="fas fa-undo-alt" aria-hidden="true"></span>Quitar filtros
            </button>
            <button v-if="rowCount" type="button" class="records__tool" @click="download">
              <span class="fas fa-download" aria-hidden="true"></span>Descargar (.CSV)
            </button>
          </div>
        </div>

        <article v-for="item in filtered.slice(0, limit)" :key="item.event.key" class="meet-event">
          <header class="meet-event__head">
            <span class="meet-event__number">Prueba {{ item.event.number }}</span>
            <h3 class="meet-event__title">{{ item.event.name }}</h3>
            <p class="meet-event__meta">
              <span>{{ GENDERS[item.event.gender] }}</span>
              <span>{{ groupLabel(item.event.ageGroup) }}</span>
              <span>{{ sessionOf(item.event)?.label }}<template v-if="sessionOf(item.event)?.date"> · {{ sessionOf(item.event).date }}</template></span>
            </p>
          </header>
          <table class="meet-table">
            <thead>
              <tr>
                <th scope="col" class="meet-table__place">Puesto</th>
                <th scope="col">{{ item.event.relay ? "Equipo" : "Nadador" }}</th>
                <th v-if="!item.event.relay" scope="col" class="meet-table__age">Edad</th>
                <th v-if="!item.event.relay" scope="col" class="meet-table__club">Club</th>
                <th scope="col" class="meet-table__time">Tiempo</th>
                <th scope="col" class="meet-table__gap">Diferencia</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, index) in visibleRows(item)" :key="index" :class="{ 'is-out': !row.place }">
                <td class="meet-table__place">
                  <span v-if="row.place" :class="['meet-place', { [`meet-place--${row.place}`]: row.place <= 3 }]">{{ row.place }}</span>
                  <span v-else class="meet-place meet-place--none" aria-label="Sin puesto">–</span>
                </td>
                <td v-if="item.event.relay">
                  <span class="meet-table__name"><strong>{{ row.team }}</strong><template v-if="row.relayTeam"> · Equipo {{ row.relayTeam }}</template></span>
                  <span class="meet-table__swimmers">
                    <span v-for="(swimmer, order) in row.swimmers" :key="order">
                      {{ order + 1 }}. {{ swimmer.name }}<template v-if="swimmer.age"> ({{ swimmer.age }})</template>
                    </span>
                  </span>
                </td>
                <td v-else>
                  <span class="meet-table__name"><strong>{{ surname(row.name) }}</strong>, {{ given(row.name) }}</span>
                  <span class="meet-table__sub">{{ row.age }} años · {{ row.team }}</span>
                </td>
                <td v-if="!item.event.relay" class="meet-table__age">{{ row.age }}</td>
                <td v-if="!item.event.relay" class="meet-table__club">{{ row.team }}</td>
                <td class="meet-table__time">
                  <template v-if="row.time">{{ row.time }}</template>
                  <span v-if="row.status" class="meet-table__status">{{ STATUS[row.status] ?? row.status }}</span>
                  <span v-else-if="row.exhibition" class="meet-table__status">Exhibición</span>
                </td>
                <td class="meet-table__gap">{{ gap(item.event, row) }}</td>
              </tr>
            </tbody>
          </table>
          <button
            v-if="!needle && item.rows.length > PODIUM + 1" type="button" class="meet-event__more"
            :aria-expanded="expanded.includes(item.event.key)" @click="toggle(item.event.key)">
            <template v-if="expanded.includes(item.event.key)">
              Ver solo el podio<span class="fas fa-chevron-up" aria-hidden="true"></span>
            </template>
            <template v-else>
              Ver los {{ item.rows.length }} resultados<span class="fas fa-chevron-down" aria-hidden="true"></span>
            </template>
          </button>
        </article>

        <p v-if="!filtered.length" class="records__empty">
          No hay resultados con estos filtros.
          <button type="button" class="meet__inline-btn" @click="reset">Quitar filtros</button>
        </p>
        <div v-if="filtered.length > limit" class="meet__more">
          <button type="button" class="thm-btn" @click="limit += PER_PAGE">
            Ver más pruebas ({{ filtered.length - limit }} restantes)<span class="far fa-chevron-down"></span>
          </button>
        </div>
      </div>

      <!-- Medallero -->
      <div v-if="view === 'medallero'" class="meet-panel">
        <h3 class="meet-panel__title">Medallero por clubes</h3>
        <p class="meet-panel__text">Medallero oficial de la competencia, varones y mujeres combinados.</p>
        <table class="meet-table meet-table--medals">
          <thead>
            <tr>
              <th scope="col" class="meet-table__place">Puesto</th>
              <th scope="col">Club</th>
              <th scope="col" class="meet-table__medal"><span class="meet-medal meet-medal--1" aria-hidden="true"></span>Oro</th>
              <th scope="col" class="meet-table__medal"><span class="meet-medal meet-medal--2" aria-hidden="true"></span>Plata</th>
              <th scope="col" class="meet-table__medal"><span class="meet-medal meet-medal--3" aria-hidden="true"></span>Bronce</th>
              <th scope="col" class="meet-table__medal">Total</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in data.medals" :key="row.rank">
              <td class="meet-table__place">
                <span :class="['meet-place', { [`meet-place--${row.rank}`]: row.rank <= 3 }]">{{ row.rank }}</span>
              </td>
              <td><span class="meet-table__name"><strong>{{ row.team }}{{ row.truncated ? "…" : "" }}</strong></span></td>
              <td class="meet-table__medal">{{ row.gold }}</td>
              <td class="meet-table__medal">{{ row.silver }}</td>
              <td class="meet-table__medal">{{ row.bronze }}</td>
              <td class="meet-table__medal meet-table__total">{{ row.total }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Marca técnica -->
      <div v-if="view === 'marca'" class="meet-panel">
        <h3 class="meet-panel__title">Mejor marca técnica</h3>
        <p class="meet-panel__text">La marca con más puntos World Aquatics de cada categoría.</p>
        <div v-for="block in pointsByGender" :key="block.id" class="meet-points">
          <h4 class="meet-points__title">{{ block.label }}</h4>
          <ul class="meet-points__list">
            <li v-for="row in block.rows" :key="row.name + row.ageGroup" class="meet-points__card">
              <span class="meet-points__group">{{ groupLabel(row.ageGroup) }}</span>
              <span class="meet-points__name"><strong>{{ surname(row.name) }}</strong>, {{ given(row.name) }}</span>
              <span class="meet-points__club">{{ row.age }} años · {{ row.team ?? row.teamCode }}</span>
              <span class="meet-points__event">{{ row.distance }} m {{ row.stroke }} · <strong>{{ row.time }}</strong></span>
              <span class="meet-points__score"><strong>{{ row.points }}</strong> puntos</span>
            </li>
          </ul>
        </div>
      </div>

      <!-- PDF originales -->
      <div v-if="view === 'documentos'" class="meet-panel">
        <h3 class="meet-panel__title">PDF originales</h3>
        <p class="meet-panel__text">Los documentos tal como se publicaron al cierre de cada jornada.</p>
        <ul class="meet-docs">
          <li v-for="doc in meet.docs" :key="doc.file">
            <a :href="doc.file" target="_blank" rel="noopener" class="meet-docs__link">
              <span class="fas fa-file-pdf" aria-hidden="true"></span>
              <span class="meet-docs__label">{{ doc.label }}</span>
              <span class="meet-docs__action">Abrir<span class="far fa-chevron-right" aria-hidden="true"></span></span>
            </a>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>
