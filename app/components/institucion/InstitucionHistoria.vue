<script setup>
import { foundation, lifePresidents, summary } from "~/data/historia.js";

// Historia institucional (introducción en Institución): resumen, cifras y
// botón a la página completa /institucion/historia, centrados.
const stats = [
  { label: "Fundación", value: String(foundation.year) },
  { label: "Presidentes vitalicios", value: String(lifePresidents.length) },
  { label: "Años de historia", value: String(new Date().getFullYear() - foundation.year) },
];
</script>

<template>
  <section class="inst-story" aria-labelledby="inst-story-title">
    <div class="container">
      <div class="inst-story__inner">
        <div class="section-title text-center sec-title-animation animation-style1">
          <h2 id="inst-story-title" v-title-animation class="section-title__title title-animation">Historia
            <span>institucional</span></h2>
        </div>
        <p class="inst-story__text">{{ summary }}</p>
        <dl class="inst-story__stats">
          <div v-for="stat in stats" :key="stat.label" class="inst-story__stat">
            <dt>{{ stat.label }}</dt>
            <dd>{{ stat.value }}</dd>
          </div>
        </dl>
        <NuxtLink to="/institucion/historia" class="thm-btn">
          Conoce nuestra historia<span class="far fa-chevron-right"></span>
        </NuxtLink>
      </div>
    </div>
  </section>
</template>
