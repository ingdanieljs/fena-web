<script setup>
import { privacidad as highlights } from "~/constants/highlights.js";

usePageSeo({
  title: "Política de privacidad",
  description: "Política de privacidad de la Federación Ecuatoriana de Natación: qué datos personales se recogen, para qué se usan y cómo ejercer tus derechos.",
});
</script>

<template>
  <div>
    <PageHeader title="Política de privacidad" />
    <PrivacidadContent />
    <CtaHighlights :items="highlights" />
  </div>
</template>
