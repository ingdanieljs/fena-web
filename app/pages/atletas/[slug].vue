<script setup>
import { federacion as highlights } from "~/constants/highlights.js";
import { athletes } from "~/data/athletes.js";

// /atletas/perfil (enlace del menú) o un slug desconocido muestran el primer atleta.
const route = useRoute();
const athlete = computed(() => athletes.find((item) => item.slug === route.params.slug) ?? athletes[0]);

usePageSeo(() => ({
  title: athlete.value.name,
  description: athlete.value.profile?.bio
    ?? `${athlete.value.name}, deportista de la Selección Nacional de ${athlete.value.discipline} de la Federación Ecuatoriana de Natación.`,
  image: athlete.value.image,
  path: `/atletas/${athlete.value.slug}`,
}));
</script>

<template>
  <div>
    <PageHeader
      title="Perfil de Atleta" title-tag="p" group="atletas"
      :crumbs="[{ label: 'Atletas', to: '/atletas' }]" :current="athlete.name" />
    <AtletasProfile :athlete="athlete" />
    <!-- Formulario "Escríbenos un mensaje" quitado; el componente AtletasContact sigue en el proyecto. -->
    <CtaHighlights :items="highlights" />
  </div>
</template>
