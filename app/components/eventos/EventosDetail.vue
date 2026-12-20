<script setup>
import infoContact from "~/constants/infoContact.js";

// Detalle de un evento (data/events.js). En vivo, arriba va el directo con
// los controles propios de la home. Con retransmisiones (videos sin live)
// va la foto, y debajo la lista de retransmisiones (streams,
// utils/eventStreams.js), de la más nueva a la más vieja, con su miniatura,
// fecha (el mismo recuadro que la foto del evento) y nombre: al elegir una,
// la foto se cambia por ese video, con los mismos botones del directo más
// la barra de tiempo; un clic en el video lo pausa o reanuda. Sin videos,
// solo la foto. Debajo de los puntos
// van las tarjetas de resultados (si el evento tiene results) y de la
// convocatoria en PDF.
const props = defineProps({
  event: { type: Object, required: true },
});

const detail = computed(() => props.event.detail ?? {});
const mapSrc = computed(() =>
  `https://www.google.com/maps?q=${encodeURIComponent(detail.value.mapQuery ?? `${props.event.city}, Ecuador`)}&output=embed`);

const info = computed(() => [
  detail.value.fee && { icon: "fas fa-ticket-alt", label: "Inscripción", value: detail.value.fee },
  { icon: "fas fa-calendar-alt", label: "Fecha", value: props.event.date },
  { icon: "fas fa-map-marker-alt", label: "Sede", value: `${props.event.city}, Ecuador` },
  { icon: "fas fa-flag", label: "Categoría", value: `${props.event.discipline} · ${props.event.category}` },
].filter(Boolean));

const streams = computed(() => eventStreams(props.event));
// selected: índice del video elegido; null mientras no se elige ninguno (en
// vivo se ve el directo, que es el último; si no, la foto).
const selected = ref(null);
const currentIndex = computed(() => selected.value ?? streams.value.length - 1);
const current = computed(() => streams.value[currentIndex.value] ?? null);
const showVideo = computed(() => Boolean(current.value) && (Boolean(props.event.live) || selected.value !== null));
const playingLive = computed(() => Boolean(current.value?.live));
// La lista se muestra de la más nueva a la más vieja; index es su lugar en
// streams.
const listed = computed(() => streams.value.map((stream, index) => ({ ...stream, index })).reverse());

const media = useTemplateRef("media");
const play = (index) => {
  selected.value = index;
  // En celular la lista puede quedar debajo del reproductor fuera de vista.
  media.value?.scrollIntoView({ block: "nearest" });
};

const playerBox = ref(null);
const {
  muted, paused, idle, currentTime, duration, canFullscreen, fullscreen,
  toggleSound, togglePlay, tapToggle, toggleFullscreen, seek,
} = useYouTubePlayer(playerBox, {
  videoId: () => current.value?.id,
  title: () => `${playingLive.value ? "Transmisión en vivo" : "Retransmisión"}: ${props.event.title} · ${current.value?.label}`,
  live: () => playingLive.value,
});
const what = computed(() => (playingLive.value ? "transmisión" : "video"));
const progress = computed(() => (duration.value ? (currentTime.value / duration.value) * 100 : 0));
</script>

