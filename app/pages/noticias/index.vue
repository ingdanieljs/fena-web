<script setup>
import { noticias as highlights } from "~/constants/highlights.js";

usePageSeo({
  title: "Noticias",
  description: "Noticias de la Federación Ecuatoriana de Natación: competencias nacionales e internacionales, resultados, convocatorias y comunicados.",
});
</script>

<template>
  <div>
    <PageHeader title="Noticias" />
    <NoticiasGrid />
    <CtaHighlights :items="highlights" />
  </div>
</template>
