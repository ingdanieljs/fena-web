<script setup>
const points = [
  { icon: "fas fa-award", text: "Eventos avalados y reconocidos" },
  { icon: "fas fa-user-check", text: "Jueces y entrenadores certificados" },
  { icon: "fas fa-chart-line", text: "Desarrollo técnico y alto rendimiento" },
  { icon: "fas fa-seedling", text: "Formación de futuras promesas" },
];
</script>

<template>
  <section id="about" class="about-two">
      <div class="container">
          <div class="row">
              <div v-wow class="col-xl-6 wow slideInLeft" data-wow-delay="100ms" data-wow-duration="2500ms">
                  <AboutMedia />
              </div>
              <div class="col-xl-6">
                  <div class="about-two__right">
                      <div class="section-title text-left sec-title-animation animation-style2">
                          <h2 v-title-animation class="section-title__title title-animation">Comprometidos con el desarrollo y la
                              <span>excelencia deportiva</span>
                          </h2>
                      </div>
                      <p class="about-two__text">FENA es el organismo rector de la natación en Ecuador. Planifica,
                          dirige, regula y promueve el desarrollo de las disciplinas acuáticas, impulsando la
                          formación deportiva, la competencia nacional e internacional y la representación
                          del Ecuador en todo el mundo.</p>
                      <h3 class="about-two__btg-text">Un compromiso con la excelencia en el deporte
                          acuático</h3>
                      <ul class="about-two__points">
                          <li v-for="point in points" :key="point.text">
                              <span class="about-two__points-icon">
                                  <span :class="point.icon" aria-hidden="true"></span>
                              </span>
                              {{ point.text }}
                          </li>
                      </ul>
                      <div class="about-two__btn-box">
                          <NuxtLink to="/institucion" class="thm-btn">Conoce la federación<span
                                  class="far fa-chevron-right"></span></NuxtLink>
                      </div>
                  </div>
              </div>
          </div>
      </div>
  </section>
</template>
