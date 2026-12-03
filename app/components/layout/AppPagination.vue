<script setup>
// Paginación numerada (v-model = página actual, desde 1). Muestra la primera,
// la última y las vecinas de la actual; el resto se resume con "…".
// label nombra la navegación para lectores de pantalla.
const page = defineModel({ type: Number, required: true });
const props = defineProps({
  total: { type: Number, required: true },
  perPage: { type: Number, required: true },
  label: { type: String, default: "Paginación" },
});

const pages = computed(() => Math.max(1, Math.ceil(props.total / props.perPage)));

const items = computed(() => {
  const last = pages.value;
  const current = page.value;
  const shown = [...new Set([1, current - 1, current, current + 1, last])]
    .filter((n) => n >= 1 && n <= last)
    .sort((a, b) => a - b);
  const result = [];
  shown.forEach((n, index) => {
    const gap = n - (shown[index - 1] ?? n);
    // Un solo número oculto se muestra tal cual en vez de "…".
    if (gap === 2) result.push(n - 1);
    else if (gap > 2) result.push(`gap-${n}`);
    result.push(n);
  });
  return result;
});

const go = (n) => {
  if (n >= 1 && n <= pages.value && n !== page.value) page.value = n;
};
</script>

<template>
  <nav v-if="pages > 1" class="pager" :aria-label="label">
    <button
      type="button" class="pager__step" :disabled="page === 1" aria-label="Página anterior"
      @click="go(page - 1)">
      <span class="fas fa-angle-left" aria-hidden="true"></span>
    </button>
    <ul class="pager__list">
      <li v-for="item in items" :key="item">
        <span v-if="typeof item === 'string'" class="pager__gap" aria-hidden="true">…</span>
        <button
          v-else type="button" :class="['pager__page', { 'is-active': item === page }]"
          :aria-current="item === page ? 'page' : undefined" :aria-label="`Página ${item}`" @click="go(item)">
          {{ item }}
        </button>
      </li>
    </ul>
    <button
      type="button" class="pager__step" :disabled="page === pages" aria-label="Página siguiente"
      @click="go(page + 1)">
      <span class="fas fa-angle-right" aria-hidden="true"></span>
    </button>
  </nav>
</template>
