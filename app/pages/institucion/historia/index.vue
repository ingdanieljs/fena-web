<script setup>
import { institucion as highlights } from "~/constants/highlights.js";

usePageSeo({
  title: "Historia institucional",
  description: "Historia de la Federación Ecuatoriana de Natación: su fundación, sus presidentes vitalicios y los hitos de la natación ecuatoriana.",
});
</script>

<template>
  <div>
    <PageHeader
      title="Historia institucional"
      :crumbs="[{ label: 'Institución', to: '/institucion' }]" />
    <HistoriaFundacion />
    <HistoriaVitalicios />
    <HistoriaTimeline />
    <CtaHighlights :items="highlights" />
  </div>
</template>
