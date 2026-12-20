<script setup>
import { modalidades as highlights } from "~/constants/highlights.js";

usePageSeo({
  title: "Calendario de eventos",
  description: "Calendario oficial de la FENA: campeonatos nacionales, circuitos, festivales y torneos avalados de natación y disciplinas acuáticas en Ecuador.",
});
</script>

<template>
  <div>
    <PageHeader title="Calendario de eventos" />
    <CalendarioList />
    <CtaHighlights :items="highlights" />
  </div>
</template>
