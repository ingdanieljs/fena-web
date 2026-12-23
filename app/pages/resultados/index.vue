<script setup>
import { eventos as highlights } from "~/constants/highlights.js";

usePageSeo({
  title: "Resultados",
  description: "Resultados oficiales de los campeonatos y torneos de natación en Ecuador avalados por la FENA: tiempos por prueba, medallero, marca técnica y actas en PDF.",
});
</script>

<template>
  <div>
    <PageHeader title="Resultados" />
    <ResultadosList />
    <CtaHighlights :items="highlights" />
  </div>
</template>
