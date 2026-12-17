<script setup>
import { internationalNews } from "~/data/news.js";
</script>

<template>
  <section id="international-news" class="home-news home-intl-news" aria-labelledby="home-international-news-title">
    <div class="container">
      <div class="section-title text-center sec-title-animation animation-style1">
        <h2 id="home-international-news-title" v-title-animation class="section-title__title title-animation">
          Noticias <span>Internacionales</span>
        </h2>
      </div>
      <ul class="home-news__list">
        <li v-for="post in internationalNews.slice(0, 3)" :key="post.slug">
          <NewsCard :post="post" />
        </li>
      </ul>
      <div class="home-news__more">
        <NuxtLink to="/noticias" class="thm-btn">Ver todas las noticias<span class="far fa-chevron-right"></span></NuxtLink>
      </div>
    </div>
  </section>
</template>
