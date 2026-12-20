<script setup>
import { federacion as highlights } from "~/constants/highlights.js";

usePageSeo({
  title: "Atletas",
  description: "Atletas de la Selección Nacional de natación, aguas abiertas y demás disciplinas acuáticas del Ecuador, y los clubes afiliados a la FENA.",
});
</script>

<template>
  <div>
    <PageHeader title="Atletas" group="atletas" />
    <AtletasTabs />
    <AtletasList />
    <CtaHighlights :items="highlights" />
  </div>
</template>
