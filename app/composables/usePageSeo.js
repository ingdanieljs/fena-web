// Metadatos de cada página para buscadores y para cuando se comparte el
// enlace (WhatsApp, Facebook, X).
//
//   usePageSeo({ title: "Noticias", description: "…" });
//   usePageSeo(() => ({ title: post.value.title, … }));   // datos que cambian
//
// title: sin el sufijo " | FENA" (lo pone app.vue). Vacío en la home.
// description: se recorta a ~160 caracteres, lo que muestra Google.
// image: foto al compartir (ruta de public/); sin image va la del sitio
//   (DEFAULT_IMAGE, 1200×630).
// path: ruta canónica, solo si no es la actual (ej. /noticias/detalle muestra
//   la primera noticia: su canónica es la de esa noticia).
// type: "website" (por defecto) o "article" en las noticias.
// published / modified: fechas (AAAA-MM-DD) de un artículo.
//
// Lo demás lo pone solo el módulo @nuxtjs/seo a partir de esto y de `site`
// (nuxt.config.ts): URL canónica, og:url, og:title, og:description,
// og:site_name, og:locale, twitter:card y el dominio delante de las imágenes.
// Los datos estructurados (schema.org) van con useSchemaOrg en cada página.
//
// No se escriben etiquetas twitter:image: X usa og:image cuando faltan. La
// única propia de X que queda es twitter:card (la pone el módulo), que es la
// que pide la tarjeta de imagen grande.
const DEFAULT_IMAGE = {
  url: "/assets/images/resources/compartir.jpg",
  width: 1200,
  height: 630,
  type: "image/jpeg",
  alt: "Bandera de la Federación Ecuatoriana de Natación",
};
const MAX_DESCRIPTION = 160;

const clip = (text = "") => {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= MAX_DESCRIPTION) return clean;
  return `${clean.slice(0, clean.lastIndexOf(" ", MAX_DESCRIPTION - 1)).replace(/[.,;:·—-]+$/, "")}…`;
};

export const usePageSeo = (input) => {
  const page = computed(() => toValue(input));
  const canonical = createSitePathResolver({ absolute: true })(computed(() => page.value.path ?? ""));

  useSeoMeta({
    title: () => page.value.title ?? "",
    description: () => clip(page.value.description) || undefined,
    ogImage: () => page.value.image || DEFAULT_IMAGE,
    ogType: () => page.value.type ?? "website",
    articlePublishedTime: () => page.value.published,
    articleModifiedTime: () => page.value.modified ?? page.value.published,
  });
  useHead({
    link: () => (page.value.path ? [{ rel: "canonical", href: canonical.value }] : []),
  });
};
