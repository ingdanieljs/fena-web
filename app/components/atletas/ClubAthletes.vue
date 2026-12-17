<script setup>
// Página de un club: cabecera con sus cifras y sus nadadores con scroll
// infinito (useInfiniteScroll), con filtros por género y categoría (los
// mismos que tendrá la API).
const props = defineProps({
  club: { type: Object, required: true },
});

const STEP = 12;

const gender = ref("all");
const category = ref("all");

const genders = [
  { id: "all", label: "Todos" },
  { id: "F", label: "Mujeres" },
  { id: "M", label: "Hombres" },
];

const count = (predicate) => props.club.athletes.filter(predicate).length;
const stats = computed(() => [
  { label: "Nadadores", value: props.club.athletes.length },
  { label: "Mujeres", value: count((a) => a.gender === "F") },
  { label: "Hombres", value: count((a) => a.gender === "M") },
  { label: "Categorías", value: props.club.categories.length },
]);

const filtered = computed(() =>
  props.club.athletes.filter(
    (athlete) =>
      (gender.value === "all" || athlete.gender === gender.value) &&
      (category.value === "all" || athlete.category === category.value),
  ),
);
const { visible, sentinel, hasMore } = useInfiniteScroll(filtered, { step: STEP });
const range = computed(() =>
  (filtered.value.length ? `Mostrando ${visible.value.length} de ${filtered.value.length}` : ""));
</script>

<template>
  <section class="club-page" aria-labelledby="club-title">
    <div class="container">
      <div class="club-hero">
        <span class="club-hero__badge" aria-hidden="true">{{ initials(club.short) }}</span>
        <div class="club-hero__content">
          <p class="club-hero__kicker">Club afiliado a la FENA</p>
          <h2 id="club-title" class="club-hero__name">{{ club.name }}</h2>
          <dl class="club-hero__stats">
            <div v-for="item in stats" :key="item.label" class="club-hero__stat">
              <dt>{{ item.label }}</dt>
              <dd>{{ item.value }}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div class="club-page__list">
        <div class="club-page__head">
          <h3 class="club-page__title">Atletas del club</h3>
          <p class="club-page__range" aria-live="polite">{{ range }}</p>
        </div>

        <div class="club-page__filters">
          <div class="club-page__group" role="group" aria-label="Género">
            <button
              v-for="item in genders" :key="item.id" type="button"
              :class="['faq-hub__filter', { 'is-active': gender === item.id }]" :aria-pressed="gender === item.id"
              @click="gender = item.id">
              {{ item.label }}
            </button>
          </div>
          <div class="club-page__group" role="group" aria-label="Categoría">
            <button
              type="button" :class="['faq-hub__filter', { 'is-active': category === 'all' }]"
              :aria-pressed="category === 'all'" @click="category = 'all'">
              Todas las categorías
            </button>
            <button
              v-for="item in club.categories" :key="item" type="button"
              :class="['faq-hub__filter', { 'is-active': category === item }]" :aria-pressed="category === item"
              @click="category = item">
              {{ categoryLabel(item) }}
            </button>
          </div>
        </div>

        <ul v-if="visible.length" class="athlete-grid">
          <li v-for="athlete in visible" :key="athlete.id">
            <NuxtLink :to="`/atletas/clubes/${club.slug}/${athlete.id}`" class="athlete-card">
              <span :class="['athlete-card__avatar', { 'is-female': athlete.gender === 'F' }]" aria-hidden="true">
                {{ initials(athlete.name) }}
              </span>
              <div class="athlete-card__body">
                <h4 class="athlete-card__name">{{ athlete.name }}</h4>
                <p class="athlete-card__meta">
                  <span>{{ categoryLabel(athlete.category) }}</span>
                  <span>{{ genderLabel(athlete.gender) }}</span>
                </p>
              </div>
              <span v-if="athlete.license" :class="['athlete-card__license', `is-${athlete.license}`]">
                {{ athlete.license === "vigente" ? "Licencia vigente" : "Licencia en trámite" }}
              </span>
              <span class="athlete-card__go fas fa-angle-right" aria-hidden="true"></span>
            </NuxtLink>
          </li>
        </ul>
        <p v-else class="directory__empty">No hay nadadores con estos filtros.</p>

        <div v-if="hasMore" ref="sentinel" class="infinite-sentinel" aria-hidden="true"></div>
      </div>

      <NuxtLink to="/atletas/clubes" class="club-page__back">
        <span class="fas fa-arrow-left" aria-hidden="true"></span> Todos los clubes
      </NuxtLink>
    </div>
  </section>
</template>
