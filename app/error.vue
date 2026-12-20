<script setup>
import { general as highlights } from "~/constants/highlights.js";

defineProps({ error: { type: Object, default: null } });

// Las páginas de error no se indexan (meta robots y cabecera X-Robots-Tag).
useHead({ title: "Error 404" });
useRobotsRule("noindex, nofollow");
</script>

<template>
  <NuxtLayout>
    <div>
      <PageHeader title="Error 404" />
      <ErrorNotFound />
      <CtaHighlights :items="highlights" />
    </div>
  </NuxtLayout>
</template>