<template>
  <section class="event-detail">
    <div class="container">
      <div ref="media" :class="['event-detail__media', { 'event-detail__media--stream': showVideo }]">
        <div
          v-if="showVideo"
          :class="['home-events__player', 'event-detail__player', { 'is-idle': idle }]">
          <div ref="playerBox" class="home-events__player-frame" @click="playingLive || tapToggle()"></div>
          <div :class="['home-events__player-controls', { 'home-events__player-controls--replay': !playingLive }]">
            <template v-if="!playingLive">
              <span class="home-events__player-seek" :style="{ '--seek': progress / 100 }">
                <input
                  type="range" class="home-events__player-range" min="0" :max="Math.floor(duration)" step="1"
                  :value="Math.floor(currentTime)" aria-label="Posición del video"
                  :aria-valuetext="`${formatClock(currentTime)} de ${formatClock(duration)}`"
                  @input="seek($event.target.valueAsNumber, false)"
                  @change="seek($event.target.valueAsNumber, true)">
                <span class="home-events__player-swimmer" aria-hidden="true">
                  <span class="fas fa-swimmer"></span>
                </span>
              </span>
              <span class="home-events__player-time" aria-hidden="true">
                {{ formatClock(currentTime) }} / {{ formatClock(duration) }}
              </span>
            </template>
            <button
              type="button" class="home-events__player-btn"
              :aria-label="paused ? `Reanudar ${what}` : `Pausar ${what}`" @click="togglePlay">
              <span :class="['fas', paused ? 'fa-play' : 'fa-pause']" aria-hidden="true"></span>
            </button>
            <button
              type="button" class="home-events__player-btn"
              :aria-label="muted ? 'Activar sonido' : 'Silenciar'" @click="toggleSound">
              <span :class="['fas', muted ? 'fa-volume-mute' : 'fa-volume-up']" aria-hidden="true"></span>
            </button>
            <button
              v-if="canFullscreen" type="button" class="home-events__player-btn"
              :aria-label="fullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'" @click="toggleFullscreen">
              <span :class="['fas', fullscreen ? 'fa-compress' : 'fa-expand']" aria-hidden="true"></span>
            </button>
          </div>
        </div>
        <img
          v-else :src="event.image" alt="" width="1024" height="683" class="event-detail__img" :srcset="imageSrcset(event.image)" sizes="(max-width: 767px) calc(100vw - 45px), 1290px"
          :style="event.position ? { objectPosition: event.position } : null">
        <p class="news-card__date event-detail__date">
          <EventDate :event="event" />
        </p>
        <EventBadge v-if="playingLive" :event="event" corner />
      </div>

      <div v-if="streams.length" class="event-streams" role="group" aria-labelledby="event-streams-title">
        <p id="event-streams-title" class="event-streams__title">Retransmisiones del evento</p>
        <ul class="event-streams__list">
          <li v-for="stream in listed" :key="`${stream.id}-${stream.index}`">
            <button
              type="button" class="event-streams__item"
              :aria-current="showVideo && stream.index === currentIndex ? 'true' : undefined"
              @click="play(stream.index)">
              <span class="event-streams__thumb">
                <img
                  :src="`https://i.ytimg.com/vi/${stream.id}/mqdefault.jpg`" alt=""
                  width="320" height="180" loading="lazy">
                <span class="event-streams__play" aria-hidden="true"><span class="fas fa-play"></span></span>
                <span class="news-card__date event-streams__date">
                  <span class="news-card__day">{{ stream.day }}</span>
                  <span class="news-card__month">{{ stream.month }}</span>
                </span>
                <span v-if="stream.live" class="home-events__live event-streams__live">En vivo</span>
                <span v-if="showVideo && stream.index === currentIndex" class="event-streams__now">
                  <span class="fas fa-play" aria-hidden="true"></span>Reproduciendo
                </span>
              </span>
              <span class="event-streams__body">{{ stream.label }}</span>
            </button>
          </li>
        </ul>
      </div>

      <div class="row">
        <div class="col-xl-8 col-lg-7">
          <p class="news-card__category">{{ event.discipline }} · {{ event.category }}</p>
          <h1 class="event-detail__title">{{ event.title }}</h1>
          <p v-if="detail.description" class="event-detail__text">{{ detail.description }}</p>
          <ul v-if="detail.points" class="event-detail__points">
            <li v-for="point in detail.points" :key="point.title">
              <span class="about-two__points-icon">
                <span :class="point.icon" aria-hidden="true"></span>
              </span>
              <div>
                <h2 class="event-detail__point-title">{{ point.title }}</h2>
                <p class="event-detail__point-text">{{ point.text }}</p>
              </div>
            </li>
          </ul>
          <div v-if="event.results" class="event-doc">
            <span class="event-doc__icon" aria-hidden="true"><span class="fas fa-list-ol"></span></span>
            <div class="event-doc__body">
              <h2 class="event-doc__title">Resultados</h2>
              <p class="event-doc__text">Puestos y tiempos de cada prueba, medallero por clubes y marca técnica.</p>
            </div>
            <div class="event-doc__actions">
              <NuxtLink :to="`/resultados/${event.results}`" class="thm-btn">
                Ver resultados<span class="far fa-chevron-right" aria-hidden="true"></span>
              </NuxtLink>
            </div>
          </div>
          <div v-if="event.convocatoria" class="event-doc">
            <span class="event-doc__icon" aria-hidden="true"><span class="fas fa-file-pdf"></span></span>
            <div class="event-doc__body">
              <h2 class="event-doc__title">Convocatoria</h2>
              <p class="event-doc__text">Bases, requisitos, programa de pruebas y plazos de inscripción del evento.</p>
            </div>
            <div class="event-doc__actions">
              <a :href="event.convocatoria" target="_blank" rel="noopener" class="thm-btn">
                Descargar<span class="fas fa-download" aria-hidden="true"></span>
                <span class="visually-hidden"> (se abre en una pestaña nueva)</span>
              </a>
            </div>
          </div>
        </div>
        <div class="col-xl-4 col-lg-5">
          <aside class="faq-hub__help event-detail__info">
            <h2 class="faq-hub__help-title">Información del evento</h2>
            <ul class="event-detail__info-list">
              <li v-for="item in info" :key="item.label">
                <span class="event-detail__info-icon"><span :class="item.icon" aria-hidden="true"></span></span>
                <div>
                  <p class="event-detail__info-label">{{ item.label }}</p>
                  <p class="event-detail__info-value">{{ item.value }}</p>
                </div>
              </li>
            </ul>
          </aside>
        </div>
      </div>
    </div>
  </section>

  <section class="event-location" aria-labelledby="event-location-title">
    <div class="container">
      <h2 id="event-location-title" class="event-location__title">Ubicación del evento</h2>
      <div class="row">
        <div class="col-xl-8 col-lg-7">
          <iframe
            :src="mapSrc" class="event-location__map" :title="`Mapa de ${event.city}`" loading="lazy"
            referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
        </div>
        <div class="col-xl-4 col-lg-5">
          <div class="event-location__venue">
            <h3 class="event-location__venue-title">Sede del evento</h3>
            <ul class="event-location__list">
              <li><span>Ciudad</span><strong>{{ event.city }}, Ecuador</strong></li>
              <li v-if="detail.venue"><span>Ubicación</span><strong>{{ detail.venue }}</strong></li>
              <li><span>Teléfono</span><a :href="infoContact.phone.url">{{ infoContact.phone.label }}</a></li>
              <li><span>Correo</span><a :href="infoContact.email.url">{{ infoContact.email.label }}</a></li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
