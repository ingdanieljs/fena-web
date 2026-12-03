<script setup>
import resultados from "~/data/resultados.js";

// Histórico de resultados de un nadador: resumen (pruebas, medallas, mejor
// puesto) y todas sus pruebas, de la más reciente a la más antigua, paginadas.
// Cada fila dice en qué competencia fue y enlaza a sus resultados completos.
// Si nadó la misma prueba (y piscina) más de una vez, su mejor tiempo se marca.
// entries: [{ meet, date, number, event, course, place, time?, status?, tie? }]
const props = defineProps({
  entries: { type: Array, required: true },
  club: { type: Object, required: true },
});

const PER_PAGE = 10;
const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const MEDAL_NAMES = ["oro", "plata", "bronce"];

const page = ref(1);
const list = ref(null);

const meets = Object.fromEntries(resultados.map((meet) => [meet.slug, meet]));

// "2026-05-27" → "27 may 2026", sin pasar por Date (zona horaria).
const formatDate = (iso) => {
  if (!iso) return "";
  const [year, month, day] = iso.split("-").map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
};
const formatCourse = (course) => course.replace(/(\d)m$/, "$1 m");

// "1:02.35" → 62.35 segundos.
const seconds = (time) => time.split(":").reduce((total, part) => total * 60 + Number(part), 0);

// Identifica una fila: competencia, jornada y número de prueba.
const rowKey = (entry) => `${entry.meet}|${entry.date}|${entry.number}`;

const swum = computed(() => props.entries.filter((entry) => entry.time));

const bestKeys = computed(() => {
  const groups = new Map();
  for (const entry of swum.value) {
    const key = `${entry.event}|${entry.course}`;
    groups.set(key, [...(groups.get(key) ?? []), entry]);
  }
  const best = new Set();
  for (const group of groups.values()) {
    if (group.length < 2) continue;
    const fastest = group.reduce((a, b) => (seconds(b.time) < seconds(a.time) ? b : a));
    best.add(rowKey(fastest));
  }
  return best;
});

const history = computed(() =>
  [...props.entries].sort((a, b) => (b.date ?? "").localeCompare(a.date ?? "") || a.number - b.number),
);
const visible = computed(() => history.value.slice((page.value - 1) * PER_PAGE, page.value * PER_PAGE));

const medals = computed(() =>
  [1, 2, 3].map((place) => swum.value.filter((entry) => entry.place === place).length),
);
const best = computed(() => {
  const places = swum.value.map((entry) => entry.place).filter(Boolean);
  return places.length ? `${Math.min(...places)}.º` : "–";
});
const stats = computed(() => [
  { label: "Pruebas", value: props.entries.length },
  { label: "Completadas", value: swum.value.length },
  { label: "Medallas", value: medals.value.reduce((sum, count) => sum + count, 0) },
  { label: "Mejor puesto", value: best.value },
]);

watch(page, () => scrollToTop(list));
</script>

<template>
  <section class="athlete-results" aria-labelledby="athlete-results-title">
    <div class="container">
      <div class="athlete-results__head">
        <h3 id="athlete-results-title" class="athlete-career__title">Resultados en competencias</h3>
        <NuxtLink :to="`/atletas/clubes/${club.slug}`" class="athlete-results__back">
          <span class="fas fa-arrow-left" aria-hidden="true"></span> Atletas de {{ club.name }}
        </NuxtLink>
      </div>

      <template v-if="entries.length">
        <dl class="athlete-results__stats">
          <div v-for="item in stats" :key="item.label" class="athlete-results__stat">
            <dt>{{ item.label }}</dt>
            <dd>{{ item.value }}</dd>
          </div>
          <div v-if="medals.some(Boolean)" class="athlete-results__stat athlete-results__stat--medals">
            <dt>Medallero</dt>
            <dd>
              <template v-for="(count, index) in medals" :key="index">
                <span v-if="count" class="athlete-results__medal">
                  <span :class="['meet-medal', `meet-medal--${index + 1}`]" aria-hidden="true"></span>{{ count }} {{ MEDAL_NAMES[index] }}
                </span>
              </template>
            </dd>
          </div>
        </dl>

        <div ref="list" class="athlete-results__panel">
          <table class="meet-table athlete-results__table">
            <thead>
              <tr>
                <th scope="col">Prueba</th>
                <th scope="col" class="meet-table__place">Puesto</th>
                <th scope="col" class="meet-table__time">Tiempo</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="entry in visible" :key="rowKey(entry)" :class="{ 'is-out': !entry.place }">
                <td>
                  <span class="meet-table__name"><strong>{{ entry.event }}</strong></span>
                  <span class="athlete-results__event-sub">
                    <NuxtLink v-if="meets[entry.meet]" :to="`/resultados/${entry.meet}`" class="athlete-results__meet-link">
                      {{ meets[entry.meet].title }}
                    </NuxtLink>
                    <span v-if="entry.date"> · {{ formatDate(entry.date) }}</span>
                    · Piscina de {{ formatCourse(entry.course) }}
                  </span>
                </td>
                <td class="meet-table__place">
                  <span
                    v-if="entry.place" :class="['meet-place', { [`meet-place--${entry.place}`]: entry.place <= 3 }]"
                    :title="entry.tie ? 'Empate' : undefined">{{ entry.place }}</span>
                  <span v-else class="meet-place meet-place--none" aria-label="Sin puesto">–</span>
                </td>
                <td class="meet-table__time">
                  <template v-if="entry.time">{{ entry.time }}</template>
                  <span v-if="entry.status" class="meet-table__status">{{ RESULT_STATUS[entry.status] ?? entry.status }}</span>
                  <span v-if="bestKeys.has(rowKey(entry))" class="athlete-results__best">Mejor tiempo</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <AppPagination v-model="page" :total="history.length" :per-page="PER_PAGE" label="Páginas de resultados" />
      </template>
      <p v-else class="directory__empty">Aún no hay resultados publicados de este atleta.</p>
    </div>
  </section>
</template>
