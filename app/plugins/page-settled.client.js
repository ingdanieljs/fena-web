// Marca la página como asentada cuando Nuxt termina de llevarla a su posición.
// Ese scroll lo lanza vue-router en un setTimeout(0) después de page:finish y
// es suave (scroll-behavior: smooth de la plantilla, ~750 ms): se espera a
// scrollend o, si no llega (no hubo scroll o el navegador no lo soporta), a
// 100 ms sin eventos de scroll.
export default defineNuxtPlugin((nuxtApp) => {
  let navigation = 0;

  const waitForScrollEnd = () => new Promise((resolve) => {
    let timer;
    const finish = () => {
      clearTimeout(timer);
      window.removeEventListener("scrollend", finish);
      window.removeEventListener("scroll", onScroll);
      resolve();
    };
    const onScroll = () => {
      clearTimeout(timer);
      timer = setTimeout(finish, 100);
    };
    window.addEventListener("scrollend", finish, { once: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    timer = setTimeout(finish, 100);
  });

  nuxtApp.hook("page:start", () => {
    navigation++;
    setPageSettled(false);
  });
  nuxtApp.hook("page:finish", () => {
    const current = navigation;
    setTimeout(async () => {
      await waitForScrollEnd();
      if (current === navigation) setPageSettled(true);
    });
  });
});
