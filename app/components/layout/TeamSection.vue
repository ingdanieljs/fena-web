<script setup>
// Grilla de personas (Directiva, Equipo FENA, Atletas): foto de cuerpo
// completo con el degradado azul marino de la home, rol en amarillo y nombre
// en blanco. people: [{ name, role, image?, to? }]. Sin image se muestra un
// marcador azul; con to, toda la tarjeta enlaza (ej. al perfil del atleta);
// con cv (data/directiva-cv.js), la tarjeta abre el currículum deportivo.
// variant "roster": sin fotos, tarjetas compactas con icono (person.icon), cargo y nombre.
defineProps({
  id: { type: String, required: true },
  people: { type: Array, required: true },
  // tone "light": fondo #F8F4F2 para alternar con la sección vecina.
  tone: { type: String, default: "white" },
  variant: { type: String, default: "photo" },
  // Sin slot "title" no se muestra encabezado: label nombra la sección para
  // lectores de pantalla.
  label: { type: String, default: "" },
});

const slots = useSlots();

const NuxtLink = resolveComponent("NuxtLink");

const cardTag = (person) => (person.to ? NuxtLink : person.cv ? "button" : "div");

// Currículum deportivo abierto (DirectivaCurriculum).
const cv = ref(null);
const cvOpen = ref(false);
const openCv = (person) => {
  if (!person.cv) return;
  cv.value = person.cv;
  cvOpen.value = true;
};
</script>

<template>
  <section
    :class="['inst-team', { 'inst-team--light': tone === 'light' }]"
    :aria-labelledby="slots.title ? `${id}-title` : undefined" :aria-label="slots.title ? undefined : label">
    <div class="container">
      <div v-if="slots.title" class="section-title text-center sec-title-animation animation-style1">
        <h2 :id="`${id}-title`" v-title-animation class="section-title__title title-animation">
          <slot name="title" />
        </h2>
      </div>
      <ul v-if="variant === 'roster'" class="inst-roster">
        <li v-for="person in people" :key="person.name + person.role" class="inst-roster__card">
          <span class="inst-roster__icon" aria-hidden="true">
            <span :class="person.icon || 'fas fa-user-tie'"></span>
          </span>
          <div class="inst-roster__content">
            <p class="inst-roster__role">{{ person.role }}</p>
            <h3 class="inst-roster__name">{{ person.name }}</h3>
          </div>
        </li>
      </ul>
      <ul v-else class="inst-team__list">
        <li v-for="person in people" :key="person.name + person.role">
          <component
            :is="cardTag(person)" :to="person.to" :type="!person.to && person.cv ? 'button' : undefined"
            class="inst-team__card" @click="openCv(person)">
            <img v-if="person.image" :src="person.image" :srcset="imageSrcset(person.image)" sizes="(max-width: 767px) calc(100vw - 45px), 300px" alt="" width="683" height="1024" loading="lazy" class="inst-team__img">
            <span v-else class="inst-team__placeholder" aria-hidden="true">
              <span class="fas fa-user"></span>
            </span>
            <div class="inst-team__content">
              <p class="inst-team__role">{{ person.role }}</p>
              <h3 class="inst-team__name">{{ person.name }}</h3>
              <span v-if="person.to || person.cv" class="inst-team__more" aria-hidden="true">
                {{ person.to ? "Ver perfil" : "Ver currículum" }}<span class="far fa-chevron-right"></span>
              </span>
            </div>
          </component>
        </li>
      </ul>
      <!-- Acciones bajo las tarjetas (ej. botón de directivas anteriores). -->
      <div v-if="slots.footer" class="inst-team__footer">
        <slot name="footer" />
      </div>
    </div>
    <DirectivaCurriculum v-if="people.some((person) => person.cv)" v-model:open="cvOpen" :cv="cv" />
  </section>
</template>
