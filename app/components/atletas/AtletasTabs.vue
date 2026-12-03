<script setup>
// Pestañas de Federación → Atletas: cada una es una página (/atletas y
// /atletas/clubes), así se pueden compartir y el botón Atrás funciona.
// La de Clubes sigue activa dentro de la página de un club.
const route = useRoute();

const tabs = [
  { to: "/atletas", icon: "fas fa-flag", title: "Selección Nacional", text: "Quienes representan al Ecuador" },
  { to: "/atletas/clubes", icon: "fas fa-users", title: "Clubes", text: "Clubes afiliados y sus atletas" },
];

const path = computed(() => route.path.replace(/\/$/, ""));
const isActive = (tab) => (tab.to === "/atletas/clubes" ? path.value.startsWith(tab.to) : path.value === tab.to);
// "page" solo en la página exacta; dentro de un club, la pestaña marca la sección.
const current = (tab) => (path.value === tab.to ? "page" : isActive(tab) ? "true" : undefined);
</script>

<template>
  <section class="athletes-nav">
    <div class="container">
      <nav class="athletes-nav__tabs" aria-label="Secciones de atletas">
        <NuxtLink
          v-for="tab in tabs" :key="tab.to" :to="tab.to"
          :class="['athletes-nav__tab', { 'is-active': isActive(tab) }]"
          :aria-current="current(tab)">
          <span class="athletes-nav__icon" aria-hidden="true"><span :class="tab.icon"></span></span>
          <span class="athletes-nav__text">
            <strong>{{ tab.title }}</strong>
            <span class="athletes-nav__desc">{{ tab.text }}</span>
          </span>
        </NuxtLink>
      </nav>
    </div>
  </section>
</template>
