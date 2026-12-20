<script setup>
import { modalidades } from "~/data/home.js";

// Disciplina con disabled: tarjeta sin enlace, con la marca "Próximamente".
const NuxtLink = resolveComponent("NuxtLink");
</script>

<template>
  <section id="departments" class="home-modalidades" aria-labelledby="home-modalidades-title">
    <div class="container">
      <div class="section-title text-center sec-title-animation animation-style1">
        <h2 id="home-modalidades-title" v-title-animation class="section-title__title title-animation">Conoce nuestras<br> <span>modalidades</span>
        </h2>
      </div>
      <ul class="home-modalidades__list">
        <li v-for="modalidad in modalidades" :key="modalidad.title">
          <component
            :is="modalidad.disabled ? 'div' : NuxtLink" :to="modalidad.disabled ? undefined : modalidad.to"
            :class="['home-modalidades__card', { 'is-disabled': modalidad.disabled }]">
            <div class="home-modalidades__media">
              <img :src="modalidad.image" :srcset="imageSrcset(modalidad.image)" sizes="(max-width: 767px) calc(100vw - 45px), (max-width: 1199px) 50vw, 415px" alt="" width="1024" height="683" loading="lazy" class="home-modalidades__img">
            </div>
            <div class="home-modalidades__body">
              <span class="home-modalidades__icon">
                <span :class="modalidad.icon" aria-hidden="true"></span>
              </span>
              <h3 class="home-modalidades__title">
                {{ modalidad.title }}<span v-if="modalidad.disabled" class="menu-item__soon">Próximamente</span>
              </h3>
              <p class="home-modalidades__text">{{ modalidad.text }}</p>
            </div>
          </component>
        </li>
      </ul>
    </div>
  </section>
</template>
