// Inicializa el JS de la plantilla (public/assets/js/fena-template.js).
// initGlobal una vez; initPage después de cada render de página (carga inicial y navegación).
export default defineNuxtPlugin((nuxtApp) => {
  const template = () => window.FenaTemplate;
  let globalReady = false;

  const run = () => {
    if (!template()) return;
    if (!globalReady) {
      template().initGlobal();
      globalReady = true;
    }
    template().initPage();
    window.FenaDenuncias?.init();
  };

  nuxtApp.hook("page:finish", () => {
    nextTick(() => requestAnimationFrame(run));
  });

  return {
    provide: { jQuery: window.jQuery },
  };
});
