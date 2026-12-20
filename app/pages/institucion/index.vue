<script setup>
import { institucion as highlights } from "~/constants/highlights.js";
import { directiva, equipo } from "~/data/institucion.js";

usePageSeo({
  title: "Institución",
  description: "La Federación Ecuatoriana de Natación: organismo rector de la natación en Ecuador, su directiva, su equipo, su historia y sus documentos.",
});
useSchemaOrg([defineWebPage({ "@type": "AboutPage" })]);
</script>

<template>
  <div>
    <PageHeader title="Institución" />
    <InstitucionValues />
    <TeamSection id="directiva" :people="directiva" tone="light">
      <template #title>Nuestra <span>directiva</span></template>
      <template #footer>
        <InstitucionDirectivasAnteriores />
      </template>
    </TeamSection>
    <TeamSection id="equipo" :people="equipo" variant="roster" label="Equipo FENA" />
    <InstitucionHistoria />
    <CtaHighlights :items="highlights" />
  </div>
</template>
