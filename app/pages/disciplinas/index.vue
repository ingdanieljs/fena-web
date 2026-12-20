<script setup>
import { modalidades as highlights } from "~/constants/highlights.js";

usePageSeo({
  title: "Disciplinas",
  description: "Disciplinas que rige la FENA en Ecuador: natación, aguas abiertas, clavados, polo acuático, natación artística y masters.",
});
</script>

<!-- "Disciplinas" del menú: las tarjetas de modalidades de la home, cada una a su página. -->
<template>
  <div>
    <PageHeader title="Disciplinas" />
    <HomeModalidades />
    <CtaHighlights :items="highlights" />
  </div>
</template>
