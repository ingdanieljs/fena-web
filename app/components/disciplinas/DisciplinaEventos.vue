<script setup>
// Eventos de una disciplina (/disciplinas/[slug]) sobre fondo crema, con las
// tarjetas de las modalidades de la home (.home-modalidades__card): foto
// arriba, mitad azul marino abajo y, en lugar del icono, la fecha del evento.
defineProps({
  discipline: { type: Object, required: true },
  events: { type: Array, required: true },
});
</script>

<template>
  <section class="event-hub" aria-labelledby="discipline-events-title">
    <div class="container">
      <div class="event-hub__head">
        <div class="section-title text-left sec-title-animation animation-style2">
          <h2 id="discipline-events-title" class="section-title__title title-animation">
            Eventos de <span>{{ discipline.title }}</span>
          </h2>
        </div>
        <p class="discipline-events__intro">{{ discipline.text }}</p>
      </div>

      <ul v-if="events.length" class="home-modalidades__list">
        <li v-for="event in events" :key="event.slug">
          <NuxtLink :to="`/eventos/${event.slug}`" class="home-modalidades__card">
            <div class="home-modalidades__media discipline-events__media">
              <img
                :src="event.image" alt="" width="1024" height="683" loading="lazy" class="home-modalidades__img"
                :style="event.position ? { objectPosition: event.position } : null">
              <span v-if="event.live" class="home-events__live home-events__live--corner">En vivo</span>
            </div>
            <div class="home-modalidades__body">
              <p class="discipline-events__date">
                <span class="news-card__day">{{ event.day }}</span>
                <span class="news-card__month">{{ event.month }}</span>
              </p>
              <p class="discipline-events__category">{{ event.category }}</p>
              <h3 class="home-modalidades__title">{{ event.title }}</h3>
              <p class="home-modalidades__text discipline-events__place">
                <span class="fas fa-map-marker-alt" aria-hidden="true"></span>{{ event.city }}, Ecuador
              </p>
              <span class="discipline-events__more" aria-hidden="true">
                Ver evento<span class="far fa-chevron-right"></span>
              </span>
            </div>
          </NuxtLink>
        </li>
      </ul>

      <div v-else class="calendar-empty">
        <p>Pronto publicaremos los eventos de {{ discipline.title }}.</p>
        <NuxtLink to="/calendario" class="thm-btn">Ver calendario<span class="far fa-chevron-right"></span></NuxtLink>
      </div>

      <div v-if="events.length" class="discipline-events__footer">
        <NuxtLink to="/calendario" class="thm-btn">Ver calendario completo<span class="far fa-chevron-right"></span></NuxtLink>
      </div>
    </div>
  </section>
</template>
