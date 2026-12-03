<script setup>
import { institucion as highlights } from "~/constants/highlights.js";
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
