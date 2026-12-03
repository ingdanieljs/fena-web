<script setup>
// Sección de una disciplina que aún no tiene datos (Ranking, Circuitos,
// Máster): título, qué tendrá y la marca "En preparación". Cuando haya datos,
// se reemplaza por su componente propio.
defineProps({
  id: { type: String, required: true },
  icon: { type: String, required: true },
  content: { type: Object, required: true },
  tone: { type: String, default: "white" },
});
</script>

<template>
  <section :id="id" :class="['discipline-extra', { 'discipline-extra--cream': tone === 'cream' }]" :aria-labelledby="`${id}-title`">
    <div class="container">
      <div class="discipline-extra__inner">
        <div class="discipline-extra__intro">
          <p class="discipline-extra__tag"><span class="far fa-clock" aria-hidden="true"></span>En preparación</p>
          <h2 :id="`${id}-title`" class="section-title__title discipline-extra__title">{{ content.title }}</h2>
          <p class="discipline-extra__text">{{ content.text }}</p>
          <NuxtLink v-if="content.link" :to="content.link.to" class="thm-btn">
            {{ content.link.label }}<span class="far fa-chevron-right"></span>
          </NuxtLink>
        </div>
        <div class="discipline-extra__card">
          <span class="discipline-extra__icon" aria-hidden="true"><span :class="icon"></span></span>
          <p class="discipline-extra__card-title">Lo que encontrarás aquí</p>
          <ul class="discipline-extra__items">
            <li v-for="item in content.items" :key="item.text">
              <span :class="item.icon" aria-hidden="true"></span>{{ item.text }}
            </li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>
