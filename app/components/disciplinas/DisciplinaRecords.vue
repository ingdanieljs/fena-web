<script setup>
import data from "~/data/natacion-records.json";

// Récords nacionales de natación (solo en /disciplinas/natacion). Los datos
// salen de los Excel de FENA con scripts/records-xlsx-to-json.py.
// Filtros: género, prueba y piscina; la categoría se elige con los banners
// (Absoluto, 13-14, 15-17, Master) y, en Master, con el grupo de edad.
// Arriba va el récord de la prueba elegida y abajo todas las pruebas de esa
// combinación: al tocar una tarjeta, esa prueba pasa al banner.
const GENDERS = [
  { id: "hombres", label: "Hombres", adjective: "Masculino" },
  { id: "mujeres", label: "Mujeres", adjective: "Femenino" },
  { id: "mixto", label: "Mixto", adjective: "Mixto" },
];
const POOLS = [
  { id: "LCM", label: "50 m (LCM)", long: "Piscina de 50 metros (LCM)" },
  { id: "SCM", label: "25 m (SCM)", long: "Piscina de 25 metros (SCM)" },
];
// Fotos del banco sin rostros en primer plano (decoran el banner).
const CATEGORIES = [
  { id: "absoluto", label: "Absoluto", image: "/assets/images/img_bank/img_10.webp" },
  { id: "13-14", label: "13 – 14 años", image: "/assets/images/img_bank/img_35.webp" },
  { id: "15-17", label: "15 – 17 años", image: "/assets/images/img_bank/img_34.webp" },
  { id: "master", label: "Master", image: "/assets/images/img_bank/img_33.webp" },
];
const DEFAULTS = { gender: "hombres", event: "50-libre", pool: "LCM", category: "absoluto" };

// Al entrar se destaca un récord al azar (para que varíe quién aparece):
// uno individual y Absoluto, de hombres o mujeres y de cualquier piscina. Se
// sortea en el navegador al montar; el HTML pre-generado lleva DEFAULTS.
const randomStart = () => {
  const candidates = data.records.filter((record) => record.category === "absoluto" && record.name
    && GENDERS.some((item) => item.id === record.gender && item.id !== "mixto"));
  const pick = candidates[Math.floor(Math.random() * candidates.length)];
  return pick ? { gender: pick.gender, event: pick.event, pool: pick.pool, category: "absoluto" } : DEFAULTS;
};
let start = DEFAULTS;

const gender = ref(DEFAULTS.gender);
const eventId = ref(DEFAULTS.event);
const pool = ref(DEFAULTS.pool);
const category = ref(DEFAULTS.category);
const ageGroup = ref(null);

const genderInfo = computed(() => GENDERS.find((item) => item.id === gender.value));
const poolInfo = computed(() => POOLS.find((item) => item.id === pool.value));

// Pruebas con algún récord para el género (Mixto solo tiene relevos).
const genderEvents = computed(() => {
  const ids = new Set(data.records.filter((record) => record.gender === gender.value).map((record) => record.event));
  return data.events.filter((event) => ids.has(event.id));
});
const event = computed(() => genderEvents.value.find((item) => item.id === eventId.value) ?? genderEvents.value[0]);
watch(genderEvents, (list) => {
  if (!list.some((item) => item.id === eventId.value)) eventId.value = list[0].id;
});

const eventLabel = (item) => (item.relay ? `Relevo ${item.name} · ${item.scope}` : item.name);

// Master: grupos de edad con récords para el género y la piscina. Los relevos
// usan la suma de edades (100-119…), las pruebas individuales 25-29, 30-34…
const masterRecords = computed(() => (category.value !== "master" ? [] : data.records.filter((record) =>
  record.category === "master" && record.gender === gender.value && record.pool === pool.value
  && record.event.startsWith("4x") === event.value.relay)));
const ageGroups = computed(() =>
  [...new Set(masterRecords.value.map((record) => record.ageGroup))].sort((a, b) => parseInt(a) - parseInt(b)));
watch(ageGroups, (list) => {
  if (list.includes(ageGroup.value)) return;
  const withEvent = masterRecords.value.find((record) => record.event === eventId.value);
  ageGroup.value = withEvent?.ageGroup ?? list[0] ?? null;
});

const categoryLabel = computed(() => (category.value === "master"
  ? `Master ${(ageGroup.value ?? "").replace("-", "–")}`.trim()
  : CATEGORIES.find((item) => item.id === category.value).label));

// Récords de la combinación elegida, agrupados por prueba (más de uno = récord igualado).
const matches = (record, poolId) => record.gender === gender.value && record.pool === poolId
  && record.category === category.value && (category.value !== "master" || record.ageGroup === ageGroup.value);
const cards = computed(() => genderEvents.value
  .map((item) => ({ event: item, records: data.records.filter((record) => record.event === item.id && matches(record, pool.value)) }))
  .filter((card) => card.records.length));
const current = computed(() => cards.value.find((card) => card.event.id === event.value.id)?.records ?? []);
const record = computed(() => current.value[0]);
const otherPool = computed(() => POOLS.find((item) => item.id !== pool.value));
const inOtherPool = computed(() => !record.value
  && data.records.some((item) => item.event === event.value.id && matches(item, otherPool.value.id)));

