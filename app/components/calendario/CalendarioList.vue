<script setup>
import events from "~/data/events.js";

// Listado del calendario con el estilo de la plantilla (.course-list), alimentado
// por data/events.js. Cada evento enlaza a su detalle (/eventos/[slug]).
// Filtros por modalidad, tipo de evento y año: sin selección se muestran todos.
// Abajo, el conteo y la paginación (PER_PAGE eventos por página).
// Orden: de la competencia más reciente a la más antigua.
const PER_PAGE = 4;
const MONTHS = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
const sortKey = (event) => `${event.year}-${String(MONTHS.indexOf(event.month) + 1).padStart(2, "0")}-${event.day.padStart(2, "0")}`;
const items = events
  .map((event) => ({ ...event, year: event.date.slice(-4) }))
  .sort((a, b) => sortKey(b).localeCompare(sortKey(a)));
const unique = (key) => [...new Set(items.map((event) => event[key]))];

const groups = [
  { key: "discipline", title: "Modalidades", options: unique("discipline") },
  { key: "category", title: "Tipo de evento", options: unique("category") },
  { key: "year", title: "Año", options: unique("year").sort() },
];
const countBy = (key, value) => items.filter((event) => event[key] === value).length;

const selected = reactive({ discipline: [], category: [], year: [] });
const hasFilters = computed(() => groups.some(({ key }) => selected[key].length));
const toggle = (key, value) => {
  const index = selected[key].indexOf(value);
  if (index === -1) selected[key].push(value);
  else selected[key].splice(index, 1);
};
const resetFilters = () => groups.forEach(({ key }) => { selected[key] = []; });

const filtered = computed(() => items.filter((event) =>
  groups.every(({ key }) => !selected[key].length || selected[key].includes(event[key]))));

const page = ref(1);
const pages = computed(() => Math.max(1, Math.ceil(filtered.value.length / PER_PAGE)));
const visible = computed(() => filtered.value.slice((page.value - 1) * PER_PAGE, page.value * PER_PAGE));
const range = computed(() => {
  if (!filtered.value.length) return "0";
  const first = (page.value - 1) * PER_PAGE + 1;
  const last = first + visible.value.length - 1;
  return first === last ? `${first}` : `${first}–${last}`;
});
watch(filtered, () => { page.value = 1; });

const list = ref(null);
const goTo = (target) => {
  if (target < 1 || target > pages.value || target === page.value) return;
  page.value = target;
  list.value?.scrollIntoView({ behavior: "smooth", block: "start" });
};

const intro = (event) => event.detail?.description.split(". ")[0].replace(/\.?$/, ".");
</script>

<template>
  <section class="course-list">
      <div class="container">
          <div class="row">
              <div class="col-xl-4">
                  <div class="course-list__left">
                      <div class="course-grid__sidebar">
                          <div class="course-grid__search course-grid__single">
                              <div class="sidebar__title-box">
                                  <div class="sidebar__title-shape"></div>
                                  <div class="sidebar__title-shape-2"></div>
                                  <h3 class="sidebar__title">Buscar</h3>
                              </div>
                              <p class="course-grid__search-text">Encuentra eventos del calendario FENA
                                  por nombre, sede o disciplina.</p>
                          </div>
                          <div v-for="group in groups" :key="group.key" class="course-grid__categories course-grid__single">
                              <div class="sidebar__title-box">
                                  <div class="sidebar__title-shape"></div>
                                  <div class="sidebar__title-shape-2"></div>
                                  <h3 class="sidebar__title">{{ group.title }}</h3>
                              </div>
                              <ul class="list-unstyled course-grid__list-item">
                                  <li v-for="item in group.options" :key="item">
                                      <button
                                          type="button" class="calendar-filter"
                                          :class="{ 'is-active': selected[group.key].includes(item) }"
                                          :aria-pressed="selected[group.key].includes(item)"
                                          @click="toggle(group.key, item)">
                                          <span class="course-grid__list-check"></span>
                                          <span class="course-grid__list-text">{{ item }} ({{ countBy(group.key, item) }})</span>
                                      </button>
                                  </li>
                              </ul>
                          </div>
                      </div>
                  </div>
              </div>
              <div class="col-xl-8">
                  <div ref="list" class="course-list__right calendar-list">
                      <div v-for="event in visible" :key="event.slug" class="course-list__single">
                          <div class="course-list__img-box">
                              <NuxtLink :to="`/eventos/${event.slug}`" class="course-list__img" tabindex="-1" aria-hidden="true">
                                  <img
                                      :src="event.image" alt="" width="320" height="260" loading="lazy" class="calendar-card__img"
                                      :style="event.position ? { objectPosition: event.position } : null">
                              </NuxtLink>
                              <!-- Fecha en la esquina de la foto, como en noticias: el título queda como lo principal. -->
                              <p class="news-card__date calendar-card__date">
                                  <span class="news-card__day">{{ event.day }}</span>
                                  <span class="news-card__month">{{ event.month }} {{ event.year }}</span>
                              </p>
                              <span v-if="event.live" class="home-events__live calendar-card__live">En vivo</span>
                          </div>
                          <div class="course-list__content">
                              <h3 class="course-list__title calendar-card__title">
                                  <NuxtLink :to="`/eventos/${event.slug}`">{{ event.title }}</NuxtLink>
                              </h3>
                              <p v-if="event.detail" class="calendar-card__text">{{ intro(event) }}</p>
                              <ul class="course-list__meta list-unstyled">
                                  <li>
                                      <p><span class="icon-bar-graph"></span>{{ event.discipline }}</p>
                                  </li>
                                  <li>
                                      <p><span class="fas fa-map-marker-alt"></span>{{ event.city }}</p>
                                  </li>
                                  <li>
                                      <p><span class="fas fa-flag"></span>{{ event.category }}</p>
                                  </li>
                              </ul>
                              <div class="course-list__btn-and-client-info">
                                  <div class="course-list__btn-box">
                                      <NuxtLink :to="`/eventos/${event.slug}`" class="thm-btn">
                                          Ver evento<span class="far fa-chevron-right"></span>
                                      </NuxtLink>
                                  </div>
                                  <div v-if="event.highlight" class="course-list__client-box">
                                      <span class="calendar-card__avatar" aria-hidden="true">
                                          <span :class="event.highlight.icon"></span>
                                      </span>
                                      <div class="course-list__client-content">
                                          <h4>{{ event.highlight.name }}</h4>
                                          <p>{{ event.highlight.value }} {{ event.highlight.label }}</p>
                                      </div>
                                  </div>
                              </div>
                          </div>
                      </div>
                      <div v-if="!filtered.length" class="calendar-empty">
                          <p>No hay eventos para los filtros seleccionados.</p>
                          <button type="button" class="thm-btn" @click="resetFilters">
                              Ver todos los eventos<span class="far fa-chevron-right"></span>
                          </button>
                      </div>
                      <nav class="calendar-pager" aria-label="Paginación del calendario">
                          <p class="calendar-pager__text" aria-live="polite">
                              Mostrando {{ range }} de {{ filtered.length }} eventos
                              <button v-if="hasFilters" type="button" class="calendar-reset" @click="resetFilters">
                                  Limpiar filtros
                              </button>
                          </p>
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
          </div>
      </div>
  </section>
</template>
