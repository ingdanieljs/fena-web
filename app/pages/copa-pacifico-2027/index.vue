<script setup>
import featuredLanding from "~/constants/featuredLanding.js";
</script>

<template>
  <div>
    <PageHeader :title="featuredLanding.label" />
    <ComingSoon
      :title="featuredLanding.label"
      text="Muy pronto publicaremos aquí la información de la Copa Pacífico 2027: sede, fechas, convocatoria e inscripciones." />
  </div>
</template>
