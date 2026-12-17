<script setup>
// Pantalla de carga: se va 200 ms después de que la página termina de cargar
// (evento load), con un fundido de 300 ms (antes, .delay(200).fadeOut(300) de
// jQuery; la curva .is-hiding es la "swing" de jQuery) y al final queda oculta.
const hiding = ref(false);
const hidden = ref(false);
const { start } = useTimeoutFn(() => (hiding.value = true), 200, { immediate: false });

onMounted(() => {
  if (document.readyState === "complete") start();
  else window.addEventListener("load", () => start(), { once: true });
});
</script>

<template>
  <div
    v-show="!hidden" :class="['loader', 'js-preloader', { 'is-hiding': hiding }]"
    @transitionend.self="hidden = hiding">
    <div></div>
    <div></div>
    <div></div>
  </div>
</template>
