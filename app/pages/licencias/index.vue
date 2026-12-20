<script setup>
import { eventos as highlights } from "~/constants/highlights.js";

usePageSeo({
  title: "Licencias FENA 2026",
  description: "Licencias FENA 2026 para deportistas, masters, entrenadores y jueces: valores y cómo habilitar tu temporada.",
});
</script>

<template>
  <div>
    <PageHeader title="Licencias FENA 2026" />
    <LicenciasPricing />
    <CtaHighlights :items="highlights" />
  </div>
</template>
