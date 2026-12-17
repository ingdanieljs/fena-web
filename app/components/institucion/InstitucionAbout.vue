<template>
  <section class="about-one">
      <div class="about-one__bg" style="background-image: url(/assets/images/backgrounds/about-one-bg.jpg);"></div>
      <div class="container">
          <div class="row">
              <div class="col-xl-5"></div>
              <div class="col-xl-7">
                  <div class="about-one__right">
                      <div class="about-one__right-shape-1">
                          <img src="/assets/images/shapes/about-one-right-shape-1.png" alt="">
                      </div>
                      <div class="section-title text-left sec-title-animation animation-style2">
                          <h2 v-title-animation class="section-title__title title-animation">Impulsamos el desarrollo de la
                              natación en <span>Ecuador</span>.</h2>
                      </div>
                      <p class="about-one__text">FENA es el organismo rector de la natación en Ecuador.
                          Planifica, dirige, regula y promueve el desarrollo de las disciplinas acuáticas,
                          impulsando la formación deportiva, la competencia nacional e internacional y la
                          representación del Ecuador.</p>
                      <h3 class="about-one__text-2"><span class="icon-graduate"></span>Comprometidos con el
                          desarrollo de las disciplinas acuáticas.</h3>
                      <div class="about-one__points-box">
                          <ul class="about-one__points list-unstyled">
                              <li>
                                  <div class="icon">
                                      <span class="icon-check-mark"></span>
                                  </div>
                                  <h3>Masificación</h3>
                              </li>
                              <li>
                                  <div class="icon">
                                      <span class="icon-check-mark"></span>
                                  </div>
                                  <h3>Transparencia</h3>
                              </li>
                          </ul>
                          <ul class="about-one__points list-unstyled">
                              <li>
                                  <div class="icon">
                                      <span class="icon-check-mark"></span>
                                  </div>
                                  <h3>Desarrollo técnico</h3>
                              </li>
                              <li>
                                  <div class="icon">
                                      <span class="icon-check-mark"></span>
                                  </div>
                                  <h3>Representación internacional</h3>
                              </li>
                          </ul>
                      </div>
                      <div class="about-one__btn-and-video">
                          <div class="about-one__btn-box">
                              <NuxtLink to="/institucion" class="thm-btn">Conoce más<span
                                      class="far fa-chevron-right"></span></NuxtLink>
                          </div>
                          <div class="about-one__video-link">
                              <VideoPopup href="https://www.youtube.com/watch?v=Get7rqXYrbQ">
                                  <div class="about-one__video-icon">
                                      <span class="fa fa-play" aria-hidden="true"></span>
                                      <i class="ripple"></i>
                                  </div>
                              </VideoPopup>
                              <h4 class="about-one__video-title">Ver video</h4>
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      </div>
  </section>
</template>
