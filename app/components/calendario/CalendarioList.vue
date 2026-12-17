<script setup>
import events, { circuits } from "~/data/events.js";

// Calendario (/calendario): años y chips de circuito arriba y las tarjetas
// EventCard en grilla. El año y el chip activos viven en la URL
// (?anio=<año>&circuito=<slug>) para poder compartirlos o enlazarlos; sin
// anio se ve el año actual y sin circuito, el calendario completo de ese año.
// Orden: los eventos en vivo primero y después del más reciente al más
// antiguo. Las tarjetas se van sumando con scroll infinito (STEP por tanda)
// y abajo va el conteo.
const STEP = 9;
const MONTHS = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
const sortKey = (event) => `${event.date.slice(-4)}-${String(MONTHS.indexOf(event.month) + 1).padStart(2, "0")}-${event.day.padStart(2, "0")}`;
const items = [...events].sort((a, b) => Number(!!b.live) - Number(!!a.live) || sortKey(b).localeCompare(sortKey(a)));

const route = useRoute();

// Años: los que tienen eventos más el actual, del más nuevo al más antiguo.
// El año actual sale del servidor (useState) para que coincida al hidratar.
const currentYear = useState("calendar-year", () => new Date().getFullYear());
const yearOf = (event) => Number(event.date.slice(-4));
const years = computed(() => [...new Set([currentYear.value, ...items.map(yearOf)])].sort((a, b) => b - a));
const year = computed(() => {
  const asked = Number(route.query.anio);
  return years.value.includes(asked) ? asked : currentYear.value;
});
// Enlace con el año y el circuito; el año actual no se escribe en la URL.
const link = ({ anio = year.value, circuito = active.value?.slug } = {}) => ({
  path: "/calendario",
  query: { ...(anio !== currentYear.value && { anio }), ...(circuito && { circuito }) },
});

const ofYear = computed(() => items.filter((event) => yearOf(event) === year.value));
const active = computed(() => circuits.find((circuit) => circuit.slug === route.query.circuito) ?? null);
const countOf = (slug) => ofYear.value.filter((event) => event.circuit === slug).length;
const filtered = computed(() => (active.value ? ofYear.value.filter((event) => event.circuit === active.value.slug) : ofYear.value));

const { visible, hasMore } = useInfiniteList(filtered, { step: STEP });
</script>

<template>
  <section class="event-hub calendar-hub" aria-labelledby="calendar-hub-title">
    <div class="container">
      <div class="calendar-hub__head">
        <div class="calendar-hub__top">
          <div class="section-title text-left sec-title-animation animation-style2">
            <h2 id="calendar-hub-title" v-title-animation class="section-title__title title-animation">Calendario <span>FENA</span></h2>
          </div>
          <nav class="calendar-hub__years" aria-label="Filtrar por año">
            <NuxtLink
              v-for="option in years" :key="option" :to="link({ anio: option })"
              :class="['calendar-hub__year', { 'is-active': option === year }]"
              :aria-current="option === year ? 'page' : undefined">
              {{ option }}
            </NuxtLink>
          </nav>
        </div>
        <nav class="faq-hub__filters calendar-hub__chips" aria-label="Filtrar por circuito">
          <NuxtLink
            :to="link({ circuito: null })" :class="['faq-hub__filter', { 'is-active': !active }]"
            :aria-current="!active ? 'page' : undefined">
            <span class="fas fa-calendar-alt" aria-hidden="true"></span>Calendario completo
            <span class="faq-hub__filter-count">{{ ofYear.length }}</span>
          </NuxtLink>
          <NuxtLink
            v-for="circuit in circuits" :key="circuit.slug"
            :to="link({ circuito: circuit.slug })"
            :class="['faq-hub__filter', { 'is-active': active?.slug === circuit.slug }]"
            :aria-current="active?.slug === circuit.slug ? 'page' : undefined">
            <span :class="circuit.icon" aria-hidden="true"></span>{{ circuit.label }}
            <span class="faq-hub__filter-count">{{ countOf(circuit.slug) }}</span>
          </NuxtLink>
        </nav>
      </div>

      <div class="calendar-list">
        <ul v-if="filtered.length" class="home-modalidades__list">
          <li v-for="event in visible" :key="event.slug">
            <EventCard :event="event" />
          </li>
        </ul>
        <div v-else class="calendar-empty">
          <p v-if="year < currentYear">
            No hubo eventos<template v-if="active"> de <strong>{{ active.label }}</strong></template> en {{ year }}.
          </p>
          <p v-else-if="active">Pronto publicaremos las fechas de <strong>{{ active.label }}</strong> en {{ year }}.</p>
          <p v-else>Pronto publicaremos las fechas de <strong>{{ year }}</strong>.</p>
          <NuxtLink v-if="active && ofYear.length" :to="link({ circuito: null })" class="thm-btn">
            Ver calendario completo<span class="far fa-chevron-right"></span>
          </NuxtLink>
        </div>

        <div v-if="hasMore" ref="sentinel" class="infinite-sentinel" aria-hidden="true"></div>
        <p v-if="filtered.length" class="calendar-list__count" aria-live="polite">
          Mostrando {{ visible.length }} de {{ filtered.length }} eventos
        </p>
      </div>
    </div>
  </section>
</template>
