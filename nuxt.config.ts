import clubes from "./app/data/clubes.json";

// Estilos de la plantilla (app/assets/css) y, al final, los del proyecto
// (main.css). El orden importa: cada hoja pisa a las anteriores. Nuxt los
// empaqueta en un solo archivo minificado, con hash en el nombre (caché larga).
// denuncias.css solo lo cargan las páginas de /denuncias.
const css = [
  "bootstrap.min.css",
  "animate.min.css",
  "custom-animate.css",
  "font-awesome-all.css",
  "odometer.min.css",
  "flaticon.css",
  "style.css",
  "responsive.css",
].map((file) => `~/assets/css/${file}`);

// Formularios de denuncias (JS propio, sin jQuery). Se carga al final del
// body sin defer para que window.FenaDenuncias exista antes de que Nuxt
// hidrate la app; lo inicia app/plugins/denuncias.client.js.
const js = [
  "denuncias.js",
];

// Fuentes del primer pantallazo (títulos y texto): se piden junto con el CSS
// para que el texto no espere. Las demás (cursiva, latin-ext) se piden si
// la página las usa.
const fonts = [
  "afacad-flux-latin.woff2",
  "dm-sans-latin.woff2",
];

// Caché del navegador para los archivos de public/assets, que no llevan hash
// en el nombre: 30 días. Si se reemplaza uno, conviene cambiarle el nombre.
// (Lo de /_nuxt lleva hash y Nitro ya lo sirve con caché de un año.)
const assetCache = { headers: { "cache-control": "public, max-age=2592000" } };

