<script setup>
import { modalidades as highlights } from "~/constants/highlights.js";
import { modalidades } from "~/data/home.js";
import events from "~/data/events.js";

// Página de cada disciplina del menú: banner con su foto y sus eventos.
// Natación abre con la sección de récords nacionales; todas cierran con sus noticias.
const route = useRoute();
const discipline = computed(() => modalidades.find((item) => item.slug === route.params.slug));
if (!discipline.value) {
  throw createError({ statusCode: 404, statusMessage: "Disciplina no encontrada", fatal: true });
}
const disciplineEvents = computed(() => events.filter((event) => event.discipline === discipline.value.title));
</script>

<template>
  <div>
    <PageHeader :key="discipline.slug" :image="discipline.image" :title="discipline.title" />
    <!-- Récords nacionales: solo Natación. Lazy para que su JSON no cargue en las demás disciplinas. -->
    <LazyDisciplinaRecords v-if="discipline.slug === 'natacion'" />
    <!-- Fondos alternos: récords (blanco), eventos (crema), noticias (blanco). -->
    <DisciplinaEventos :key="discipline.slug" :discipline="discipline" :events="disciplineEvents" />
    <DisciplinaNoticias :key="discipline.slug" :discipline="discipline" />
    <CtaHighlights :items="highlights" />
  </div>
</template>
