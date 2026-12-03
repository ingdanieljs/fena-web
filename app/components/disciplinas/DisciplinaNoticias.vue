<script setup>
import news from "~/data/news.js";

// Noticias de una disciplina (/disciplinas/[slug]): las 3 más recientes con la
// tarjeta de noticias de la home; si hay más, enlaza al listado filtrado.
// tone "cream": fondo crema para alternar con la sección anterior.
const props = defineProps({
  discipline: { type: Object, required: true },
  tone: { type: String, default: "white" },
});

const LIMIT = 3;
const posts = computed(() => news.filter((post) => post.disciplines?.includes(props.discipline.title)));
</script>

<template>
  <section
    v-if="posts.length" id="noticias" :class="['discipline-news', 'discipline-section', { 'discipline-news--cream': tone === 'cream' }]"
    aria-labelledby="discipline-news-title">
    <div class="container">
      <div class="event-hub__head">
        <div class="section-title text-left">
          <h2 id="discipline-news-title" class="section-title__title">
            Noticias de <span>{{ discipline.title }}</span>
          </h2>
        </div>
        <p class="discipline-events__intro">Resultados, convocatorias y novedades de la disciplina.</p>
      </div>
      <ul class="home-news__list">
        <li v-for="post in posts.slice(0, LIMIT)" :key="post.slug">
          <NewsCard :post="post" />
        </li>
      </ul>
      <div class="home-news__more">
        <NuxtLink
          :to="posts.length > LIMIT ? { path: '/noticias', query: { disciplina: discipline.slug } } : '/noticias'"
          class="thm-btn">
          {{ posts.length > LIMIT ? `Ver todas las noticias de ${discipline.title}` : "Ver todas las noticias" }}
          <span class="far fa-chevron-right"></span>
        </NuxtLink>
      </div>
    </div>
  </section>
</template>
