<script setup>
// Botón circular (como el de capia-web) con un anillo azul que se llena
// según el avance del scroll. Aparece pasados los 50px. Sobre el footer
// (azul marino) pasa a blanco para no perderse en el fondo.
// El anillo usa pathLength="100": el avance va directo en porcentaje.
// useMounted evita que el estado del servidor (sin scroll) choque al hidratar.
const mounted = useMounted();
const { y } = useWindowScroll();
const { height: viewport } = useWindowSize();
const motion = usePreferredReducedMotion();

const button = useTemplateRef("button");
const footer = shallowRef(null);
onMounted(() => (footer.value = document.querySelector(".site-footer")));
const buttonBox = useElementBounding(button);
const footerBox = useElementBounding(footer);

const visible = computed(() => mounted.value && y.value > 50);
const onDark = computed(() =>
  Boolean(footer.value) && footerBox.top.value < buttonBox.top.value + buttonBox.height.value / 2);
const progress = computed(() => {
  if (!mounted.value) return 0;
  const scrollable = document.documentElement.scrollHeight - viewport.value;
  return scrollable > 0 ? Math.min(y.value / scrollable, 1) : 0;
});

const toTop = () => window.scrollTo({ top: 0, behavior: motion.value === "reduce" ? "auto" : "smooth" });
</script>

<template>
  <button
    ref="button" type="button"
    :class="['back-to-top', { 'is-visible': visible, 'back-to-top--light': onDark }]" aria-label="Volver arriba" :tabindex="visible ? 0 : -1" @click="toTop">
    <svg class="back-to-top__ring" viewBox="-1 -1 102 102" aria-hidden="true">
      <path class="back-to-top__track" d="M50,1 a49,49 0 0,1 0,98 a49,49 0 0,1 0,-98" ></path>
      <path
        class="back-to-top__progress" d="M50,1 a49,49 0 0,1 0,98 a49,49 0 0,1 0,-98" pathLength="100"
        stroke-dasharray="100 100" :stroke-dashoffset="100 - progress * 100"></path>
    </svg>
    <span class="far fa-chevron-up" aria-hidden="true"></span>
  </button>
</template>
