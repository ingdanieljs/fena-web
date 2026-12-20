<script setup>
import featuredLanding from "~/constants/featuredLanding.js";

usePageSeo({
  title: featuredLanding.label,
  description: "Copa Pacífico 2027 en Ecuador: muy pronto, la sede, las fechas, la convocatoria y las inscripciones.",
  image: featuredLanding.image,
});
</script>

<template>
  <div>
    <PageHeader :title="featuredLanding.label" />
    <ComingSoon
      :title="featuredLanding.label"
      text="Muy pronto publicaremos aquí la información de la Copa Pacífico 2027: sede, fechas, convocatoria e inscripciones." />
  </div>
</template>
