<script setup>
import pool from "~/constants/pageHeaders.js";

// Banner con título y breadcrumb de las páginas interiores.
// crumbs: [{ label, to? }] entre "Inicio" y el título.
// image: foto propia de la página (disciplina, competencia). Sin image se
// muestra una del pool (app/constants/pageHeaders.js).
// image-position: encuadre vertical de la foto propia.
// group: páginas que se recorren como pestañas (ej. Atletas y Clubes) comparten
// la foto, para que el banner no cambie al pasar de una a otra.
// title-tag: el título es el <h1> de la página. Las páginas cuyo <h1> está en
// el contenido (detalle de noticia, evento, atleta…) pasan title-tag="p".
const props = defineProps({
  title: { type: String, required: true },
  current: { type: String, default: "" },
  crumbs: { type: Array, default: () => [] },
  image: { type: String, default: "" },
  imagePosition: { type: String, default: "center 50%" },
  group: { type: String, default: "" },
  titleTag: { type: String, default: "h1" },
});

// La foto es el elemento más grande de la primera pantalla (LCP): va en el
// HTML como <img> para que el navegador la pida de inmediato.
//  - Primera carga (servidor e hidratación): sale de la ruta (o del group),
//    siempre la misma para esa página, así el HTML ya la trae y coincide al
//    hidratar.
//  - Al navegar dentro del sitio: se sortea, distinta de la del banner
//    anterior, para que los banners varíen.
const route = useRoute();
const byKey = (key) => {
  let hash = 0;
  for (const char of key) hash = (hash * 31 + char.codePointAt(0)) >>> 0;
  return pool[hash % pool.length];
};
const pick = () => {
  if (props.group && groupPicks.has(props.group)) return groupPicks.get(props.group);
  const options = pool.filter((item) => item.src !== lastPick);
  return options[Math.floor(Math.random() * options.length)];
};
const choose = () => {
  if (props.image) return { src: props.image, position: props.imagePosition };
  const firstLoad = import.meta.server || useNuxtApp().isHydrating;
  const choice = firstLoad ? byKey(props.group || route.path.replace(/\/+$/, "") || "/") : pick();
  // lastPick y groupPicks son del navegador: en el servidor se compartirían
  // entre visitas.
  if (import.meta.client) {
    lastPick = choice.src;
    if (props.group) groupPicks.set(props.group, choice);
  }
  return choice;
};
const background = choose();

// El mismo breadcrumb, como dato estructurado: Google lo muestra en el
// resultado en lugar de la URL.
useSchemaOrg([
  defineBreadcrumb({
    itemListElement: () => [
      { name: "Inicio", item: "/" },
      ...props.crumbs.map((crumb) => ({ name: crumb.label, item: crumb.to })),
      { name: props.current || props.title },
    ],
  }),
]);
</script>

<template>
  <section class="page-header">
    <img
      class="page-header__bg" :src="background.src" :srcset="imageSrcset(background.src)" sizes="100vw"
      alt="" fetchpriority="high" :style="{ objectPosition: background.position }">
    <div class="container">
      <div class="page-header__inner">
        <component :is="titleTag" class="page-header__title">{{ title }}</component>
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
