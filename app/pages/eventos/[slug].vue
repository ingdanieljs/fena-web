<script setup>
import { eventos as highlights } from "~/constants/highlights.js";
import events from "~/data/events.js";

// Un slug desconocido (ej. /eventos/detalle) muestra el primer evento con detalle.
const route = useRoute();
const event = computed(() =>
  events.find((item) => item.slug === route.params.slug) ?? events.find((item) => item.detail) ?? events[0]);

usePageSeo(() => ({
  title: event.value.title,
  description: event.value.detail?.description
    ?? [event.value.title, event.value.category, event.value.city, event.value.date].filter(Boolean).join(" · "),
  image: event.value.image,
  path: `/eventos/${event.value.slug}`,
}));

// Evento como dato estructurado (fecha y lugar en los resultados de Google).
useSchemaOrg([
  defineEvent({
    "@type": ["Event", "SportsEvent"],
    name: () => event.value.title,
    description: () => event.value.detail?.description,
    image: () => event.value.image,
    startDate: () => event.value.start,
    endDate: () => event.value.end ?? event.value.start,
    sport: () => event.value.discipline,
    eventAttendanceMode: "OfflineEventAttendanceMode",
    location: () => ({
      "@type": "Place",
      name: event.value.detail?.venue ?? event.value.city,
      address: { addressLocality: event.value.city, addressCountry: "EC" },
    }),
  }),
]);
</script>

<template>
  <div>
    <PageHeader
      title="Detalle de Evento" title-tag="p"
      :crumbs="[{ label: 'Calendario', to: '/calendario' }]" :current="event.title" />
    <EventosDetail :key="event.slug" :event="event" />
    <!-- "Eventos relacionados" quitado; el componente EventosRelated sigue en el proyecto. -->
    <CtaHighlights :items="highlights" />
  </div>
</template>
