<script setup>
import { noticias as highlights } from "~/constants/highlights.js";
import news from "~/data/news.js";

// Un slug desconocido (ej. /noticias/detalle) muestra la primera noticia.
const route = useRoute();
const post = computed(() => news.find((item) => item.slug === route.params.slug) ?? news[0]);

usePageSeo(() => ({
  title: post.value.title,
  description: post.value.excerpt,
  image: post.value.image,
  path: `/noticias/${post.value.slug}`,
  type: "article",
  published: post.value.published,
}));

// Noticia como dato estructurado (titular, foto y fecha en Google Noticias y
// Discover). Sin autor: el módulo pone a la federación.
useSchemaOrg([
  defineArticle({
    "@type": "NewsArticle",
    headline: () => post.value.title,
    description: () => post.value.excerpt,
    image: () => post.value.image,
    datePublished: () => post.value.published,
    articleSection: () => post.value.category,
  }),
]);
</script>

<template>
  <div>
    <PageHeader
      title="Detalle de Noticia" title-tag="p"
      :crumbs="[{ label: 'Noticias', to: '/noticias' }]" :current="post.title" />
    <NoticiasDetail :post="post" />
    <CtaHighlights :items="highlights" />
  </div>
</template>
