<script setup>
import { foundation } from "~/data/historia.js";

// Historia · Fundación: foto con el año en caja azul marino montada en la
// esquina y, al lado, el relato con la ficha de la fundación.
const facts = [
  { icon: "far fa-calendar", label: "Fecha", value: foundation.date },
  { icon: "fas fa-map-marker-alt", label: "Lugar", value: foundation.place },
  { icon: "fas fa-users", label: "Fundadores", value: foundation.founders },
];
</script>

<template>
  <section class="story-founding" aria-labelledby="story-founding-title">
    <div class="container">
      <div class="row align-items-center">
        <div class="col-lg-5">
          <div class="story-founding__media">
            <img :src="foundation.image" :srcset="imageSrcset(foundation.image)" sizes="(max-width: 991px) calc(100vw - 45px), 490px" alt="" width="1024" height="683" class="story-founding__img">
            <p class="story-founding__badge">
              <span class="story-founding__badge-label">Desde</span>
              <span class="story-founding__badge-year">{{ foundation.year }}</span>
            </p>
          </div>
        </div>
        <div class="col-lg-7">
          <div class="story-founding__content">
            <p class="story-founding__kicker">Fundación</p>
            <div class="section-title text-left sec-title-animation animation-style2">
              <h2 id="story-founding-title" v-title-animation class="section-title__title title-animation">Nace la
                <span>federación</span></h2>
            </div>
            <p v-for="paragraph in foundation.text" :key="paragraph" class="story-founding__text">{{ paragraph }}</p>
            <dl class="story-founding__facts">
              <div v-for="fact in facts" :key="fact.label" class="story-founding__fact">
                <span class="story-founding__fact-icon" aria-hidden="true"><span :class="fact.icon"></span></span>
                <div>
                  <dt>{{ fact.label }}</dt>
                  <dd>{{ fact.value }}</dd>
                </div>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
