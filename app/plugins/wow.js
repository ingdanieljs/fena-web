// Animaciones de aparición de la plantilla (antes WOW.js 1.0.1), como
// directiva v-wow junto a class="wow fadeInUp" y data-wow-delay/duration:
// el elemento se oculta y, cuando entra en pantalla, se muestra con la
// animación de animate.css de su clase y la clase "animated".
// Al navegar espera a que la página termine de subir (usePageSettled), para no
// gastar la animación en elementos que pasan de largo durante el scroll.
// En la primera carga, lo que ya está en pantalla se queda como llegó en el
// HTML del servidor: ocultarlo para animarlo sería un parpadeo.
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.directive("wow", {
    getSSRProps: () => ({}),
    mounted(el) {
      if (nuxtApp.isHydrating && isOnScreen(el)) return;
      const settled = usePageSettled();
      const name = getComputedStyle(el).animationName;
      const { wowDuration, wowDelay, wowIteration } = el.dataset;
      el.style.visibility = "hidden";
      if (wowDuration) el.style.animationDuration = wowDuration;
      if (wowDelay) el.style.animationDelay = wowDelay;
      if (wowIteration) el.style.animationIterationCount = wowIteration;
      el.style.animationName = "none";

      const inView = ref(false);
      const observer = new IntersectionObserver(([entry]) => {
        inView.value = entry.isIntersecting;
      });
      observer.observe(el);

      const stop = watch([inView, settled], () => {
        if (!inView.value || !settled.value) return;
        el.style.visibility = "visible";
        el.style.animationName = name === "none" ? "" : name;
        el.classList.add("animated");
        el._wowCleanup();
      });
      el._wowCleanup = () => {
        observer.disconnect();
        stop();
      };
    },
    unmounted(el) {
      el._wowCleanup?.();
    },
  });
});
