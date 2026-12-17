<script setup>
// Eventos de una disciplina (/disciplinas/[slug]) sobre fondo crema, con la
// tarjeta EventCard (la misma del calendario).
// Sin eventos la sección no se muestra. tone: fondo "cream" (por defecto) o
// "white", para alternar con la sección anterior.
defineProps({
  discipline: { type: Object, required: true },
  events: { type: Array, required: true },
  tone: { type: String, default: "cream" },
});
</script>

<template>
  <section
    v-if="events.length" id="eventos" :class="['event-hub', 'discipline-section', { 'event-hub--white': tone === 'white' }]"
    aria-labelledby="discipline-events-title">
    <div class="container">
      <div class="event-hub__head">
        <div class="section-title text-left sec-title-animation animation-style2">
          <h2 id="discipline-events-title" v-title-animation class="section-title__title title-animation">
            Eventos de <span>{{ discipline.title }}</span>
          </h2>
        </div>
        <p class="discipline-events__intro">{{ discipline.text }}</p>
      </div>

      <ul class="home-modalidades__list">
        <li v-for="event in events" :key="event.slug">
          <EventCard :event="event" />
        </li>
      </ul>

      <div class="discipline-events__footer">
        <NuxtLink to="/calendario" class="thm-btn">Ver calendario completo<span class="far fa-chevron-right"></span></NuxtLink>
      </div>
    </div>
  </section>
</template>
