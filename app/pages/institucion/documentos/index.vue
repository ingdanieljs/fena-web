<script setup>
import { institucion as highlights } from "~/constants/highlights.js";

usePageSeo({
  title: "Asambleas y documentos",
  description: "Convocatorias, actas e informes de las asambleas y la gestión de la Federación Ecuatoriana de Natación, para consultar y descargar.",
});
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
