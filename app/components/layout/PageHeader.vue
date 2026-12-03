<script setup>
import pool from "~/constants/pageHeaders.js";

// Banner con título y breadcrumb de las páginas interiores.
// crumbs: [{ label, to? }] entre "Inicio" y el título.
// image: foto propia de la página (disciplina, competencia). Sin image se
// muestra una al azar del pool (app/constants/pageHeaders.js), distinta de la
// del banner anterior, para que los banners varíen en cada visita.
// image-position: encuadre vertical de la foto propia.
// group: páginas que se recorren como pestañas (ej. Atletas y Clubes) comparten
// la foto sorteada, para que el banner no cambie al pasar de una a otra.
const props = defineProps({
  title: { type: String, required: true },
  current: { type: String, default: "" },
  crumbs: { type: Array, default: () => [] },
  image: { type: String, default: "" },
  imagePosition: { type: String, default: "center 50%" },
  group: { type: String, default: "" },
});

useHead({ title: props.title });

// El sitio es estático: el sorteo se hace en el navegador. En la primera
// carga el HTML sale sin foto y se elige al hidratar (el preloader cubre ese
// momento); al navegar dentro del sitio se elige al crear el componente.
const background = ref(props.image ? { src: props.image, position: props.imagePosition } : null);
const pick = () => {
  if (props.group && groupPicks.has(props.group)) {
    background.value = groupPicks.get(props.group);
    lastPick = background.value.src;
    return;
  }
  const options = pool.filter((item) => item.src !== lastPick);
  lastPick = options[Math.floor(Math.random() * options.length)].src;
  background.value = pool.find((item) => item.src === lastPick);
  if (props.group) groupPicks.set(props.group, background.value);
};
if (!props.image) {
  if (import.meta.client && !useNuxtApp().isHydrating) pick();
  else onMounted(pick);
}
</script>

<template>
  <section class="page-header">
    <div
      class="page-header__bg"
      :style="background && { backgroundImage: `url(${background.src})`, backgroundPosition: background.position }"></div>
    <div class="container">
      <div class="page-header__inner">
        <h3>{{ title }}</h3>
        <div class="thm-breadcrumb__inner">
          <ul class="thm-breadcrumb list-unstyled">
            <li><NuxtLink to="/">Inicio</NuxtLink></li>
            <template v-for="crumb in crumbs" :key="crumb.label">
              <li><span class="fas fa-angle-right"></span></li>
              <li><NuxtLink :to="crumb.to">{{ crumb.label }}</NuxtLink></li>
            </template>
            <li><span class="fas fa-angle-right"></span></li>
            <li>{{ current || title }}</li>
          </ul>
        </div>
      </div>
    </div>
    <div class="bubbleContainer">
      <div class="bubble-1"></div>
      <div class="bubble-2"></div>
      <div class="bubble-3"></div>
    </div>
  </section>
</template>

<script>
// Última foto sorteada (compartida entre instancias) para no repetirla al navegar.
let lastPick = "";
// Foto de cada grupo de páginas (prop group), mientras dure la visita.
const groupPicks = new Map();
</script>
