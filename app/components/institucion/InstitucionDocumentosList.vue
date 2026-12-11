<script setup>
import documentos, { documentTypes, documentYears } from "~/data/documentos-institucionales.js";

// Listado de documentos institucionales (/institucion/documentos): buscador
// por texto, filtros de tipo y año, y paginación. Cada fila abre la vista del
// documento. Los filtros viven en la URL (?q=&tipo=&anio=) para poder
// compartir una búsqueda. Los select llevan .ignore para que el nice-select
// de la plantilla no los reemplace (duplica la flecha y rompe el v-model).
const PER_PAGE = 10;

const route = useRoute();
const router = useRouter();
const fromQuery = (key, options) => {
  const value = typeof route.query[key] === "string" ? route.query[key] : "";
  return !options || options.includes(value) ? value : "";
};

const query = ref(fromQuery("q"));
const type = ref(fromQuery("tipo", documentTypes));
const year = ref(fromQuery("anio", documentYears));
const page = ref(1);
const top = ref(null);

const normalize = (text) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

const filtered = computed(() => {
  const term = normalize(query.value.trim());
  return documentos.filter((doc) =>
    (!type.value || doc.type === type.value)
    && (!year.value || doc.published.startsWith(year.value))
    && (!term || normalize(`${doc.title} ${doc.summary ?? ""} ${doc.type} ${doc.date}`).includes(term)));
});
const visible = computed(() => filtered.value.slice((page.value - 1) * PER_PAGE, page.value * PER_PAGE));
const hasFilters = computed(() => Boolean(query.value.trim() || type.value || year.value));

const clear = () => {
  query.value = "";
  type.value = "";
  year.value = "";
};

watch([query, type, year], () => {
  page.value = 1;
  router.replace({
    query: {
      ...(query.value.trim() && { q: query.value.trim() }),
      ...(type.value && { tipo: type.value }),
      ...(year.value && { anio: year.value }),
    },
  });
});
watch(page, () => scrollToTop(top));
</script>

<template>
  <section ref="top" class="directory doc-hub" aria-labelledby="doc-hub-title">
    <div class="container">
      <div class="section-title text-center">
        <h2 id="doc-hub-title" class="section-title__title">Asambleas y <span>documentos</span></h2>
      </div>
      <p class="directory__intro">
        Convocatorias, actas e informes publicados por la federación. Busca por nombre o filtra por tipo y año.
      </p>

      <form class="records__filters doc-hub__filters" role="search" @submit.prevent>
        <label class="records__field">
          <span class="records__label">Buscar documento</span>
          <span class="meet__search-box">
            <span class="fas fa-search" aria-hidden="true"></span>
            <input
              v-model="query" type="search" class="meet__input" placeholder="Ej.: asamblea, acta, informe…"
              autocomplete="off">
          </span>
        </label>
        <label class="records__field">
          <span class="records__label">Tipo</span>
          <select v-model="type" class="ignore records__select">
            <option value="">Todos</option>
            <option v-for="item in documentTypes" :key="item" :value="item">{{ item }}</option>
          </select>
        </label>
        <label class="records__field">
          <span class="records__label">Año</span>
          <select v-model="year" class="ignore records__select">
            <option value="">Todos</option>
            <option v-for="item in documentYears" :key="item" :value="item">{{ item }}</option>
          </select>
        </label>
        <p class="directory__count" aria-live="polite">
          {{ filtered.length === 1 ? "1 documento" : `${filtered.length} documentos` }}
        </p>
      </form>

      <ul v-if="visible.length" class="doc-list">
        <li v-for="doc in visible" :key="doc.slug">
          <InstitucionDocumentoItem :doc="doc" />
        </li>
      </ul>
      <div v-else class="directory__empty">
        <p class="doc-hub__empty-text">No hay documentos que coincidan con la búsqueda.</p>
        <button v-if="hasFilters" type="button" class="thm-btn" @click="clear">
          Limpiar filtros<span class="fas fa-times" aria-hidden="true"></span>
        </button>
      </div>

      <AppPagination v-model="page" :total="filtered.length" :per-page="PER_PAGE" label="Páginas de documentos" />
    </div>
  </section>
</template>
