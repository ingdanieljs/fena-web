<script setup>
import { academy, courses } from "~/data/academia.js";

usePageSeo({
  title: academy.name,
  description: academy.description,
  image: academy.image,
});
</script>

<template>
  <div>
    <PageHeader :title="academy.name" :image="academy.image" image-position="center 35%" />

    <section class="academy-intro" aria-labelledby="academy-intro-title">
      <div class="container">
        <div class="academy-intro__grid">
          <div class="section-title text-left">
            <p class="academy-intro__kicker">{{ academy.tagline }}</p>
            <h2 id="academy-intro-title" class="section-title__title">
              Aprende con la <span>FENA</span>
            </h2>
          </div>
          <p class="academy-intro__text">{{ academy.description }}</p>
        </div>
      </div>
    </section>

    <section class="academy-courses" aria-labelledby="academy-courses-title">
      <div class="container">
        <div class="academy-courses__head">
          <h2 id="academy-courses-title" class="academy-courses__title">Cursos disponibles</h2>
          <p class="academy-courses__count">{{ plural(courses.length, "curso", "cursos") }}</p>
        </div>
        <ul class="academy-courses__grid">
          <li v-for="course in courses" :key="course.slug">
            <AcademiaCourseCard :course="course" />
          </li>
          <li class="academy-courses__soon">
            <span class="academy-courses__soon-icon" aria-hidden="true"><span class="fas fa-graduation-cap"></span></span>
            <p class="academy-courses__soon-title">Más cursos en camino</p>
            <p class="academy-courses__soon-text">Entrenadores, jueces y oficiales tendrán aquí su formación.</p>
          </li>
        </ul>
      </div>
    </section>

    <CtaHighlights :items="academy.features" :image="academy.image" />
  </div>
</template>
