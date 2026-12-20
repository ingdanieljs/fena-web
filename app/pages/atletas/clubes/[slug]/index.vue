<script setup>
import { federacion as highlights } from "~/constants/highlights.js";
import clubes from "~/data/clubes.json";

const route = useRoute();
const club = computed(() => clubes.find((item) => item.slug === route.params.slug));
if (!club.value) throw createError({ statusCode: 404, statusMessage: "Club no encontrado", fatal: true });

usePageSeo(() => ({
  title: club.value.name,
  description: `Nadadores del ${club.value.name} y sus resultados en los torneos avalados por la Federación Ecuatoriana de Natación.`,
}));
</script>

<template>
  <div>
    <PageHeader
      :title="club.name" group="atletas"
      :crumbs="[{ label: 'Atletas', to: '/atletas' }, { label: 'Clubes', to: '/atletas/clubes' }]" />
    <AtletasTabs />
    <ClubAthletes :club="club" />
    <CtaHighlights :items="highlights" />
  </div>
</template>
