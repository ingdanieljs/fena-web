<script setup>
import { federacion as highlights } from "~/constants/highlights.js";
import clubes from "~/data/clubes.json";

// Ficha genérica de un nadador de club: misma maqueta que el perfil de la
// Selección (AtletasProfile) con lo que hoy se sabe de él (club, categoría,
// rama) y sus resultados. Cuando fena-api exponga el directorio, los datos
// vendrán de ahí (docs/specs/directorio-clubes-atletas.md).
const route = useRoute();
const club = clubes.find((item) => item.slug === route.params.slug);
const athlete = club?.athletes.find((item) => item.id === route.params.athlete);
if (!athlete) throw createError({ statusCode: 404, statusMessage: "Atleta no encontrado", fatal: true });

// Los resultados pesan más que el directorio: solo los carga esta página.
const { default: results } = await import("~/data/clubes-resultados.json");
const entries = results.athletes[`${club.slug}/${athlete.id}`] ?? [];

const female = athlete.gender === "F";
const profile = {
  name: athlete.name,
  profile: {
    team: club.name,
    bio: `${female ? "Nadadora" : "Nadador"} del ${club.name} en la categoría ${categoryLabel(athlete.category)}. Compite en natación de piscina en los torneos avalados por la Federación Ecuatoriana de Natación.`,
    details: [
      { icon: "fas fa-users", label: "Club", value: club.name },
      { icon: "fas fa-layer-group", label: "Categoría", value: categoryLabel(athlete.category) },
      { icon: female ? "fas fa-venus" : "fas fa-mars", label: "Rama", value: female ? "Femenina" : "Masculina" },
      { icon: "fas fa-swimmer", label: "Disciplina", value: "Natación · Piscina" },
    ],
  },
};

usePageSeo({
  title: `${athlete.name} · ${club.name}`,
  description: profile.profile.bio,
});
</script>

<template>
  <div>
    <PageHeader
      title="Perfil de Atleta" title-tag="p" group="atletas" :current="athlete.name"
      :crumbs="[
        { label: 'Atletas', to: '/atletas' },
        { label: 'Clubes', to: '/atletas/clubes' },
        { label: club.name, to: `/atletas/clubes/${club.slug}` },
      ]" />
    <AtletasProfile :athlete="profile" />
    <AtletaResultados :entries="entries" :club="club" />
    <CtaHighlights :items="highlights" />
  </div>
</template>
