<script setup>
import history from "~/data/natacion-records-history.js";

// Modal "Histórico del récord": al tocar el sello RÉCORD NACIONAL del banner se
// cuenta, como una historia, cómo fue bajando la marca hasta el récord vigente.
// Usa <dialog> nativo: Esc, foco atrapado y fondo inerte vienen del navegador.
const props = defineProps({
  open: { type: Boolean, default: false },
  event: { type: Object, required: true },
  // Récord(s) vigente(s) de la combinación; más de uno = récord igualado.
  records: { type: Array, required: true },
  gender: { type: String, required: true },
  category: { type: String, required: true },
  ageGroup: { type: String, default: null },
  pool: { type: String, required: true },
  title: { type: String, required: true },
  subtitle: { type: String, required: true },
});
const emit = defineEmits(["update:open"]);

const historyKey = computed(() => [props.gender, props.category, props.category === "master" && props.ageGroup,
  props.pool, props.event.id].filter(Boolean).join("|"));
const past = computed(() => history.records[historyKey.value] ?? []);

const YEAR_MS = 365.25 * 24 * 60 * 60 * 1000;
const toDate = (date) => (date ? new Date(date.length === 4 ? `${date}-07-01` : date) : null);
const yearsBetween = (from, to) => (from && to ? Math.floor((to - from) / YEAR_MS) : null);
const yearsLabel = (years) => (years < 1 ? "menos de un año" : years === 1 ? "1 año" : `${years} años`);
const formatDelta = (seconds) => `−${seconds.toFixed(2)} s`;

// Capítulos de la historia, del más antiguo al vigente.
const chapters = computed(() => {
  const list = [
    ...past.value.map((record) => ({ record, current: false })),
    ...props.records.map((record) => ({ record, current: true })),
  ];
  const today = new Date();
  return list.map((chapter, index) => {
    const { record } = chapter;
    const previous = list[index - 1]?.record;
    const next = list.slice(index + 1).find((item) => item.record.time !== record.time)?.record;
    const delta = previous ? recordSeconds(previous.time) - recordSeconds(record.time) : null;
    const held = yearsBetween(toDate(record.date), chapter.current ? today : toDate(next?.date));

    const story = [];
    if (!previous) story.push(list.length > 1 ? "Primera marca del histórico" : "Récord nacional vigente");
    else if (delta === 0) story.push(`Igualó la marca de ${recordHolder(previous)}`);
    else if (recordHolder(previous) === recordHolder(record)) story.push("Mejoró su propia marca");
    else story.push(`Superó a ${recordHolder(previous)}`);
    if (held !== null) story.push(chapter.current ? `vigente hace ${yearsLabel(held)}` : `récord durante ${yearsLabel(held)}`);

    return {
      ...chapter,
      id: `record-history-${index}`,
      year: record.date?.slice(0, 4) ?? "—",
      delta: delta > 0 ? formatDelta(delta) : null,
      tied: delta === 0,
      story: story.join(" · "),
    };
  });
});

const summary = computed(() => {
  const first = chapters.value[0]?.record;
  const current = props.records[0];
  if (!current) return [];
  const items = [{ label: "Récord vigente", value: current.time, accent: true }];
  if (past.value.length) {
    items.push({ label: `Mejora desde ${first.date?.slice(0, 4) ?? "el inicio"}`,
      value: formatDelta(recordSeconds(first.time) - recordSeconds(current.time)) });
    items.push({ label: "Veces batido", value: String(past.value.length) });
  }
  const held = yearsBetween(toDate(current.date), new Date());
  if (held !== null) items.push({ label: "Sin ser superado", value: yearsLabel(held) });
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
// Clic en el fondo oscuro: el <dialog> no tiene padding, así que solo el
// backdrop tiene como target al propio dialog.
const onDialogClick = (domEvent) => {
  if (domEvent.target === dialog.value) close();
};

// Riel de años: salta al capítulo dentro del cuerpo del modal.
const goTo = (index) => {
  active.value = index;
  document.getElementById(chapters.value[index].id)?.scrollIntoView({ behavior: "smooth", block: "center" });
};
</script>

<template>
  <dialog
    ref="dialog" class="record-history" aria-labelledby="record-history-title"
    @close="close" @click="onDialogClick">
    <div v-if="open" class="record-history__panel">
      <header class="record-history__head">
        <span class="record-history__head-icon" aria-hidden="true"><span class="fas fa-award"></span></span>
        <div class="record-history__head-text">
          <p class="record-history__kicker">Histórico del récord</p>
          <h2 id="record-history-title" class="record-history__title">{{ title }}</h2>
          <p class="record-history__sub">{{ subtitle }}</p>
        </div>
        <button type="button" class="record-history__close" aria-label="Cerrar histórico" @click="close">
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

      <nav v-if="chapters.length > 1" class="record-history__rail" aria-label="Años del histórico">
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
              <span v-if="chapter.current" class="fas fa-award"></span>
              <span v-else-if="chapter.record.swimmers" class="fas fa-users"></span>
              <template v-else>{{ recordInitials(chapter.record.name) }}</template>
            </span>
            <p class="record-history__year">{{ chapter.year }}</p>
            <article class="record-history__card">
              <div class="record-history__card-top">
                <strong class="record-history__time">{{ chapter.record.time }}</strong>
                <span v-if="chapter.delta" class="record-history__delta">
                  <span class="fas fa-arrow-down" aria-hidden="true"></span>{{ chapter.delta }}
                </span>
                <span v-else-if="chapter.tied" class="record-history__delta record-history__delta--tie">
                  <span class="fas fa-equals" aria-hidden="true"></span>Igualado
                </span>
                <span v-if="chapter.current" class="record-history__tag">Vigente</span>
              </div>
              <p class="record-history__name">
                {{ recordHolder(chapter.record) }}
                <span v-if="!chapter.record.swimmers && chapter.record.club" class="record-history__club">
                  {{ chapter.record.club }}
                </span>
              </p>
              <p v-if="chapter.record.swimmers" class="record-history__swimmers">
                {{ chapter.record.swimmers.join(" · ") }}
              </p>
              <p class="record-history__meta">
                <span><span class="far fa-calendar" aria-hidden="true"></span>{{ formatRecordDate(chapter.record.date) || "Sin fecha" }}</span>
                <span v-if="chapter.record.place">
                  <span class="fas fa-map-marker-alt" aria-hidden="true"></span>{{ chapter.record.place }}
                </span>
              </p>
              <p class="record-history__story">{{ chapter.story }}</p>
            </article>
          </li>
        </ol>
        <p v-if="!past.length" class="record-history__empty">
          <span class="fas fa-info-circle" aria-hidden="true"></span>
          Aún no tenemos registradas las marcas anteriores de este récord.
        </p>
      </div>

      <footer v-if="history.demo && past.length" class="record-history__foot">
        Datos de ejemplo · propuesta de diseño
      </footer>
    </div>
  </dialog>
</template>
