<script setup>
// variant "secondary": versión clara (fondo blanco y texto azul marino) para
// distinguir una sección de otra, como Noticias Nacionales en la home.
defineProps({
  post: { type: Object, required: true },
  variant: { type: String, default: "" },
});
</script>

<template>
  <NuxtLink :to="`/noticias/${post.slug}`" :class="['news-card', { 'news-card--secondary': variant === 'secondary' }]">
    <div class="news-card__media">
      <img
        :src="post.image" :srcset="imageSrcset(post.image)" sizes="(max-width: 767px) calc(100vw - 45px), (max-width: 1199px) 50vw, 415px" alt="" width="1024" height="683" loading="lazy" class="news-card__img"
        :style="post.position ? { objectPosition: post.position } : null">
    </div>
    <div class="news-card__body">
      <time :datetime="post.published" class="news-card__badge">
        <span class="news-card__badge-day">{{ post.day }}</span>
        <span class="news-card__badge-month">{{ post.month }}</span>
      </time>
      <p class="news-card__category">{{ post.category }}</p>
      <h3 class="news-card__title">{{ post.title }}</h3>
      <p class="news-card__text">{{ post.excerpt }}</p>
      <span class="news-card__more" aria-hidden="true">Leer más<span class="far fa-chevron-right"></span></span>
    </div>
  </NuxtLink>
</template>