export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  ssr: true,
  modules: ["@nuxt/eslint", "@pinia/nuxt", "@vueuse/nuxt", "@nuxtjs/seo"],
  // components/layout/AppHeader.vue se usa como <AppHeader>, sin prefijo de carpeta.
  components: [{ path: "~/components", pathPrefix: false }],
  app: {
    head: {
      // El idioma (<html lang>) y la descripción por defecto salen de `site`
      // (más abajo); el título y lo propio de cada página, de usePageSeo.
      // charset y viewport los pone Nuxt.
      meta: [
        { name: "theme-color", content: "#0B1542" },
      ],
      link: [
        { rel: "icon", href: "/favicon/favicon.ico", sizes: "48x48" },
        { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon/favicon-32x32.png" },
        { rel: "icon", type: "image/png", sizes: "16x16", href: "/favicon/favicon-16x16.png" },
        { rel: "apple-touch-icon", sizes: "180x180", href: "/favicon/apple-touch-icon.png" },
        { rel: "manifest", href: "/favicon/site.webmanifest" },
        ...fonts.map((file) => ({
          rel: "preload", as: "font", type: "font/woff2", href: `/assets/fonts/${file}`, crossorigin: "",
        })),
      ],
      script: js.map((file) => ({ src: `/assets/js/${file}`, tagPosition: "bodyClose" })),
    },
  },
  css: [...css, "~/assets/main.css"],
  // Google Tag Manager y Microsoft Clarity (app/plugins/analytics.client.js):
  // se cambian con NUXT_PUBLIC_GTM_ID y NUXT_PUBLIC_CLARITY_ID al compilar o al
  // arrancar; vacías no cargan nada. Solo cargan si la persona acepta las cookies.
  runtimeConfig: {
    public: {
      gtmId: "GTM-TGFWD4CD",
      clarityId: "zwqlgr9tjt",
    },
  },
  // SEO (@nuxtjs/seo). `site` es la ficha del sitio que comparten todos sus
  // módulos: URL canónica, etiquetas para compartir, robots.txt, sitemap y
  // datos estructurados.
  //  - El dominio NO va aquí: se define con la variable NUXT_SITE_URL (sin
  //    barra final, ej. https://midominio.ec) al compilar y al arrancar. Sin
  //    ella se usa el dominio de cada petición y las páginas pre-generadas
  //    quedan con rutas relativas. En Netlify se toma solo de su variable URL.
  //  - Solo se deja indexar el build de producción. Un entorno de pruebas se
  //    excluye con NUXT_SITE_ENV=staging o NUXT_SITE_INDEXABLE=false.
  site: {
    name: "Federación Ecuatoriana de Natación",
    description: "Federación Ecuatoriana de Natación (FENA): organismo rector de la natación, aguas abiertas, clavados, polo acuático, natación artística y masters en Ecuador.",
    defaultLocale: "es-EC",
  },
  // robots.txt y <meta name="robots"> salen solos. Lo que no deba indexarse se
  // marca en routeRules con `robots: false` (ver /api más abajo): el buscador
  // puede leerlo pero no lo lista. No se bloquea en robots.txt, porque una
  // ruta bloqueada ahí no llega a leer el "noindex".
  //
  // /sitemap.xml: las páginas fijas entran solas; las que salen de datos
  // (noticias, eventos, atletas…) las lista server/api/__sitemap__/urls.js.
  sitemap: {
    sources: ["/api/__sitemap__/urls"],
  },
  // Partes del paquete que no se usan (cada una se activa quitando su línea):
  //  - ogImage: imágenes para compartir generadas al vuelo. Aquí se usan fotos
  //    reales (la de cada noticia o evento, o la del sitio; ver usePageSeo). Activarlo
  //    pide instalar un renderizador: `pnpm exec nuxt-og-image enable takumi`.
  //  - aiReady: publica /llms.txt y una versión Markdown de cada página para
  //    asistentes de IA. Es una decisión de contenido de la federación.
  //  - skewProtection: avisa a quien tiene el sitio abierto durante un
  //    despliegue. No es SEO y necesita guardar los builds anteriores.
  ogImage: false,
  aiReady: false,
  skewProtection: false,
  // Verificador de enlaces: en desarrollo avisa de enlaces a rutas que no
  // existen (regla de ESLint link-checker/valid-route). Al compilar no corre:
  // solo revisa las páginas pre-generadas y, por cada enlace a una que no lo
  // está, consulta el dominio público (minutos de build y falsos errores).
  linkChecker: { runOnBuild: false },
  nitro: {
    // Pre-genera .br/.gz de .output/public para que el server de Node (Docker/Dokploy)
    // los sirva según Accept-Encoding. En Netlify no hace falta: comprime al vuelo.
    compressPublicAssets: !process.env.NETLIFY,
    // Páginas de cada club y de cada nadador: los listados cargan por tandas
    // (scroll infinito), así que el rastreador del build solo vería la primera.
    prerender: {
      // En Netlify cada página se escribe como /noticias.html y no como
      // /noticias/index.html: con la carpeta, Netlify redirige /noticias a
      // /noticias/ y contradice a la URL canónica y al sitemap, que van sin
      // barra final. El servidor de Node sí necesita la carpeta (no redirige).
      autoSubfolderIndex: !process.env.NETLIFY,
      routes: clubes.flatMap((club) => [
        `/atletas/clubes/${club.slug}`,
        ...club.athletes.map((athlete) => `/atletas/clubes/${club.slug}/${athlete.id}`),
      ]),
    },
  },
  // Páginas de demo de la plantilla que se borraron: sus URLs llevan a la
  // sección real (servidor Node). En Netlify, lo mismo va en public/_redirects.
  routeRules: {
    "/assets/images/**": assetCache,
    "/assets/fonts/**": assetCache,
    "/assets/videos/**": assetCache,
    "/favicon/**": assetCache,
    // Rutas de servidor (datos del sitemap y, más adelante, CMS): no se indexan.
    "/api/**": { robots: false },
    "/modalidades": { redirect: { to: "/calendario", statusCode: 301 } },
    "/modalidades/**": { redirect: { to: "/calendario", statusCode: 301 } },
    "/documentos": { redirect: { to: "/institucion/documentos", statusCode: 301 } },
    "/documentos/**": { redirect: { to: "/institucion/documentos", statusCode: 301 } },
    "/noticias/boletines": { redirect: { to: "/noticias", statusCode: 301 } },
    "/noticias/derecha": { redirect: { to: "/noticias", statusCode: 301 } },
    "/noticias/izquierda": { redirect: { to: "/noticias", statusCode: 301 } },
    "/testimonios": { redirect: { to: "/", statusCode: 301 } },
    "/afiliacion": { redirect: { to: "/contacto", statusCode: 301 } },
    // Los cursos viven en la academia.
    "/cursos": { redirect: { to: "/academia", statusCode: 301 } },
    // Curso en "Próximamente" (soon en data/academia.js): sin página por ahora.
    // 302 porque la dirección volverá a usarse.
    "/academia/curso-deporte-seguro": { redirect: { to: "/academia", statusCode: 302 } },
  },
  // /favicon.ico → /favicon/favicon.ico se redirige en Netlify (public/_redirects):
  // como routeRule, el sitio estático la generaba como una carpeta con HTML.
});
