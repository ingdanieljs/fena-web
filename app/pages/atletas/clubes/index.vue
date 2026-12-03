<script setup>
import { federacion as highlights } from "~/constants/highlights.js";
</script>

<template>
  <div>
    <PageHeader title="Clubes" group="atletas" :crumbs="[{ label: 'Atletas', to: '/atletas' }]" />
    <AtletasTabs />
    <ClubesList />
    <CtaHighlights :items="highlights" />
  </div>
</template>
