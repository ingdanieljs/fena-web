<script setup>
// Tarjeta de un curso anunciado (upcomingCourses en data/academia.js): la de
// AcademiaCourseCard, atenuada, con la marca "Próximamente" y sin enlace.
defineProps({
  course: { type: Object, required: true },
});
</script>

<template>
  <article class="home-modalidades__card is-disabled">
    <div class="home-modalidades__media academy-card__media">
      <img
        :src="course.image" :srcset="imageSrcset(course.image)" sizes="(max-width: 767px) calc(100vw - 45px), (max-width: 1199px) 50vw, 415px"
        alt="" width="1024" height="683" loading="lazy" class="home-modalidades__img"
        :style="course.position ? { objectPosition: course.position } : null">
      <span class="academy-card__tag academy-card__tag--soon">Próximamente</span>
    </div>
    <div class="home-modalidades__body academy-card__body">
      <h3 class="home-modalidades__title academy-card__title">{{ course.title }}</h3>
      <p v-if="course.text" class="home-modalidades__text">{{ course.text }}</p>
      <p v-if="course.teacher" class="academy-card__teacher">
        <span class="fas fa-chalkboard-teacher" aria-hidden="true"></span>
        <span><span class="visually-hidden">Imparte: </span>{{ course.teacher }}</span>
      </p>
    </div>
  </article>
</template>
