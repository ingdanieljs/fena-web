<script setup>
import { faq as highlights } from "~/constants/highlights.js";
import { faqs } from "~/data/faq.js";

usePageSeo({
  title: "Preguntas Frecuentes",
  description: "Respuestas a las dudas más comunes sobre licencias, afiliación de clubes, inscripciones, competencias y trámites de la FENA.",
});

// Preguntas y respuestas como dato estructurado (página de tipo FAQPage).
useSchemaOrg([
  defineWebPage({ "@type": "FAQPage" }),
  ...faqs.map((faq) => defineQuestion({ name: faq.question, acceptedAnswer: faq.answer })),
]);
</script>

<template>
  <div>
    <PageHeader title="Preguntas Frecuentes" />
    <FaqList />
    <CtaHighlights :items="highlights" />
  </div>
</template>
