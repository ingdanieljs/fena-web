<script setup>
import brand from "~/constants/brand.js";
import infoContact from "~/constants/infoContact.js";
import socials from "~/constants/socials.js";

useHead({
  titleTemplate: (title) =>
    title ? `${title} | FENA` : "FENA | Federación Ecuatoriana de Natación",
  bodyAttrs: { class: "custom-cursor" },
});

const { url: siteUrl } = useSiteConfig();

// Ficha de la federación para buscadores (schema.org): nombre, logo, contacto
// y redes oficiales. El módulo la enlaza como autora del sitio, de cada página
// y de cada noticia. Las rutas (logo) llevan el dominio de `site.url`.
useSchemaOrg([
  defineOrganization({
    "@type": ["Organization", "SportsOrganization"],
    name: brand.name,
    alternateName: "FENA",
    sport: "Natación",
    logo: brand.logo,
    email: infoContact.email.label,
    telephone: infoContact.phone.url.replace("tel:", ""),
    address: {
      streetAddress: infoContact.address,
      addressLocality: "Guayaquil",
      addressCountry: "EC",
    },
    sameAs: socials.map((social) => social.url),
  }),
  // Nombre del sitio que Google muestra sobre el resultado. alternateName: los
  // que puede usar si no elige el principal, en orden; el dominio va al final.
  defineWebSite({
    name: brand.name,
    alternateName: ["FENA", "FENA Ecuador", "Ecuador Aquatics", siteUrl && new URL(siteUrl).host].filter(Boolean),
  }),
]);
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
