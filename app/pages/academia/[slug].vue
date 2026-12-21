<script setup>
import { academy, courses } from "~/data/academia.js";

const route = useRoute();
const course = courses.find((item) => item.slug === route.params.slug);
if (!course) {
  throw createError({ statusCode: 404, statusMessage: "Curso no encontrado", fatal: true });
}

usePageSeo({
  title: course.title,
  description: course.summary,
  image: course.image,
  path: `/academia/${course.slug}`,
});
</script>

<template>
  <div>
    <PageHeader
      :title="course.title" title-tag="p" :image="academy.image" image-position="center 35%"
      :crumbs="[{ label: academy.name, to: '/academia' }]" />
    <AcademiaCourseDetail :course="course" />
    <CtaHighlights :items="academy.features" :image="academy.image" />
  </div>
</template>
