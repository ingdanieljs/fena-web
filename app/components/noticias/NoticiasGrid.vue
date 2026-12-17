<script setup>
import news from "~/data/news.js";
import { modalidades } from "~/data/home.js";

// Filtro por categoría en la URL (?categoria=...), así el detalle puede enlazar
// a una categoría. Tarjetas NewsCard y filtros con el estilo de preguntas frecuentes.
// ?disciplina=slug llega desde la página de cada disciplina y se muestra como
// una etiqueta que se puede quitar.
const route = useRoute();
const categories = [...new Set(news.map((post) => post.category))];
const active = computed(() => (categories.includes(route.query.categoria) ? route.query.categoria : null));
const discipline = computed(() => modalidades.find((item) => item.slug === route.query.disciplina));
const filtered = computed(() => news.filter((post) =>
  (!active.value || post.category === active.value)
  && (!discipline.value || post.disciplines?.includes(discipline.value.title))));
</script>

<template>
  <section class="event-hub news-hub" aria-labelledby="news-hub-title">
    <div class="container">
      <div class="event-hub__head">
        <div class="section-title text-left sec-title-animation animation-style2">
          <h2 id="news-hub-title" v-title-animation class="section-title__title title-animation">Noticias y <span>novedades</span></h2>
        </div>
        <nav class="faq-hub__filters event-hub__filters" aria-label="Filtrar por categoría">
          <NuxtLink
            to="/noticias" :class="['faq-hub__filter', { 'is-active': !active }]"
            :aria-current="!active ? 'page' : undefined">
            Todas<span class="faq-hub__filter-count">{{ news.length }}</span>
          </NuxtLink>
          <NuxtLink
            v-for="category in categories" :key="category" :to="{ path: '/noticias', query: { categoria: category } }"
            :class="['faq-hub__filter', { 'is-active': active === category }]"
            :aria-current="active === category ? 'page' : undefined">
            {{ category }}<span class="faq-hub__filter-count">{{ news.filter((post) => post.category === category).length }}</span>
          </NuxtLink>
        </nav>
      </div>
      <p v-if="discipline" class="news-hub__discipline">
        Mostrando noticias de <strong>{{ discipline.title }}</strong>
        <NuxtLink :to="{ path: '/noticias', query: active ? { categoria: active } : {} }" class="news-hub__discipline-clear">
          <span class="fas fa-times" aria-hidden="true"></span>Quitar filtro
        </NuxtLink>
      </p>
      <ul class="home-news__list">
        <li v-for="post in filtered" :key="post.slug">
          <NewsCard :post="post" />
        </li>
      </ul>
      <p v-if="!filtered.length" class="records__empty">No hay noticias con estos filtros.</p>
    </div>
  </section>
</template>
