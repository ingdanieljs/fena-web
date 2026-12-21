<script setup>
// Tarjeta de curso de la academia, con el estilo de las tarjetas de eventos
// (.home-modalidades__card): foto arriba, mitad azul marino abajo y el área
// del curso montada sobre la foto. Lecciones y duración salen del temario.
const props = defineProps({
  course: { type: Object, required: true },
});

const stats = computed(() => courseStats(props.course));
</script>

<template>
  <NuxtLink :to="`/academia/${course.slug}`" class="home-modalidades__card academy-card">
    <div class="home-modalidades__media academy-card__media">
      <img
        :src="course.image" :srcset="imageSrcset(course.image)" sizes="(max-width: 767px) calc(100vw - 45px), (max-width: 1199px) 50vw, 415px"
        alt="" width="1024" height="683" loading="lazy" class="home-modalidades__img"
        :style="course.position ? { objectPosition: course.position } : null">
      <span class="academy-card__tag">{{ course.category }}</span>
    </div>
    <div class="home-modalidades__body academy-card__body">
      <h3 class="home-modalidades__title academy-card__title">{{ course.title }}</h3>
      <p class="home-modalidades__text">{{ course.summary }}</p>
      <ul class="academy-meta">
        <li><span class="fas fa-book-open" aria-hidden="true"></span>{{ plural(stats.lessons, "lección", "lecciones") }}</li>
        <li><span class="fas fa-clock" aria-hidden="true"></span>{{ stats.duration }}</li>
        <li><span class="fas fa-signal" aria-hidden="true"></span>{{ course.level }}</li>
      </ul>
      <div class="academy-card__footer">
        <span class="academy-card__price">{{ course.price }}</span>
        <span class="discipline-events__more academy-card__more" aria-hidden="true">
          Ver curso<span class="far fa-chevron-right"></span>
        </span>
      </div>
    </div>
  </NuxtLink>
</template>
