<script setup>
// El video arranca solo. Mientras llega se ve su primer cuadro (poster): es la
// imagen más grande de la primera pantalla (LCP), así que se pide con
// prioridad alta desde el <head>. El poster es el fotograma 0 del video, por
// eso no se nota el cambio cuando empieza a reproducirse. Si se cambia el
// video, hay que volver a sacarlo, y también el recorte para teléfonos:
//   ffmpeg -i banner.webm -frames:v 1 -c:v libwebp -quality 72 banner-poster.webp
//   ffmpeg -i banner.webm -vf "crop=752:720:(in_w-752)/2:0" -c:v libvpx-vp9 -b:v 600k -an banner-mobile.webm
const poster = "/assets/images/backgrounds/banner-poster.webp";
useHead({
  link: [{ rel: "preload", as: "image", type: "image/webp", href: poster, fetchpriority: "high" }],
});
</script>

<template>
  <!-- Solo el video. El <h1> es el título de la home para buscadores y
       lectores de pantalla; no se ve. -->
  <section id="home" class="main-slider-two video-banner" aria-labelledby="home-title">
      <h1 id="home-title" class="visually-hidden">FENA · Federación Ecuatoriana de Natación</h1>
      <div class="video-banner__media" aria-hidden="true">
          <video autoplay muted loop playsinline preload="auto" :poster="poster" width="1280" height="720">
              <!-- En teléfonos (≤ 480 px) va un recorte del centro, que es lo
                   único que se ve ahí: 2,2 MB en vez de 3,7. El de escritorio va
                   primero para que un navegador que no entiende `media` lo tome. -->
              <source src="/assets/videos/banner.webm" type="video/webm" media="(min-width: 481px)">
              <source src="/assets/videos/banner-mobile.webm" type="video/webm">
          </video>
      </div>
      <div class="video-banner__overlay"></div>
  </section>
</template>
