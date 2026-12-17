<script setup>
import events from "~/data/events.js";

// La tarjeta grande es para el evento en vivo; si no hay ninguno, para una
// retransmisión de los 4 más recientes (para que no se quede una vieja), y
// si tampoco, el primero. El mosaico tiene 4 lugares.
const ordered = computed(() => {
  const featured = events.find((event) => event.live) ?? events.slice(0, 4).find((event) => event.stream);
  return (featured ? [featured, ...events.filter((event) => event !== featured)] : events).slice(0, 4);
});

// Video de YouTube en la tarjeta grande (solo si el evento tiene stream): el
// directo con los botones propios o la retransmisión con los de YouTube.
const streamEvent = computed(() => (ordered.value[0].stream ? ordered.value[0] : null));
const playerBox = ref(null);
const { muted, paused, canFullscreen, fullscreen, toggleSound, togglePlay, toggleFullscreen } = useYouTubePlayer(playerBox, {
  videoId: () => streamEvent.value?.stream,
  title: () => `${streamEvent.value?.live ? "Transmisión en vivo" : "Retransmisión"}: ${streamEvent.value?.title}`,
  live: () => Boolean(streamEvent.value?.live),
});
</script>

<template>
  <section id="event" class="home-events" aria-labelledby="home-events-title">
    <div class="container">
      <h2 id="home-events-title" class="visually-hidden">Próximos eventos</h2>
      <ul class="home-events__grid">
        <li
          v-for="(event, index) in ordered"
          :key="event.slug"
          :class="{ 'home-events__stream-item': index === 0 && event.stream }"
        >
          <!-- Directo: el reproductor no puede ir dentro de un link, así que
               el link queda en la franja de información de abajo. -->
          <div v-if="index === 0 && event.stream" class="home-events__card home-events__card--stream">
            <div :class="['home-events__player', { 'home-events__player--replay': !event.live }]">
              <div ref="playerBox" class="home-events__player-frame"></div>
              <div v-if="event.live" class="home-events__player-controls">
                <button
                  type="button"
                  class="home-events__player-btn"
                  :aria-label="paused ? 'Reanudar transmisión' : 'Pausar transmisión'"
                  @click="togglePlay"
                >
                  <span :class="['fas', paused ? 'fa-play' : 'fa-pause']" aria-hidden="true"></span>
                </button>
                <button
                  type="button"
                  class="home-events__player-btn"
                  :aria-label="muted ? 'Activar sonido' : 'Silenciar'"
                  @click="toggleSound"
                >
                  <span :class="['fas', muted ? 'fa-volume-mute' : 'fa-volume-up']" aria-hidden="true"></span>
                </button>
                <button
                  v-if="canFullscreen"
                  type="button"
                  class="home-events__player-btn"
                  :aria-label="fullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'"
                  @click="toggleFullscreen"
                >
                  <span :class="['fas', fullscreen ? 'fa-compress' : 'fa-expand']" aria-hidden="true"></span>
                </button>
              </div>
            </div>
            <NuxtLink :to="`/eventos/${event.slug}`" class="home-events__stream-info">
              <EventBadge :event="event" />
              <h3 class="home-events__title">{{ event.title }}</h3>
              <p class="home-events__summary">{{ event.summary }}</p>
            </NuxtLink>
          </div>

          <NuxtLink v-else :to="`/eventos/${event.slug}`" class="home-events__card">
            <img :src="event.image" alt="" width="1024" height="683" loading="lazy" class="home-events__img">
            <p class="home-events__date">
              <span class="home-events__day">{{ event.day }}</span>
              <span class="home-events__month">{{ event.month }}</span>
            </p>
            <EventBadge :event="event" corner />
            <div class="home-events__content">
              <h3 class="home-events__title">{{ event.title }}</h3>
              <p class="home-events__summary">{{ event.summary }}</p>
            </div>
          </NuxtLink>
        </li>
      </ul>
      <div class="home-events__more">
        <NuxtLink to="/calendario" class="thm-btn">Ver calendario completo<span class="far fa-chevron-right"></span></NuxtLink>
      </div>
    </div>
  </section>
</template>
