// Medición de visitas: Google Tag Manager (Google Analytics 4) y Microsoft
// Clarity (mapas de calor y grabación de visitas). Los ID se definen con
// NUXT_PUBLIC_GTM_ID y NUXT_PUBLIC_CLARITY_ID (vacíos los apagan) y solo cargan
// en el build: en desarrollo (nuxt dev) no, para que las pruebas locales no
// cuenten como visitas.
//
// Nada se pide a Google ni a Microsoft hasta que la persona acepta las cookies
// de medición (CookieConsent.vue). Si después se arrepiente, la página se
// recarga: es la única forma de sacar un script que ya está corriendo.
//
// Nunca corre en /denuncias. Enmascarar no alcanza: Clarity envía los enlaces
// (el de seguimiento lleva el caso y el correo) y las casillas marcadas, y
// Analytics, la URL y el uso de los formularios. Como los scripts siguen vivos
// al navegar sin recargar:
//  - entrar a /denuncias con la medición activa recarga la página sin ella;
//  - una pestaña que pasó por /denuncias ya no se mide. Va en sessionStorage
//    porque, tras recargar, "atrás" puede volver ahí sin cargar otra página.
const TAB_KEY = "fena-sin-medicion";
const COOKIES = /^(_ga|_gid|_gat|_gcl|_clck|_clsk)/;

// Borra las cookies de medición. No se sabe con qué dominio se crearon
// (www.sitio.ec o .sitio.ec), así que se prueba con todos.
const clearCookies = () => {
  const parts = location.hostname.split(".");
  const domains = ["", ...parts.map((_, i) => `; Domain=${parts.slice(i).join(".")}`)];
  document.cookie.split("; ").map((item) => item.split("=")[0]).filter((name) => COOKIES.test(name))
    .forEach((name) => domains.forEach((domain) => {
      document.cookie = `${name}=; Path=/; Max-Age=0${domain}`;
    }));
};

const loadScript = (src) => {
  const script = document.createElement("script");
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
};

// El consentimiento va en la cola antes que gtm.js, como pide Google (Consent
// Mode v2). Solo se acepta medir: la publicidad queda denegada.
const loadGoogle = (id) => {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // gtm.js espera el objeto arguments, no un arreglo.
    window.dataLayer.push(arguments);
  };
  window.gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  window.gtag("js", new Date());
  loadScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`);
};

const loadClarity = (id) => {
  window.clarity = window.clarity || function clarity() {
    (window.clarity.q = window.clarity.q || []).push(arguments);
  };
  window.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "granted" });
  loadScript(`https://www.clarity.ms/tag/${encodeURIComponent(id)}`);
};

export default defineNuxtPlugin(() => {
  const { gtmId, clarityId } = useRuntimeConfig().public;
  const consent = useConsentStore();
  const tab = useSessionStorage(TAB_KEY, false);
  let running = false;

  consent.load();
  if (!consent.analytics) clearCookies();
  if (isPrivateRoute(location.pathname)) tab.value = true;

  useRouter().beforeEach((to) => {
    if (!isPrivateRoute(to.path)) return;
    if (!running) {
      tab.value = true;
      return;
    }
    window.location.assign(to.fullPath);
    return false;
  });

  watch(() => consent.analytics, (accepted) => {
    if (running && !accepted) return window.location.reload();
    if (running || !accepted || tab.value || import.meta.dev) return;
    running = true;
    if (gtmId) loadGoogle(gtmId);
    if (clarityId) loadClarity(clarityId);
  }, { immediate: true });

  // La decisión pudo cambiar en otra pestaña o antes de volver con "atrás".
  useEventListener(document, "visibilitychange", () => {
    if (document.visibilityState === "visible") consent.load();
  });
  useEventListener(window, "pageshow", (event) => {
    if (event.persisted) consent.load();
  });
});
