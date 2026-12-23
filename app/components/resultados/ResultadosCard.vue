<script setup>
// Tarjeta de una competencia con resultados (/resultados), con el estilo de
// EventCard. El recuadro lleva el último día; debajo van las fechas completas.
const props = defineProps({
  meet: { type: Object, required: true },
});

const badge = computed(() => ({ start: props.meet.end }));
</script>

<template>
  <NuxtLink :to="`/resultados/${meet.slug}`" class="home-modalidades__card">
    <div class="home-modalidades__media discipline-events__media">
      <img
        :src="meet.image" :srcset="imageSrcset(meet.image)" sizes="(max-width: 767px) calc(100vw - 45px), (max-width: 1199px) 50vw, 415px" alt="" width="1024" height="683" loading="lazy" class="home-modalidades__img"
        :style="meet.position ? { objectPosition: meet.position } : null">
    </div>
    <div class="home-modalidades__body">
      <p class="discipline-events__date" aria-hidden="true">
        <EventDate :event="badge" />
      </p>
      <p class="discipline-events__category">{{ meet.pool }}</p>
      <h3 class="home-modalidades__title">{{ meet.title }}</h3>
      <p class="home-modalidades__text discipline-events__place">
        <span class="fas fa-calendar-alt" aria-hidden="true"></span>{{ meet.dates }}
      </p>
      <p class="home-modalidades__text discipline-events__place">
        <span class="fas fa-map-marker-alt" aria-hidden="true"></span>{{ meet.venue }}, {{ meet.city }}
      </p>
      <span class="discipline-events__more" aria-hidden="true">
        Ver resultados<span class="far fa-chevron-right"></span>
      </span>
    </div>
  </NuxtLink>
</template>
