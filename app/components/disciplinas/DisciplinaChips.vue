<script setup>
// Accesos rápidos al inicio de cada disciplina: un chip por sección de la
// página (sections: [{ id, label, icon }]), que lleva a su ancla.
defineProps({
  sections: { type: Array, required: true },
});
</script>

<template>
  <nav v-if="sections.length" class="discipline-chips" aria-label="Secciones de la disciplina">
    <div class="container">
      <ul class="discipline-chips__list">
        <li v-for="section in sections" :key="section.id">
          <NuxtLink :to="{ hash: `#${section.id}` }" class="discipline-chips__chip">
            <span :class="section.icon" aria-hidden="true"></span>{{ section.label }}
          </NuxtLink>
        </li>
      </ul>
    </div>
  </nav>
</template>
