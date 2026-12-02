<script setup>
// Relleno para secciones que aún no tienen contenido (landing destacada,
// cursos...). Evita enlaces rotos: el prerender de Nuxt falla con un 404.
defineProps({
  title: { type: String, required: true },
  text: { type: String, default: "Estamos preparando esta sección. Muy pronto encontrarás aquí toda la información." },
});
</script>

<template>
  <section class="coming-soon">
    <div class="container">
      <div class="coming-soon__inner">
        <span class="coming-soon__icon" aria-hidden="true"><span class="far fa-clock"></span></span>
        <p class="coming-soon__tag">Próximamente</p>
        <h2 class="coming-soon__title">{{ title }}</h2>
        <p class="coming-soon__text">{{ text }}</p>
        <div class="coming-soon__actions">
          <NuxtLink to="/calendario" class="thm-btn">Ver calendario<span class="far fa-chevron-right"></span></NuxtLink>
          <NuxtLink to="/" class="coming-soon__link">Volver al inicio</NuxtLink>
        </div>
      </div>
    </div>
  </section>
</template>
