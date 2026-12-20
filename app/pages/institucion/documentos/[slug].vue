<script setup>
import { institucion as highlights } from "~/constants/highlights.js";
import documentos from "~/data/documentos-institucionales.js";

// Vista de un documento institucional (data/documentos-institucionales.js).
const route = useRoute();
const doc = computed(() => documentos.find((item) => item.slug === route.params.slug));
if (!doc.value) {
  throw createError({ statusCode: 404, statusMessage: "Documento no encontrado", fatal: true });
}

usePageSeo(() => ({
  title: doc.value.title,
  description: doc.value.summary,
}));
</script>

<template>
  <div>
    <PageHeader
      title="Detalle de documento" title-tag="p"
      :crumbs="[{ label: 'Institución', to: '/institucion' }, { label: 'Asambleas y documentos', to: '/institucion/documentos' }]"
      :current="doc.type" />
    <InstitucionDocumentoDetail :key="doc.slug" :doc="doc" />
    <CtaHighlights :items="highlights" />
  </div>
</template>
