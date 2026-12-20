<script setup>
import { federacion as highlights } from "~/constants/highlights.js";

usePageSeo({
  title: "Clubes",
  description: "Clubes de natación del Ecuador que compiten en los torneos avalados por la Federación Ecuatoriana de Natación, con sus nadadores y resultados.",
});
</script>

<template>
  <div>
    <PageHeader title="Clubes" group="atletas" :crumbs="[{ label: 'Atletas', to: '/atletas' }]" />
    <AtletasTabs />
    <ClubesList />
    <CtaHighlights :items="highlights" />
  </div>
</template>
