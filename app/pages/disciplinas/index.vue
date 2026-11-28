<script setup>
import { modalidades as highlights } from "~/constants/highlights.js";
</script>

<!-- "Disciplinas" del menú: las tarjetas de modalidades de la home, cada una a su página. -->
<template>
  <div>
    <PageHeader image="/assets/images/img_bank/img_35.webp" title="Disciplinas" />
    <HomeModalidades />
    <CtaHighlights :items="highlights" />
  </div>
</template>
