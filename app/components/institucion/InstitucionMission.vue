<template>
  <section class="about-two">
      <div class="container">
          <div class="row">
              <div v-wow class="col-xl-6 wow slideInLeft" data-wow-delay="100ms" data-wow-duration="2500ms">
                  <div class="about-two__left">
                      <div class="about-two__img-box">
                          <div class="about-two__img">
                              <img src="/assets/images/resources/about-two-img-1.jpg" alt="">
                              <div class="about-two__video-link">
                                  <VideoPopup href="https://www.youtube.com/watch?v=Get7rqXYrbQ">
                                      <div class="about-two__video-icon">
                                          <span class="fa fa-play" aria-hidden="true"></span>
                                          <i class="ripple"></i>
                                      </div>
                                  </VideoPopup>
                              </div>
                              <div class="about-two__award-box">
                                  <div class="about-two__award-icon">
                                      <span class="icon-trophy"></span>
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
                                  <p class="about-two__happy-student-text">Deportistas federados</p>
                              </div>
                          </div>
                          <div class="about-two__img-2">
                              <img src="/assets/images/resources/about-two-img-2.jpg" alt="">
                          </div>
                      </div>
                  </div>
              </div>
              <div class="col-xl-6">
                  <div class="about-two__right">
                      <div class="section-title text-left sec-title-animation animation-style2">
                          <h2 v-title-animation class="section-title__title title-animation">Comprometidos con el desarrollo y la
                              <span>excelencia</span></h2>
                      </div>
                      <p class="about-two__text">Organizamos, regulamos y promovemos la natación, aguas abiertas,
                          clavados, polo acuático, natación artística y masters. Con clubes afiliados, entrenadores
                          calificados y una visión deportiva nacional, formamos atletas capaces de representar al
                          Ecuador en la competencia internacional.</p>
                      <h3 class="about-two__btg-text">Comprometidos con el desarrollo de las disciplinas
                          acuáticas<span>........</span></h3>
                      <div class="about-two__points-box-inner">
                          <ul class="about-two__points-box">
                              <li>
                                  <div class="icon">
                                      <span class="icon-check-mark"></span>
                                  </div>
                                  <div class="content">
                                      <h3>Competencia nacional e internacional</h3>
                                  </div>
                              </li>
                              <li>
                                  <div class="icon">
                                      <span class="icon-check-mark"></span>
                                  </div>
                                  <div class="content">
                                      <h3>Entrenadores calificados</h3>
                                  </div>
                              </li>
                          </ul>
                          <ul class="about-two__points-box">
                              <li>
                                  <div class="icon">
                                      <span class="icon-check-mark"></span>
                                  </div>
                                  <div class="content">
                                      <h3>Formación deportiva integral</h3>
                                  </div>
                              </li>
                              <li>
                                  <div class="icon">
                                      <span class="icon-check-mark"></span>
                                  </div>
                                  <div class="content">
                                      <h3>Representación del Ecuador</h3>
                                  </div>
                              </li>
                          </ul>
                      </div>
                      <div class="about-two__btn-box">
                          <NuxtLink to="/institucion" class="thm-btn">Ver modalidades<span
                                  class="far fa-chevron-right"></span></NuxtLink>
                      </div>
                  </div>
              </div>
          </div>
      </div>
  </section>
</template>
