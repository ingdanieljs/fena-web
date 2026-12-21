<script setup>
// Detalle de un curso de la academia, con el lenguaje del detalle de
// eventos: foto ancha, contenido a la izquierda y ficha azul marino fija a
// la derecha. El temario es un acordeón de <details> nativos (se abren
// varios a la vez y el buscador del navegador encuentra las lecciones
// cerradas).
import infoContact from "~/constants/infoContact.js";

const props = defineProps({
  course: { type: Object, required: true },
});

const stats = computed(() => courseStats(props.course));

const info = computed(() => [
  { icon: "fas fa-layer-group", label: "Módulos", value: stats.value.modules },
  { icon: "fas fa-book-open", label: "Lecciones", value: stats.value.lessons },
  { icon: "fas fa-clock", label: "Duración", value: stats.value.duration },
  { icon: "fas fa-signal", label: "Nivel", value: props.course.level },
  { icon: "fas fa-laptop", label: "Modalidad", value: props.course.modality },
  { icon: "fas fa-globe-americas", label: "Idioma", value: props.course.language },
  { icon: "fas fa-certificate", label: "Certificado", value: "Digital, de la FENA" },
]);
</script>

<template>
  <section class="event-detail academy-detail">
    <div class="container">
      <div class="event-detail__media academy-detail__media">
        <img
          :src="course.image" alt="" width="1024" height="683" class="event-detail__img"
          :srcset="imageSrcset(course.image)" sizes="(max-width: 767px) calc(100vw - 45px), 1290px"
          :style="course.position ? { objectPosition: course.position } : null">
        <span class="academy-card__tag academy-detail__tag">{{ course.category }}</span>
      </div>

      <div class="row">
        <div class="col-xl-8 col-lg-7">
          <p class="news-card__category">Ecuador Aquatics Academy · Curso en línea</p>
          <h1 class="event-detail__title">{{ course.title }}</h1>
          <ul class="academy-meta academy-meta--light">
            <li><span class="fas fa-book-open" aria-hidden="true"></span>{{ plural(stats.lessons, "lección", "lecciones") }}</li>
            <li><span class="fas fa-clock" aria-hidden="true"></span>{{ stats.duration }}</li>
            <li><span class="fas fa-signal" aria-hidden="true"></span>{{ course.level }}</li>
          </ul>
          <p v-for="(paragraph, index) in course.description" :key="index" class="event-detail__text academy-detail__text">
            {{ paragraph }}
          </p>

          <h2 class="academy-detail__heading">Lo que aprenderás</h2>
          <ul class="event-detail__points">
            <li v-for="point in course.outcomes" :key="point.title">
              <span class="about-two__points-icon">
                <span :class="point.icon" aria-hidden="true"></span>
              </span>
              <div>
                <h3 class="event-detail__point-title">{{ point.title }}</h3>
                <p class="event-detail__point-text">{{ point.text }}</p>
              </div>
            </li>
          </ul>

          <section class="academy-syllabus" aria-labelledby="academy-syllabus-title">
            <div class="academy-syllabus__head">
              <h2 id="academy-syllabus-title" class="academy-detail__heading">Contenido del curso</h2>
              <p class="academy-syllabus__summary">
                {{ plural(stats.modules, "módulo", "módulos") }} · {{ plural(stats.lessons, "lección", "lecciones") }} · {{ stats.duration }}
              </p>
            </div>
            <details v-for="(module, index) in course.modules" :key="module.title" class="academy-syllabus__module" :open="index === 0">
              <summary class="academy-syllabus__summary-row">
                <span class="academy-syllabus__number">{{ String(index + 1).padStart(2, "0") }}</span>
                <span class="academy-syllabus__module-title">
                  <span class="visually-hidden">Módulo {{ index + 1 }}: </span>{{ module.title }}
                </span>
                <span class="academy-syllabus__module-meta">
                  {{ plural(module.lessons.length, "lección", "lecciones") }} · {{ moduleDuration(module) }}
                </span>
              </summary>
              <ol class="academy-syllabus__lessons">
                <li v-for="lesson in module.lessons" :key="lesson.title" class="academy-syllabus__lesson">
                  <span class="academy-syllabus__lesson-icon" aria-hidden="true">
                    <span :class="LESSON_TYPES[lesson.type].icon"></span>
                  </span>
                  <span class="academy-syllabus__lesson-title">{{ lesson.title }}</span>
                  <span class="academy-syllabus__lesson-type">{{ LESSON_TYPES[lesson.type].label }}</span>
                  <span class="academy-syllabus__lesson-time">{{ lesson.minutes }} min</span>
                </li>
              </ol>
            </details>
          </section>

          <div class="academy-detail__columns">
            <div>
              <h2 class="academy-detail__heading">Requisitos</h2>
              <ul class="academy-detail__checks">
                <li v-for="item in course.requirements" :key="item">
                  <span class="fas fa-check" aria-hidden="true"></span>{{ item }}
                </li>
              </ul>
            </div>
            <div>
              <h2 class="academy-detail__heading">Dirigido a</h2>
              <p class="academy-detail__text">{{ course.audience }}</p>
            </div>
          </div>

          <div class="event-doc">
            <span class="event-doc__icon" aria-hidden="true"><span class="fas fa-certificate"></span></span>
            <div class="event-doc__body">
              <h2 class="event-doc__title">Certificación</h2>
              <p class="event-doc__text">{{ course.certificate }}</p>
            </div>
          </div>
        </div>

        <div class="col-xl-4 col-lg-5">
          <aside class="faq-hub__help event-detail__info academy-detail__card" aria-labelledby="academy-card-title">
            <p class="academy-detail__price-label">Inversión</p>
            <p class="academy-detail__price">{{ course.price }}</p>
            <h2 id="academy-card-title" class="faq-hub__help-title">Este curso incluye</h2>
            <ul class="event-detail__info-list">
              <li v-for="item in info" :key="item.label">
                <span class="event-detail__info-icon"><span :class="item.icon" aria-hidden="true"></span></span>
                <div>
                  <p class="event-detail__info-label">{{ item.label }}</p>
                  <p class="event-detail__info-value">{{ item.value }}</p>
                </div>
              </li>
            </ul>
            <!-- Desactivado hasta que haya un sistema de inscripciones. -->
            <button type="button" class="thm-btn academy-detail__enroll" disabled aria-describedby="academy-enroll-note">
              Inscribirme
            </button>
            <p id="academy-enroll-note" class="academy-detail__enroll-note">
              Las inscripciones abren pronto. ¿Dudas? Escríbenos a
              <a :href="infoContact.email.url">{{ infoContact.email.label }}</a>.
            </p>
          </aside>
        </div>
      </div>
    </div>
  </section>
</template>
