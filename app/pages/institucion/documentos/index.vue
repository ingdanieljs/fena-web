<script setup>
import { institucion as highlights } from "~/constants/highlights.js";
</script>

<template>
  <div>
    <PageHeader
      title="Asambleas y documentos"
      :crumbs="[{ label: 'Institución', to: '/institucion' }]" />
    <InstitucionDocumentosList />
    <CtaHighlights :items="highlights" />
  </div>
</template>
