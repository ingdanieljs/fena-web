<script setup>
// Directorio de clubes (pestaña Clubes de /atletas). Datos de ejemplo:
// app/data/clubes.json (scripts/clubes-from-results.py) hasta que fena-api
// exponga el directorio (docs/specs/directorio-clubes-atletas.md).
import clubes from "~/data/clubes.json";

const PER_PAGE = 12;

const query = ref("");
const page = ref(1);
const top = ref(null);

const normalize = (text) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

const filtered = computed(() => {
  const term = normalize(query.value.trim());
  return term ? clubes.filter((club) => normalize(`${club.name} ${club.short}`).includes(term)) : clubes;
});
const visible = computed(() => filtered.value.slice((page.value - 1) * PER_PAGE, page.value * PER_PAGE));
const totalAthletes = clubes.reduce((sum, club) => sum + club.athletes.length, 0);

watch(query, () => (page.value = 1));
watch(page, () => scrollToTop(top));
</script>

<template>
  <section ref="top" class="directory" aria-labelledby="clubes-title">
    <div class="container">
      <div class="section-title text-center">
        <h2 id="clubes-title" class="section-title__title">Clubes <span>afiliados</span></h2>
      </div>
      <p class="directory__intro">
        {{ clubes.length }} clubes y {{ totalAthletes }} nadadores. Elige un club para ver a sus atletas.
      </p>

      <form class="records__filters directory__filters" role="search" @submit.prevent>
        <label class="records__field">
          <span class="records__label">Buscar club</span>
          <span class="meet__search-box">
            <span class="fas fa-search" aria-hidden="true"></span>
            <input v-model="query" type="search" class="meet__input" placeholder="Ej.: Delfines, Náutico…" autocomplete="off">
          </span>
        </label>
        <p class="directory__count" aria-live="polite">
          {{ filtered.length === 1 ? "1 club" : `${filtered.length} clubes` }}
        </p>
      </form>

      <ul v-if="visible.length" class="club-grid">
        <li v-for="club in visible" :key="club.slug">
          <NuxtLink :to="`/atletas/clubes/${club.slug}`" class="club-card">
            <span class="club-card__badge" aria-hidden="true">{{ initials(club.short) }}</span>
            <span class="club-card__body">
              <strong class="club-card__name">{{ club.name }}</strong>
              <span class="club-card__meta">
                <span class="fas fa-swimmer" aria-hidden="true"></span>
                {{ club.athletes.length === 1 ? "1 nadador" : `${club.athletes.length} nadadores` }}
              </span>
              <span class="club-card__tags">
                <span v-for="category in club.categories" :key="category" class="club-card__tag">
                  {{ categoryLabel(category) }}
                </span>
              </span>
            </span>
            <span class="club-card__more">
              Ver atletas <span class="fas fa-arrow-right" aria-hidden="true"></span>
            </span>
          </NuxtLink>
        </li>
      </ul>
      <p v-else class="directory__empty">No hay clubes que coincidan con «{{ query }}».</p>

      <AppPagination v-model="page" :total="filtered.length" :per-page="PER_PAGE" label="Páginas de clubes" />
    </div>
  </section>
</template>
