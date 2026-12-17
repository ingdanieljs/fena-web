<template>
  <section class="feature-one">
      <div class="container">
          <div class="section-title text-center sec-title-animation animation-style1">
              <h2 v-title-animation class="section-title__title title-animation">La natación al servicio <br>de <span>todos</span>
              </h2>
          </div>
          <div class="row">
              <!--Feature One Single Start-->
              <div v-wow class="col-xl-4 col-lg-4 wow fadeInLeft" data-wow-delay="100ms">
                  <div class="feature-one__single">
                      <div class="feature-one__count"></div>
                      <div class="feature-one__icon">
                          <span class="icon-stopwatch"></span>
                      </div>
                      <div class="feature-one__content">
                          <div
class="feature-one__content-bg"
                              style="background-image: url(/assets/images/backgrounds/feature-one-content-bg.jpg);">
                          </div>
                          <span class="feature-one__sub-title">Promovemos</span>
                          <h3 class="feature-one__title"><NuxtLink to="/modalidades">Protección al deportista</NuxtLink></h3>
                          <p class="feature-one__text">Velamos por el bienestar y los derechos de cada atleta.</p>
                          <div class="feature-one__read-more">
                              <NuxtLink to="/modalidades">Leer más<span class="far fa-chevron-right"></span></NuxtLink>
                          </div>
                      </div>
                  </div>
              </div>
              <!--Feature One Single End-->
              <!--Feature One Single Start-->
              <div v-wow class="col-xl-4 col-lg-4 wow fadeInUp" data-wow-delay="200ms">
                  <div class="feature-one__single">
                      <div class="feature-one__count"></div>
                      <div class="feature-one__icon">
                          <span class="icon-education"></span>
                      </div>
                      <div class="feature-one__content">
                          <div
class="feature-one__content-bg"
                              style="background-image: url(/assets/images/backgrounds/feature-one-content-bg.jpg);">
                          </div>
                          <span class="feature-one__sub-title">Promovemos</span>
                          <h3 class="feature-one__title"><NuxtLink to="/modalidades">Competencia justa</NuxtLink></h3>
                          <p class="feature-one__text">Garantizamos reglas claras y juego limpio en cada evento.</p>
                          <div class="feature-one__read-more">
                              <NuxtLink to="/modalidades">Leer más<span class="far fa-chevron-right"></span></NuxtLink>
                          </div>
                      </div>
                  </div>
              </div>
              <!--Feature One Single End-->
              <!--Feature One Single Start-->
              <div v-wow class="col-xl-4 col-lg-4 wow fadeInRight" data-wow-delay="300ms">
                  <div class="feature-one__single">
                      <div class="feature-one__count"></div>
                      <div class="feature-one__icon">
                          <span class="icon-online-course"></span>
                      </div>
                      <div class="feature-one__content">
                          <div
class="feature-one__content-bg"
                              style="background-image: url(/assets/images/backgrounds/feature-one-content-bg.jpg);">
                          </div>
                          <span class="feature-one__sub-title">Promovemos</span>
                          <h3 class="feature-one__title"><NuxtLink to="/modalidades">Desarrollo técnico</NuxtLink></h3>
                          <p class="feature-one__text">Impulsamos la formación deportiva y el alto rendimiento.</p>
                          <div class="feature-one__read-more">
                              <NuxtLink to="/modalidades">Leer más<span class="far fa-chevron-right"></span></NuxtLink>
                          </div>
                      </div>
                  </div>
              </div>
              <!--Feature One Single End-->
          </div>
      </div>
  </section>
</template>
