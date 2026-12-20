<script setup>
import history from "~/data/directivas-anteriores.js";

// Botón "Directivas anteriores" (bajo "Nuestra directiva") y su modal: mismo
// formato que el histórico de récords y el currículum (clases
// record-history__*). Riel de periodos arriba; al elegir uno se ve esa
// directiva: presidencia y vicepresidencia con foto (las tarjetas de "Nuestra
// directiva") y el resto del directorio solo con nombre y cargo, si existe.
// <dialog> nativo: Esc, foco atrapado y fondo inerte vienen del navegador.
// Riel de izquierda a derecha: del periodo más reciente al más antiguo.
const periods = [...history.periods].sort((a, b) => b.from - a.from).map((period) => ({
  ...period,
  id: `directiva-${period.from}-${period.to}`,
  label: `${period.from} – ${period.to}`,
}));
const range = `${periods[periods.length - 1].from} – ${periods[0].to}`;

// Abre en el más reciente (el primero del riel).
const active = ref(0);
const current = computed(() => periods[active.value]);

const summary = computed(() => [
  { label: "Periodo", value: current.value.label, accent: true },
  { label: "Duración", value: `${current.value.to - current.value.from} años` },
  { label: "Integrantes", value: String(current.value.leaders.length + (current.value.board?.length ?? 0)) },
]);

// Riel como pestañas: flechas izquierda/derecha cambian de periodo.
const rail = ref(null);
const tabs = ref([]);
const activeTab = () => tabs.value.find((item) => item.id === `tab-${periods[active.value].id}`);
// Centra la pestaña activa en el riel (en celular no caben todos los periodos).
const centerTab = (behavior = "smooth") => {
  const tab = activeTab();
  if (!rail.value || !tab) return;
  rail.value.scrollTo({ left: tab.offsetLeft - (rail.value.clientWidth - tab.clientWidth) / 2, behavior });
};
const select = (index) => {
  active.value = (index + periods.length) % periods.length;
  nextTick(() => {
    activeTab()?.focus();
    centerTab();
  });
};
const onKeydown = (event, index) => {
  if (event.key === "ArrowRight") select(index + 1);
  if (event.key === "ArrowLeft") select(index - 1);
};

const dialog = ref(null);
const body = ref(null);
const isOpen = ref(false);
const open = async () => {
  active.value = 0;
  isOpen.value = true;
  dialog.value.showModal();
  await nextTick();
  body.value?.scrollTo({ top: 0 });
  centerTab("instant");
};
const close = () => dialog.value?.close();
// Clic en el fondo oscuro: solo el backdrop tiene como target al propio dialog.
const onDialogClick = (event) => {
  if (event.target === dialog.value) close();
};
watch(active, () => body.value?.scrollTo({ top: 0 }));
</script>

<template>
  <button type="button" class="thm-btn inst-history__open" aria-haspopup="dialog" @click="open">
    <span class="fas fa-history" aria-hidden="true"></span>Directivas anteriores
  </button>

  <dialog
    ref="dialog" class="record-history inst-history" aria-labelledby="inst-history-title"
    @close="isOpen = false" @click="onDialogClick">
    <div v-if="isOpen" class="record-history__panel">
      <header class="record-history__head">
        <span class="record-history__head-icon" aria-hidden="true"><span class="fas fa-landmark"></span></span>
        <div class="record-history__head-text">
          <p class="record-history__kicker">Historia institucional</p>
          <h2 id="inst-history-title" class="record-history__title">Directivas anteriores</h2>
          <p class="record-history__sub">Federación Ecuatoriana de Natación · {{ range }}</p>
        </div>
        <button type="button" class="record-history__close" aria-label="Cerrar directivas anteriores" @click="close">
          <span class="fas fa-times" aria-hidden="true"></span>
        </button>
      </header>

      <div ref="rail" class="record-history__rail" role="tablist" aria-label="Periodos">
        <button
          v-for="(period, index) in periods"
          :id="`tab-${period.id}`"
          ref="tabs"
          :key="period.id"
          type="button"
          role="tab"
          :class="['record-history__rail-year', { 'is-active': active === index }]"
          :aria-selected="active === index"
          :aria-controls="`panel-${period.id}`"
          :tabindex="active === index ? 0 : -1"
          @click="select(index)"
          @keydown="onKeydown($event, index)"
        >
          {{ period.label }}
        </button>
      </div>

      <dl class="record-history__summary">
        <div
          v-for="item in summary" :key="item.label"
          :class="['record-history__stat', { 'record-history__stat--accent': item.accent }]">
          <dt>{{ item.label }}</dt>
          <dd>{{ item.value }}</dd>
        </div>
      </dl>

      <div ref="body" class="record-history__body">
        <Transition name="inst-history-fade" mode="out-in">
          <div
            :id="`panel-${current.id}`"
            :key="current.id"
            role="tabpanel"
            :aria-labelledby="`tab-${current.id}`"
            :class="['inst-history__period', { 'inst-history__period--leaders-only': !current.board?.length }]"
          >
            <ul class="inst-history__leaders">
              <li v-for="person in current.leaders" :key="person.role">
                <div class="inst-team__card">
                  <img v-if="person.image" :src="person.image" :srcset="imageSrcset(person.image)" sizes="(max-width: 767px) calc(100vw - 45px), 300px" alt="" width="683" height="1024" loading="lazy" class="inst-team__img">
                  <span v-else class="inst-team__placeholder" aria-hidden="true">
                    <span class="fas fa-user"></span>
                  </span>
                  <div class="inst-team__content">
                    <p class="inst-team__role">{{ person.role }}</p>
                    <h3 class="inst-team__name">{{ person.name }}</h3>
                  </div>
                </div>
              </li>
            </ul>

            <div v-if="current.board?.length" class="inst-history__board">
              <h3 class="inst-history__board-title">Directorio</h3>
              <ul class="inst-history__board-list">
                <li v-for="person in current.board" :key="person.role + person.name">
                  <span class="inst-history__board-role">{{ person.role }}</span>
                  <span class="inst-history__board-name">{{ person.name }}</span>
                </li>
              </ul>
            </div>
          </div>
        </Transition>
      </div>
    </div>
  </dialog>
</template>
