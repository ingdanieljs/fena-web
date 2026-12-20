<script setup>
// Tarjeta de evento (Disciplinas y Calendario), con el estilo de las
// modalidades de la home (.home-modalidades__card): foto arriba, mitad azul
// marino abajo y la fecha montada sobre la unión. Si el evento está en
// vivo o tiene retransmisión, lleva la marca en la esquina de la foto.
defineProps({
  event: { type: Object, required: true },
});
</script>

<template>
  <NuxtLink :to="`/eventos/${event.slug}`" class="home-modalidades__card">
    <div class="home-modalidades__media discipline-events__media">
      <img
        :src="event.image" :srcset="imageSrcset(event.image)" sizes="(max-width: 767px) calc(100vw - 45px), (max-width: 1199px) 50vw, 415px" alt="" width="1024" height="683" loading="lazy" class="home-modalidades__img"
        :style="event.position ? { objectPosition: event.position } : null">
      <EventBadge :event="event" corner />
    </div>
    <div class="home-modalidades__body">
      <p class="discipline-events__date">
        <EventDate :event="event" />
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
</template>
