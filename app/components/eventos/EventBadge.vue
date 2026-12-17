<script setup>
// Marca de transmisión de un evento: "En vivo" (live + stream, con el punto
// que late) o "Retransmisión" (stream sin live: el directo ya terminó y queda
// el video). Sin stream ni live no muestra nada.
defineProps({
  event: { type: Object, required: true },
  corner: { type: Boolean, default: false },
});
</script>

<template>
  <span
    v-if="event.live"
    :class="['home-events__live', { 'home-events__live--corner': corner }]"
  >En vivo</span>
  <span
    v-else-if="event.stream"
    :class="['home-events__live', 'home-events__live--replay', { 'home-events__live--corner': corner }]"
  ><span class="fas fa-play" aria-hidden="true"></span>Retransmisión</span>
</template>
