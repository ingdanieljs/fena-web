<script setup>
import { modalidades as highlights } from "~/constants/highlights.js";
import resultados from "~/data/resultados.js";
import events from "~/data/events.js";

// Resultados de una competencia: la ficha sale de data/resultados.js y las
// pruebas, del JSON convertido desde los PDF de Meet Manager. Se llega desde
// el evento que la enlaza con su campo results, y las migas vuelven a él.
const route = useRoute();
const meet = resultados.find((item) => item.slug === route.params.slug);
if (!meet) {
  throw createError({ statusCode: 404, statusMessage: "Resultados no encontrados", fatal: true });
}
const event = events.find((item) => item.results === meet.slug);
const crumbs = [
  { label: "Calendario", to: "/calendario" },
  ...(event ? [{ label: event.title, to: `/eventos/${event.slug}` }] : []),
];
const { default: data } = await meet.load();

usePageSeo({
  title: `Resultados · ${meet.title}`,
  description: `Resultados oficiales del ${meet.title} (${[meet.city, meet.dates].filter(Boolean).join(", ")}): pruebas, medallero por clubes y mejores marcas técnicas.`,
  image: meet.image,
});
</script>

<template>
  <div>
    <PageHeader
      :image="meet.image" :title="meet.title" current="Resultados" :crumbs="crumbs" />
    <ResultadosMeet :meet="meet" :data="data" />
    <CtaHighlights :items="highlights" />
  </div>
</template>
