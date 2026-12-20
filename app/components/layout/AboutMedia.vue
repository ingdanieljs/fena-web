<script setup>
// Composición de fotos de "Comprometidos con el desarrollo" (HomeAbout), que
// ahora usa la sección "El organismo rector" de Institución (InstitucionValues):
// foto principal con video y cifras, y segunda foto. Va dentro de una columna.
</script>

<template>
  <div class="about-two__left">
      <div class="about-two__img-box">
          <div class="about-two__img">
              <img src="/assets/images/img_bank/santiago.webp" :srcset="imageSrcset('/assets/images/img_bank/santiago.webp')" sizes="(max-width: 991px) calc(100vw - 45px), 330px" alt="" width="768" height="1024">
              <div class="about-two__video-link">
                  <VideoPopup href="https://www.youtube.com/watch?v=Get7rqXYrbQ" label="Ver video de la federación">
                      <div class="about-two__video-icon">
                          <span class="fas fa-play" aria-hidden="true"></span>
                          <i class="ripple"></i>
                      </div>
                  </VideoPopup>
              </div>
              <div class="about-two__award-box">
                  <div class="about-two__award-icon">
                      <span class="fas fa-stopwatch" aria-hidden="true"></span>
                  </div>
                  <div class="about-two__award-content">
                      <div class="about-two__award-count">
                          <OdometerCount tag="h3" :value="45" />
                          <span>+</span>
                      </div>
                      <p class="about-two__award-text">Récords nacionales</p>
                  </div>
              </div>
              <div class="about-two__happy-student">
                  <div class="about-two__happy-student-count">
                      <OdometerCount tag="h3" :value="45" />
                      <span>K</span>
                      <span>+</span>
                  </div>
                  <p class="about-two__happy-student-text">Deportistas en todo el país</p>
              </div>
          </div>
          <div class="about-two__img-2">
              <img src="/assets/images/img_bank/img_33.webp" :srcset="imageSrcset('/assets/images/img_bank/img_33.webp')" sizes="(max-width: 991px) calc(100vw - 45px), 330px" alt="" width="1024" height="683">
          </div>
      </div>
  </div>
</template>
