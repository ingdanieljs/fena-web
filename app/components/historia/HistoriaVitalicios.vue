<script setup>
import { lifePresidents } from "~/data/historia.js";

// Historia · Presidentes vitalicios: las tarjetas con foto de "Nuestra
// directiva" (inst-team__card) con el periodo y una reseña debajo.
</script>

<template>
  <section class="story-honor" aria-labelledby="story-honor-title">
    <div class="container">
      <div class="section-title text-center sec-title-animation animation-style1">
        <h2 id="story-honor-title" v-title-animation class="section-title__title title-animation">
          Presidentes <span>vitalicios</span>
        </h2>
      </div>
      <p class="story-honor__intro">Distinción que la federación otorga a quienes marcaron su historia.</p>
      <ul class="story-honor__list">
        <li v-for="person in lifePresidents" :key="person.name">
          <div class="inst-team__card">
            <img v-if="person.image" :src="person.image" :srcset="imageSrcset(person.image)" sizes="(max-width: 767px) calc(100vw - 45px), 300px" alt="" width="683" height="1024" loading="lazy" class="inst-team__img">
            <span v-else class="inst-team__placeholder" aria-hidden="true">
              <span class="fas fa-user"></span>
            </span>
            <div class="inst-team__content">
              <p class="inst-team__role">Presidente vitalicio</p>
              <h3 class="inst-team__name">{{ person.name }}</h3>
              <p class="story-honor__period"><span class="far fa-calendar" aria-hidden="true"></span>{{ person.period }}</p>
            </div>
          </div>
          <p class="story-honor__text">{{ person.text }}</p>
        </li>
      </ul>
    </div>
  </section>
</template>
