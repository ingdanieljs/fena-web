<script setup>
// Mientras el video carga se ve el fondo blanco con el degradado azul
// (.video-banner__overlay); con el primer cuadro listo (loadeddata) el video
// aparece con un fundido. El video puede cargar antes de que Vue hidrate la
// página: por eso también se revisa readyState al montar.
const video = ref(null);
const ready = ref(false);
const show = () => (ready.value = true);
onMounted(() => {
  if (video.value?.readyState >= 2) show();
});
</script>

<template>
  <section id="home" class="main-slider-two video-banner" aria-label="Federación Ecuatoriana de Natación">
      <div class="video-banner__media" aria-hidden="true">
          <video
            ref="video" :class="{ 'is-ready': ready }" autoplay muted loop playsinline preload="auto"
            @loadeddata="show">
              <source src="/assets/videos/banner.webm" type="video/webm">
          </video>
      </div>
      <div class="video-banner__overlay"></div>
      <div class="container video-banner__content">
          <div class="main-slider-two__content">
              <div class="main-slider-two__sub-title-box">
                  <div class="main-slider-two__sub-title-shape"></div>
                  <p class="main-slider-two__sub-title">Organismo rector de la natación</p>
                  <div class="main-slider-two__sub-title-shape"></div>
              </div>
              <h1 class="main-slider-two__title">Impulsamos el desarrollo de la<br>
                  natación y las <span>disciplinas acuáticas</span>
              </h1>
              <p class="main-slider-two__text">Organizamos, regulamos y promovemos la natación,
                  aguas abiertas, clavados, polo acuático, natación artística y masters,
                  fortaleciendo la formación deportiva en todo el país.</p>
              <div class="main-slider-two__btn-box">
                  <NuxtLink to="/modalidades" class="thm-btn">Ver calendario
                      <span class="far fa-chevron-right"></span>
                  </NuxtLink>
              </div>
          </div>
      </div>
  </section>
</template>
