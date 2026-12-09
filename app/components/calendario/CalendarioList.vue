<script setup>
import events, { circuits } from "~/data/events.js";

// Calendario (/calendario): chips de circuito arriba y las tarjetas EventCard
// en grilla. El chip activo vive en la URL (?circuito=<slug>) para poder
// compartirlo o enlazarlo; sin él se ve el calendario completo.
// Orden: los eventos en vivo primero y después del más reciente al más
// antiguo. Abajo, el conteo y la paginación (PER_PAGE eventos por página).
const PER_PAGE = 9;
const MONTHS = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
const sortKey = (event) => `${event.date.slice(-4)}-${String(MONTHS.indexOf(event.month) + 1).padStart(2, "0")}-${event.day.padStart(2, "0")}`;
const items = [...events].sort((a, b) => Number(!!b.live) - Number(!!a.live) || sortKey(b).localeCompare(sortKey(a)));

const route = useRoute();
const active = computed(() => circuits.find((circuit) => circuit.slug === route.query.circuito) ?? null);
const countOf = (slug) => items.filter((event) => event.circuit === slug).length;
const filtered = computed(() => (active.value ? items.filter((event) => event.circuit === active.value.slug) : items));

const page = ref(1);
const pages = computed(() => Math.max(1, Math.ceil(filtered.value.length / PER_PAGE)));
const visible = computed(() => filtered.value.slice((page.value - 1) * PER_PAGE, page.value * PER_PAGE));
const range = computed(() => {
  if (!filtered.value.length) return "0";
  const first = (page.value - 1) * PER_PAGE + 1;
  const last = first + visible.value.length - 1;
  return first === last ? `${first}` : `${first}–${last}`;
});
watch(active, () => { page.value = 1; });

const list = ref(null);
const goTo = (target) => {
  if (target < 1 || target > pages.value || target === page.value) return;
  page.value = target;
  list.value?.scrollIntoView({ behavior: "smooth", block: "start" });
};
</script>

<template>
  <section class="event-hub calendar-hub" aria-labelledby="calendar-hub-title">
    <div class="container">
      <div class="calendar-hub__head">
        <div class="section-title text-left sec-title-animation animation-style2">
          <h2 id="calendar-hub-title" class="section-title__title title-animation">Calendario <span>FENA</span></h2>
        </div>
        <nav class="faq-hub__filters calendar-hub__chips" aria-label="Filtrar por circuito">
          <NuxtLink
            to="/calendario" :class="['faq-hub__filter', { 'is-active': !active }]"
            :aria-current="!active ? 'page' : undefined">
            <span class="fas fa-calendar-alt" aria-hidden="true"></span>Calendario completo
            <span class="faq-hub__filter-count">{{ items.length }}</span>
          </NuxtLink>
          <NuxtLink
            v-for="circuit in circuits" :key="circuit.slug"
            :to="{ path: '/calendario', query: { circuito: circuit.slug } }"
            :class="['faq-hub__filter', { 'is-active': active?.slug === circuit.slug }]"
            :aria-current="active?.slug === circuit.slug ? 'page' : undefined">
            <span :class="circuit.icon" aria-hidden="true"></span>{{ circuit.label }}
            <span class="faq-hub__filter-count">{{ countOf(circuit.slug) }}</span>
          </NuxtLink>
        </nav>
      </div>

      <div ref="list" class="calendar-list">
        <ul v-if="filtered.length" class="home-modalidades__list">
          <li v-for="event in visible" :key="event.slug">
            <EventCard :event="event" />
          </li>
        </ul>
        <div v-else class="calendar-empty">
          <p>Pronto publicaremos las fechas de <strong>{{ active.label }}</strong>.</p>
          <NuxtLink to="/calendario" class="thm-btn">
            Ver calendario completo<span class="far fa-chevron-right"></span>
          </NuxtLink>
        </div>

        <nav v-if="filtered.length" class="calendar-pager" aria-label="Paginación del calendario">
          <p class="calendar-pager__text" aria-live="polite">Mostrando {{ range }} de {{ filtered.length }} eventos</p>
          <ul v-if="pages > 1" class="calendar-pager__list list-unstyled">
            <li>
              <button
                type="button" class="calendar-pager__btn" aria-label="Página anterior"
                :disabled="page === 1" @click="goTo(page - 1)">
                <i class="fas fa-angle-left" aria-hidden="true"></i>
              </button>
            </li>
            <li v-for="number in pages" :key="number">
              <button
                type="button" :class="['calendar-pager__btn', { 'is-active': number === page }]"
                :aria-current="number === page ? 'page' : undefined" @click="goTo(number)">
                {{ number }}
              </button>
            </li>
            <li>
              <button
                type="button" class="calendar-pager__btn" aria-label="Página siguiente"
                :disabled="page === pages" @click="goTo(page + 1)">
                <i class="fas fa-angle-right" aria-hidden="true"></i>
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  </section>
</template>
