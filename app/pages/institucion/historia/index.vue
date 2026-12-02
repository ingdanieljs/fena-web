<script setup>
import { institucion as highlights } from "~/constants/highlights.js";
</script>

<template>
  <div>
    <PageHeader
      image="/assets/images/img_bank/img_44.webp" image-position="center 25%" title="Historia institucional"
      :crumbs="[{ label: 'Institución', to: '/institucion' }]" />
    <HistoriaFundacion />
    <HistoriaVitalicios />
    <HistoriaTimeline />
    <CtaHighlights :items="highlights" />
  </div>
</template>
