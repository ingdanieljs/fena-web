<script setup>
import { modalidades as highlights } from "~/constants/highlights.js";
import { modalidades } from "~/data/home.js";
import { EXTRA_SECTIONS, PLACEHOLDERS, SECTION_META } from "~/data/disciplinas.js";
import events from "~/data/events.js";
import news from "~/data/news.js";

// Página de cada disciplina del menú: banner con su foto, chips de acceso
// rápido y sus secciones (data/disciplinas.js). Natación suma récords,
// ranking, circuitos y máster; Aguas Abiertas, ranking, circuitos y máster;
// todas tienen eventos y noticias, que no se muestran si están vacías.
const route = useRoute();
const discipline = computed(() => modalidades.find((item) => item.slug === route.params.slug));
if (!discipline.value) {
  throw createError({ statusCode: 404, statusMessage: "Disciplina no encontrada", fatal: true });
}
const disciplineEvents = computed(() => events.filter((event) => event.discipline === discipline.value.title));
const hasNews = computed(() => news.some((post) => post.disciplines?.includes(discipline.value.title)));

// Secciones visibles, en orden, con su fondo: alternan blanco y crema.
const sections = computed(() => {
  const ids = [
    ...(EXTRA_SECTIONS[discipline.value.slug] ?? []),
    ...(disciplineEvents.value.length ? ["eventos"] : []),
    ...(hasNews.value ? ["noticias"] : []),
  ];
  return ids.map((id, index) => ({
    id,
    ...SECTION_META[id],
    tone: index % 2 ? "cream" : "white",
    content: PLACEHOLDERS[discipline.value.slug]?.[id],
  }));
});
const tone = (id) => sections.value.find((section) => section.id === id)?.tone;

usePageSeo(() => ({
  title: discipline.value.title,
  description: `${discipline.value.title} en la Federación Ecuatoriana de Natación. ${discipline.value.text}`,
  image: discipline.value.image,
}));
</script>

<template>
  <div>
    <PageHeader :key="discipline.slug" :image="discipline.image" :title="discipline.title" />
    <DisciplinaChips :key="`chips-${discipline.slug}`" :sections="sections" />
    <template v-for="section in sections" :key="`${discipline.slug}-${section.id}`">
      <!-- Récords nacionales: solo Natación. Lazy para que su JSON no cargue en las demás disciplinas. -->
      <LazyDisciplinaRecords v-if="section.id === 'records'" />
      <DisciplinaEventos
        v-else-if="section.id === 'eventos'" :discipline="discipline" :events="disciplineEvents" :tone="tone('eventos')" />
      <DisciplinaNoticias v-else-if="section.id === 'noticias'" :discipline="discipline" :tone="tone('noticias')" />
      <DisciplinaExtra
        v-else-if="section.content" :id="section.id" :icon="section.icon" :content="section.content" :tone="section.tone" />
    </template>
    <CtaHighlights :items="highlights" />
  </div>
</template>
