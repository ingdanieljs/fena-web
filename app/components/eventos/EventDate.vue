<script setup>
// Día y mes del recuadro de fecha de un evento. En los de varios días (con
// end) marca el día en curso mientras dura y al final se queda en el último
// (utils/eventDates.js). `prefix` da las clases: news-card o home-events.
const props = defineProps({
  event: { type: Object, required: true },
  prefix: { type: String, default: "news-card" },
});

const today = useEcuadorToday();
const badge = computed(() => eventBadgeDate(props.event, today.value));
</script>

<template>
  <span :class="`${prefix}__day`">{{ badge.day }}</span>
  <span :class="`${prefix}__month`">{{ badge.month }}</span>
</template>
