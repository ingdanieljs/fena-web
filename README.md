# fena-web

Sitio de la Federación Ecuatoriana de Natación en Nuxt 4. Migrado desde `../fena-web` (HTML estático, plantilla Eduvers) y organizado como `capia-web`.

## Comandos

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build      # servidor Node (.output/server/index.mjs), ver Dockerfile
pnpm generate   # sitio estático en .output/public (Netlify)
pnpm lint
```

## Estructura

```
app/
  app.vue                  título base y layout
  layouts/default.vue      header, footer, menú móvil, sidebar, scroll-to-top
  pages/                   una carpeta por sección; [slug].vue para los detalles
  components/
    layout/                piezas compartidas (AppHeader, HeaderNav, AppFooter, PageHeader, CtaHighlights…)
    home/                  secciones de la home
    news/                  NewsCard
    <página>/              secciones propias de cada página (institucion, noticias, denuncias…)
  constants/               menú, contacto, redes, logos y textos de CtaHighlights
  data/                    contenido de ejemplo (noticias, eventos, cifras) hasta tener backend
  stores/ui.js             estado de sidebar y menú móvil
  plugins/                 directivas v-wow y v-title-animation (animaciones de la plantilla)
  assets/css/              CSS de la plantilla (purgado) y main.css con los estilos propios
public/assets/             fuentes, imágenes, videos y el JS de denuncias y odometer
scripts/                   generadores de datos e imágenes (se corren a mano con python3)
```

## Cómo se trabaja

- **Menú, contacto y redes**: se cambian una sola vez en `app/constants/`. El header, el menú sticky, el menú móvil, el sidebar y el footer leen de ahí.
- **Logos**: `brand.logo` (letras azules) en fondo claro; `brand.logoWhite` (letras blancas) en fondo azul.
- **Página nueva**: crear `app/pages/<ruta>/index.vue` con `usePageSeo({ title, description })`, `<PageHeader title="…" />`, sus secciones y `<CtaHighlights :items="…" />`.
- **SEO** (`@nuxtjs/seo`, configurado en `nuxt.config.ts`):
  - El dominio va en la variable `NUXT_SITE_URL` (ej. `https://midominio.ec`), al compilar y al arrancar (en Netlify se toma solo de su variable `URL`). De ahí salen la URL canónica, las etiquetas para compartir, `/robots.txt`, `/sitemap.xml` y los datos estructurados.
  - Cada página pone su título, descripción e imagen con `usePageSeo` (`app/composables/usePageSeo.js`). La imagen por defecto al compartir es `public/assets/images/resources/compartir.jpg` (1200×630).
  - Las páginas de ruta fija entran solas al sitemap. Las que salen de datos (noticias, eventos, atletas…) se listan en `server/api/__sitemap__/urls.js`.
  - Datos estructurados (schema.org) con `useSchemaOrg`: la federación en `app/app.vue`, el breadcrumb en `PageHeader`, y noticia, evento y preguntas frecuentes en su página.
  - Solo se indexa el build de producción. Un entorno de pruebas se excluye con `NUXT_SITE_INDEXABLE=false`. Para sacar una página: `routeRules: { "/ruta/**": { robots: false } }`.
  - En `pnpm dev`, `robots.txt` bloquea todo a propósito; `?mockProductionEnv` en cualquier URL muestra lo que saldrá en producción.
- **Cookies y medición**: Google Tag Manager y Microsoft Clarity (`app/plugins/analytics.client.js`) solo cargan si la persona acepta en el aviso de cookies (`CookieConsent.vue`; la decisión, en `app/stores/consent.js`). Nunca cargan en `/denuncias` ni en `pnpm dev`. Si en GTM se agrega algo distinto de medición (por ejemplo publicidad), hay que sumar su categoría al aviso y subir `VERSION` en el store.
- **Contenido repetido** (tarjetas, listas): poner los datos en `app/data/` y recorrerlos con `v-for`, como en `HomeNews`, `HomeEvents`, `HomeFeatures` y `HomeCounter`. Cuando exista la API, se reemplaza el import de `data/` por la llamada.
- **Animaciones**: no hay jQuery ni GSAP. Aparición al hacer scroll con `v-wow` (y `class="wow fadeInUp"`), títulos con `v-title-animation` y contadores con `<OdometerCount>`.
- **Estilos**: la plantilla está en `app/assets/css/style.css` (paleta en `:root`: azul `#0B1542`, rojo `#E3292C`, amarillo `#FAEE25`). Estilos propios en `app/assets/main.css`.
  - El CSS de la plantilla (`bootstrap.min.css`, `style.css`, `responsive.css`, `animate.min.css`, `custom-animate.css`) está **purgado**: solo quedan las clases que la web usa. Si se usa una clase de Bootstrap o de la plantilla que no aparece en el sitio, no va a tener estilo: hay que escribirla en `main.css`. Font Awesome y flaticon están completos (ver `docs/specs/recorte-fuentes-iconos.md`).
- **Fotos** (`public/assets/images/img_bank/`): cada una tiene una copia al 75 % (`img_1-768w.webp`) para `srcset`. Al agregar o cambiar fotos, correr `python3 scripts/image-variants.py` (necesita ImageMagick) y, en el `<img>`, usar `:srcset="imageSrcset(src)"` con un `sizes` del ancho que ocupa en pantalla.
- **Video del inicio**: `banner.webm` en escritorio y `banner-mobile.webm` (recorte central) en teléfonos. Si se cambia el video, los comandos para rehacer el póster y el recorte están en `HomeBanner.vue`.

## Pendiente

- Las secciones de las páginas interiores se migraron tal cual desde el HTML. Conviene pasarlas a datos + `v-for` a medida que se toquen, como en la home.
- Los formularios no envían nada todavía (sin backend). El canal de denuncias es una demo que guarda en `localStorage`.