// Helpers compartidos con el modal de histórico (app/utils/records.js).
const holder = recordHolder;
const initials = recordInitials;
const formatDate = formatRecordDate;

// Modal con el histórico del récord del banner (sello RÉCORD NACIONAL).
const historyOpen = ref(false);

const heading = ref(null);
const selectEvent = (id) => {
  eventId.value = id;
  heading.value?.scrollIntoView({ behavior: "smooth", block: "start" });
};
// Aplica una selección completa (sorteo inicial o "Restablecer filtros").
const apply = (selection) => {
  gender.value = selection.gender;
  eventId.value = selection.event;
  pool.value = selection.pool;
  category.value = selection.category;
};
// "Restablecer filtros" vuelve al récord sorteado al entrar.
const reset = () => apply(start);
onMounted(() => {
  start = randomStart();
  apply(start);
});

// Descarga la tabla visible como CSV (separador ";" y BOM para que Excel lo abra bien).
const download = () => {
  const rows = [["Prueba", "Categoría", "Piscina", "Tiempo", "Titular", "Club", "Fecha", "Sede"]];
  cards.value.forEach((card) => card.records.forEach((item) => rows.push([
    eventLabel(card.event), categoryLabel.value, poolInfo.value.long, item.time,
    item.swimmers ? item.swimmers.join(" / ") : item.name, item.club ?? "", formatDate(item.date), item.place ?? "",
  ])));
  const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, "\"\"")}"`).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob([String.fromCharCode(0xFEFF) + csv], { type: "text/csv;charset=utf-8" }));
  const name = [gender.value, category.value, category.value === "master" && ageGroup.value, pool.value.toLowerCase()];
  Object.assign(document.createElement("a"), { href: url, download: `records-fena-${name.filter(Boolean).join("-")}.csv` }).click();
  URL.revokeObjectURL(url);
};

// Imprime solo esta sección: la clase en <html> activa el CSS de impresión
// y se quita al cerrar el diálogo de impresión.
const print = () => {
  document.documentElement.classList.add("print-records");
  window.print();
};
useEventListener("afterprint", () => document.documentElement.classList.remove("print-records"));
</script>

