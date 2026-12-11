<script setup>
// Fila de un documento institucional (listado y adelanto de Institución):
// icono PDF, título, descripción y fecha. Toda la fila enlaza a la vista del
// documento (/institucion/documentos/<slug>).
defineProps({
  doc: { type: Object, required: true },
  headingLevel: { type: String, default: "h3" },
});
</script>

<template>
  <NuxtLink :to="`/institucion/documentos/${doc.slug}`" class="doc-row">
    <span class="doc-row__icon" aria-hidden="true"><span class="fas fa-file-pdf"></span></span>
    <span class="doc-row__body">
      <component :is="headingLevel" class="doc-row__title">{{ doc.title }}</component>
      <span v-if="doc.summary" class="doc-row__summary">{{ doc.summary }}</span>
      <span class="doc-row__date"><span class="fas fa-calendar-alt" aria-hidden="true"></span>{{ doc.date }}</span>
    </span>
  </NuxtLink>
</template>
