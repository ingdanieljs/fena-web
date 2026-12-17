// Formularios de denuncias (public/assets/js/denuncias.js, JS propio sin
// jQuery): se inician después de cada render de página, carga inicial y
// navegación, sobre el DOM nuevo.
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hook("page:finish", () => {
    nextTick(() => requestAnimationFrame(() => window.FenaDenuncias?.init()));
  });
});
