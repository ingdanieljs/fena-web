<script setup>
import { institucion as highlights } from "~/constants/highlights.js";
import { directiva, equipo } from "~/data/institucion.js";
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
