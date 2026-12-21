// Google Tag Manager. El contenedor se define con NUXT_PUBLIC_GTM_ID (vacío
// lo apaga) y solo carga en el build: en desarrollo (nuxt dev) no, para que
// las pruebas locales no cuenten como visitas.
// Va en el HTML que genera el servidor, como pide Google: un script en línea
// en el <head> crea la cola dataLayer y recién después pide gtm.js (async,
// sin frenar el dibujo de la página). En un solo script, porque Unhead
// adelanta los async y gtm.js quedaba antes que la cola.
// Las visitas al navegar entre páginas sin recargar las mide el contenedor
// con su activador "Cambio de historial" (o la medición mejorada de GA4).
export default defineNuxtPlugin(() => {
  const id = useRuntimeConfig().public.gtmId;
  if (import.meta.dev || !id) return;

  const src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`;
  useHead({
    link: [{ key: "gtm-preconnect", rel: "preconnect", href: "https://www.googletagmanager.com" }],
    script: [{
      key: "gtm",
      innerHTML: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());`
        + `(function(d){var s=d.createElement('script');s.async=true;s.src=${JSON.stringify(src)};d.head.appendChild(s);})(document);`,
    }],
  });
});
