<script setup>
import { milestones } from "~/data/historia.js";

// Historia · Trayectoria: todos los hitos en una línea de tiempo vertical
// alternada (izquierda/derecha) con el año en la línea; en celular pasa a
// una sola columna. Al final, el botón del modal de directivas anteriores.
</script>

<template>
  <section class="story-timeline" aria-labelledby="story-timeline-title">
    <div class="container">
      <div class="section-title text-center sec-title-animation animation-style1">
        <h2 id="story-timeline-title" v-title-animation class="section-title__title title-animation">
          Nuestra <span>trayectoria</span>
        </h2>
      </div>
      <ol class="story-timeline__list">
        <li
          v-for="(item, index) in milestones" :key="item.year + item.title"
          :class="['story-timeline__item', { 'is-first': index === 0 }]">
          <span class="story-timeline__dot" aria-hidden="true"><span :class="item.icon"></span></span>
          <article class="story-timeline__card">
            <p class="story-timeline__year">{{ item.year }}</p>
            <h3 class="story-timeline__title">{{ item.title }}</h3>
            <p class="story-timeline__text">{{ item.text }}</p>
          </article>
        </li>
      </ol>
      <div class="story-timeline__more">
        <p class="story-timeline__more-text">¿Quiénes dirigieron la federación en cada periodo?</p>
        <InstitucionDirectivasAnteriores />
      </div>
    </div>
  </section>
</template>
