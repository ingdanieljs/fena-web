<script setup>
import curriculums from "~/data/directiva-cv.js";

// Modal "Currículum deportivo" de la directiva: misma vista que el histórico
// de récords (DisciplinaRecordHistory, clases record-history__*) contada como
// trayectoria. Cabecera, cifras, riel de años y etapas en línea de tiempo,
// de la más antigua a la actual. <dialog> nativo: Esc, foco atrapado y fondo
// inerte vienen del navegador.
const props = defineProps({
  open: { type: Boolean, default: false },
  // Entrada de data/directiva-cv.js.
  cv: { type: Object, default: null },
});
const emit = defineEmits(["update:open"]);

const TYPES = {
  deportista: { label: "Deportista", icon: "fas fa-swimmer" },
  formacion: { label: "Formación", icon: "fas fa-graduation-cap" },
  entrenador: { label: "Entrenador", icon: "fas fa-stopwatch" },
  dirigente: { label: "Dirigente", icon: "fas fa-user-tie" },
};

const timeline = computed(() => props.cv?.timeline ?? []);

const chapters = computed(() => timeline.value.map((stage, index) => ({
  ...stage,
  id: `cv-stage-${index}`,
  kind: TYPES[stage.type] ?? TYPES.deportista,
  period: stage.current ? `${stage.year} – actualidad` : stage.end ? `${stage.year} – ${stage.end}` : stage.year,
})));

const summary = computed(() => {
  if (!props.cv) return [];
  const first = Number(timeline.value[0]?.year);
  const years = first ? new Date().getFullYear() - first : null;
  const items = [{ label: "Cargo actual", value: props.cv.shortRole, accent: true }];
  if (years) items.push({ label: "Trayectoria", value: `${years} años` });
  items.push({ label: "Etapas", value: String(timeline.value.length) });
  return items;
});

// Apertura/cierre controlados por v-model:open.
const dialog = ref(null);
const body = ref(null);
const active = ref(null);
watch(() => props.open, async (open) => {
  if (!dialog.value) return;
  if (open && !dialog.value.open) {
    active.value = chapters.value.length - 1;
    dialog.value.showModal();
    await nextTick();
    body.value?.scrollTo({ top: 0 });
  } else if (!open && dialog.value.open) {
    dialog.value.close();
  }
});
const close = () => emit("update:open", false);
// Clic en el fondo oscuro: solo el backdrop tiene como target al propio dialog.
const onDialogClick = (domEvent) => {
  if (domEvent.target === dialog.value) close();
};

// Riel de años: salta a la etapa dentro del cuerpo del modal.
const goTo = (index) => {
  active.value = index;
  document.getElementById(chapters.value[index].id)?.scrollIntoView({ behavior: "smooth", block: "center" });
};
</script>

<template>
  <dialog
    ref="dialog" class="record-history cv-history" aria-labelledby="cv-history-title"
    @close="close" @click="onDialogClick">
    <div v-if="open && cv" class="record-history__panel">
      <header class="record-history__head">
        <span class="record-history__head-icon" aria-hidden="true">{{ recordInitials(cv.name) }}</span>
        <div class="record-history__head-text">
          <p class="record-history__kicker">Currículum deportivo</p>
          <h2 id="cv-history-title" class="record-history__title">{{ cv.name }}</h2>
          <p class="record-history__sub">{{ cv.role }}</p>
        </div>
        <button type="button" class="record-history__close" aria-label="Cerrar currículum" @click="close">
          <span class="fas fa-times" aria-hidden="true"></span>
        </button>
      </header>

      <dl class="record-history__summary">
        <div
          v-for="item in summary" :key="item.label"
          :class="['record-history__stat', { 'record-history__stat--accent': item.accent }]">
          <dt>{{ item.label }}</dt>
          <dd>{{ item.value }}</dd>
        </div>
      </dl>

      <nav v-if="chapters.length > 1" class="record-history__rail" aria-label="Años de la trayectoria">
        <button
          v-for="(chapter, index) in chapters" :key="chapter.id" type="button"
          :class="['record-history__rail-year', { 'is-active': active === index, 'is-current': chapter.current }]"
          :aria-current="active === index ? 'step' : undefined" @click="goTo(index)">
          {{ chapter.year }}
        </button>
      </nav>

      <div ref="body" class="record-history__body">
        <ol class="record-history__timeline">
          <li
            v-for="(chapter, index) in chapters" :id="chapter.id" :key="chapter.id"
            :class="['record-history__chapter', { 'is-current': chapter.current, 'is-active': active === index }]"
            :style="{ '--chapter-index': index }">
            <span class="record-history__dot" aria-hidden="true">
              <span :class="chapter.current ? 'fas fa-award' : chapter.kind.icon"></span>
            </span>
            <p class="record-history__year">{{ chapter.year }}</p>
            <article class="record-history__card">
              <div class="record-history__card-top">
                <span class="cv-history__type">{{ chapter.kind.label }}</span>
                <span v-if="chapter.current" class="record-history__tag">Actual</span>
              </div>
              <h3 class="record-history__name cv-history__title">{{ chapter.title }}</h3>
              <p class="record-history__meta">
                <span><span class="far fa-calendar" aria-hidden="true"></span>{{ chapter.period }}</span>
                <span><span class="fas fa-building" aria-hidden="true"></span>{{ chapter.org }}</span>
                <span v-if="chapter.place">
                  <span class="fas fa-map-marker-alt" aria-hidden="true"></span>{{ chapter.place }}
                </span>
              </p>
              <p v-if="chapter.text" class="cv-history__text">{{ chapter.text }}</p>
              <ul v-if="chapter.achievements?.length" class="cv-history__achievements">
                <li v-for="achievement in chapter.achievements" :key="achievement">
                  <span class="fas fa-medal" aria-hidden="true"></span>{{ achievement }}
                </li>
              </ul>
            </article>
          </li>
        </ol>
      </div>

      <footer v-if="curriculums.demo" class="record-history__foot">
        Datos de ejemplo · propuesta de diseño
      </footer>
    </div>
  </dialog>
</template>
