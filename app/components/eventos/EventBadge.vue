<script setup>
// Marca "En vivo" de un evento (live, con el punto que late). Los eventos con
// retransmisión no llevan marca en las tarjetas: los videos se ven en el
// detalle.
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
</template>