<template>
  <section id="records" class="records" aria-labelledby="records-title">
    <div class="container">
      <div class="records__head">
        <div class="section-title text-left">
          <h2 id="records-title" class="section-title__title">Récords <span>nacionales</span></h2>
        </div>
        <p class="discipline-events__intro">
          Las mejores marcas del Ecuador por prueba, categoría y piscina, en pruebas individuales y relevos.
        </p>
      </div>

      <form class="records__filters" @submit.prevent>
        <label class="records__field">
          <span class="records__label">Género</span>
          <select v-model="gender" class="ignore records__select">
            <option v-for="item in GENDERS" :key="item.id" :value="item.id">{{ item.label }}</option>
          </select>
        </label>
        <label class="records__field">
          <span class="records__label">Prueba</span>
          <select v-model="eventId" class="ignore records__select">
            <optgroup v-if="genderEvents.some((item) => !item.relay)" label="Individuales">
              <option v-for="item in genderEvents.filter((option) => !option.relay)" :key="item.id" :value="item.id">
                {{ item.name }}
              </option>
            </optgroup>
            <optgroup label="Relevos">
              <option v-for="item in genderEvents.filter((option) => option.relay)" :key="item.id" :value="item.id">
                {{ item.name }} · {{ item.scope }}
              </option>
            </optgroup>
          </select>
        </label>
        <label class="records__field">
          <span class="records__label">Piscina</span>
          <select v-model="pool" class="ignore records__select">
            <option v-for="item in POOLS" :key="item.id" :value="item.id">{{ item.label }}</option>
          </select>
        </label>
        <button type="button" class="records__reset" @click="reset">
          <span class="fas fa-undo-alt" aria-hidden="true"></span>Restablecer filtros
        </button>
      </form>

      <div ref="heading" class="records__heading">
        <span class="records__heading-icon" aria-hidden="true">
          <span :class="event.relay ? 'fas fa-users' : 'fas fa-swimmer'"></span>
        </span>
        <div>
          <h3 class="records__heading-title">Récord Nacional – {{ eventLabel(event) }}</h3>
          <p class="records__heading-sub">{{ genderInfo.label }} – {{ categoryLabel }} – {{ poolInfo.long }}</p>
        </div>
      </div>

      <div aria-live="polite">
        <div v-if="record" class="records__hero">
          <span class="records__hero-avatar" aria-hidden="true">
            <span v-if="record.swimmers" class="fas fa-users"></span>
            <template v-else>{{ initials(record.name) }}</template>
          </span>
          <div class="records__hero-main">
            <p class="records__hero-name">
              {{ holder(record) }}
              <span v-if="!record.swimmers && record.club" class="records__hero-club">{{ record.club }}</span>
            </p>
            <p v-if="record.swimmers" class="records__hero-swimmers">{{ record.swimmers.join(" · ") }}</p>
            <dl class="records__hero-stats">
              <div class="records__hero-stat records__hero-stat--time">
                <dt>Tiempo</dt>
                <dd>{{ record.time }}</dd>
              </div>
              <div class="records__hero-stat">
                <dt>Fecha</dt>
                <dd>{{ formatDate(record.date) || "Sin registro" }}</dd>
              </div>
              <div class="records__hero-stat">
                <dt>Sede</dt>
                <dd>{{ record.place ?? "Sin registro" }}</dd>
              </div>
            </dl>
          </div>
          <button
            type="button" class="records__hero-badge" aria-haspopup="dialog"
            :aria-label="`Ver histórico del récord nacional de ${eventLabel(event)}`" @click="historyOpen = true">
            <span class="fas fa-award" aria-hidden="true"></span>
            <span>Récord<br>Nacional</span>
            <span class="records__hero-badge-hint">Ver histórico<span class="fas fa-history" aria-hidden="true"></span></span>
          </button>
        </div>
        <div v-else class="records__hero records__hero--empty">
          <p>
            No hay récord registrado de {{ eventLabel(event) }} para {{ genderInfo.label }} · {{ categoryLabel }}
            en piscina de {{ poolInfo.label }}.
          </p>
          <button v-if="inOtherPool" type="button" class="thm-btn" @click="pool = otherPool.id">
            Ver en piscina de {{ otherPool.label }}<span class="far fa-chevron-right"></span>
          </button>
        </div>
        <p v-for="tie in current.slice(1)" :key="tie.date + holder(tie)" class="records__tie">
          <span class="fas fa-equals" aria-hidden="true"></span>
          Récord igualado ({{ tie.time }}): {{ tie.swimmers ? tie.swimmers.join(" · ") : tie.name }}
          <template v-if="tie.date || tie.place"> — {{ [formatDate(tie.date), tie.place].filter(Boolean).join(", ") }}</template>
        </p>
      </div>

      <DisciplinaRecordHistory
        v-if="record" v-model:open="historyOpen" :event="event" :records="current"
        :gender="gender" :category="category" :age-group="ageGroup" :pool="pool"
        :title="`Récord Nacional – ${eventLabel(event)}`"
        :subtitle="`${genderInfo.label} – ${categoryLabel} – ${poolInfo.long}`" />

      <div class="records__tabs" role="group" aria-label="Categoría">
        <button
          v-for="item in CATEGORIES" :key="item.id" type="button"
          :class="['records__tab', { 'is-active': category === item.id }]" :aria-pressed="category === item.id"
          :style="{ '--records-tab-image': `url(${item.image})` }" @click="category = item.id">
          <span class="records__tab-icon fas fa-swimmer" aria-hidden="true"></span>
          <span class="records__tab-text">
            <span>Récords Nacionales</span>
            <strong>{{ item.label }}</strong>
          </span>
        </button>
      </div>

      <div v-if="category === 'master' && ageGroups.length" class="records__ages" role="group" :aria-label="event.relay ? 'Suma de edades del relevo' : 'Grupo de edad'">
        <span class="records__ages-label">{{ event.relay ? "Suma de edades" : "Grupo de edad" }}</span>
        <button
          v-for="group in ageGroups" :key="group" type="button"
          :class="['faq-hub__filter', { 'is-active': ageGroup === group }]" :aria-pressed="ageGroup === group"
          @click="ageGroup = group">
          {{ group.replace("-", "–") }}
        </button>
      </div>

      <div class="records__list-head">
        <h3 class="records__list-title">Récords Nacionales – {{ genderInfo.adjective }} ({{ categoryLabel }})</h3>
        <div v-if="cards.length" class="records__tools">
          <button type="button" class="records__tool" @click="download">
            <span class="fas fa-download" aria-hidden="true"></span>Descargar récords (.CSV)
          </button>
          <button type="button" class="records__tool" @click="print">
            <span class="fas fa-print" aria-hidden="true"></span>Imprimir
          </button>
        </div>
      </div>

      <ul v-if="cards.length" class="records__grid">
        <li v-for="card in cards" :key="card.event.id">
          <button
            type="button" :class="['records__card', { 'is-active': card.event.id === event.id }]"
            :aria-pressed="card.event.id === event.id" @click="selectEvent(card.event.id)">
            <span class="records__card-event">{{ card.event.name }}</span>
            <span class="records__card-category">{{ card.event.relay ? card.event.scope : categoryLabel }}</span>
            <span class="records__card-avatar" aria-hidden="true">
              <span v-if="card.event.relay" class="fas fa-users"></span>
              <template v-else>{{ initials(card.records[0].name) }}</template>
            </span>
            <span class="records__card-name">{{ holder(card.records[0]) }}</span>
            <span class="records__card-time">{{ card.records[0].time }}</span>
            <span class="records__card-date">{{ formatDate(card.records[0].date) || "Sin fecha" }}</span>
          </button>
        </li>
      </ul>
      <p v-else class="records__empty">
        No hay récords registrados para {{ genderInfo.label }} · {{ categoryLabel }} en piscina de {{ poolInfo.label }}.
      </p>
    </div>
  </section>
</template>
