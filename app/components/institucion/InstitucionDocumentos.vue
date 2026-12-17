<script setup>
import documentos from "~/data/documentos-institucionales.js";

// Asambleas y documentos en Institución (#documentos): solo el documento más
// reciente y el botón al listado completo con buscador (/institucion/documentos),
// donde están todos los demás.
const LATEST = 1;
const latest = documentos.slice(0, LATEST);
</script>

<template>
  <section v-if="latest.length" id="documentos" class="inst-docs" aria-labelledby="inst-docs-title">
    <div class="container">
      <div class="section-title text-center sec-title-animation animation-style1">
        <h2 id="inst-docs-title" v-title-animation class="section-title__title title-animation">Asambleas y
          <span>documentos</span></h2>
      </div>
      <p class="inst-docs__intro">
        Convocatorias, actas e informes de las asambleas y de la gestión de la federación.
      </p>

      <ul class="doc-list inst-docs__list">
        <li v-for="doc in latest" :key="doc.slug">
          <InstitucionDocumentoItem :doc="doc" />
        </li>
      </ul>

      <div class="inst-docs__cta">
        <NuxtLink to="/institucion/documentos" class="thm-btn">
          Ver todos los documentos<span class="far fa-chevron-right" aria-hidden="true"></span>
        </NuxtLink>
      </div>
    </div>
  </section>
</template>
