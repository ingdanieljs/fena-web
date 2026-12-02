<script setup>
import featuredLanding from "~/constants/featuredLanding.js";
</script>

<template>
  <div>
    <PageHeader image="/assets/images/img_bank/img_6.webp" :title="featuredLanding.label" />
    <ComingSoon
      :title="featuredLanding.label"
      text="Muy pronto publicaremos aquí la información de la Copa Pacífico 2027: sede, fechas, convocatoria e inscripciones." />
  </div>
</template>
