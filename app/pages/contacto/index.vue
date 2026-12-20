<script setup>
import { contacto as highlights } from "~/constants/highlights.js";

usePageSeo({
  title: "Contacto",
  description: "Contacto de la Federación Ecuatoriana de Natación en Guayaquil: dirección, teléfono, horario de atención y correos de cada área.",
});
useSchemaOrg([defineWebPage({ "@type": "ContactPage" })]);
</script>

<template>
  <div>
    <PageHeader title="Contacto" />
    <ContactoInfo />
    <ContactoForm />
    <ContactoDirectorio />
    <CtaHighlights :items="highlights" />
  </div>
</template>
