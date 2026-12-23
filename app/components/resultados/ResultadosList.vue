<script setup>
import resultados from "~/data/resultados.js";
import events, { circuits } from "~/data/events.js";

// Listado de competencias con resultados (/resultados), de la más reciente a
// la más antigua, con la misma cabecera, chips y grilla del calendario. El
// circuito sale del evento que enlaza cada resultado y el chip activo vive en
// la URL (?circuito=<slug>). Solo se muestran los circuitos con resultados.
const STEP = 12;
const items = resultados
  .map((meet) => {
    const event = events.find((item) => item.results === meet.slug);
    return { ...meet, circuit: event?.circuit, position: event?.position };
  })
  .sort((a, b) => b.end.localeCompare(a.end));

const countOf = (slug) => items.filter((meet) => meet.circuit === slug).length;
const options = circuits.filter((circuit) => countOf(circuit.slug));

const route = useRoute();
const active = computed(() => options.find((circuit) => circuit.slug === route.query.circuito) ?? null);
const filtered = computed(() => (active.value ? items.filter((meet) => meet.circuit === active.value.slug) : items));

const { visible, hasMore } = useInfiniteList(filtered, { step: STEP });
</script>

<template>
  <section class="event-hub calendar-hub" aria-labelledby="results-hub-title">
    <div class="container">
      <div class="calendar-hub__head">
        <div class="calendar-hub__top">
          <div class="section-title text-left sec-title-animation animation-style2">
            <h2 id="results-hub-title" v-title-animation class="section-title__title title-animation">Resultados <span>oficiales</span></h2>
          </div>
        </div>
        <nav class="faq-hub__filters calendar-hub__chips" aria-label="Filtrar por circuito">
          <NuxtLink
            to="/resultados" :class="['faq-hub__filter', { 'is-active': !active }]"
            :aria-current="!active ? 'page' : undefined">
            <span class="fas fa-list-ol" aria-hidden="true"></span>Todos
            <span class="faq-hub__filter-count">{{ items.length }}</span>
          </NuxtLink>
          <NuxtLink
            v-for="circuit in options" :key="circuit.slug"
            :to="{ path: '/resultados', query: { circuito: circuit.slug } }"
            :class="['faq-hub__filter', { 'is-active': active?.slug === circuit.slug }]"
            :aria-current="active?.slug === circuit.slug ? 'page' : undefined">
            <span :class="circuit.icon" aria-hidden="true"></span>{{ circuit.label }}
            <span class="faq-hub__filter-count">{{ countOf(circuit.slug) }}</span>
          </NuxtLink>
        </nav>
      </div>

      <div class="calendar-list">
        <ul class="home-modalidades__list">
          <li v-for="meet in visible" :key="meet.slug">
            <ResultadosCard :meet="meet" />
          </li>
        </ul>
        <div v-if="hasMore" ref="sentinel" class="infinite-sentinel" aria-hidden="true"></div>
        <p class="calendar-list__count" aria-live="polite">
          Mostrando {{ visible.length }} de {{ filtered.length }} competencias
        </p>
      </div>
    </div>
  </section>
</template>
