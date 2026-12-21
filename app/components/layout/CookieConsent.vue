<script setup>
// Aviso de cookies y su modal de preferencias. El aviso es una caja que no
// bloquea la página y sale mientras no haya una decisión; aceptar y rechazar
// pesan lo mismo. El modal (mismo formato que el histórico de récords, clases
// record-history__*) se abre desde "Configurar", el footer y la política de
// privacidad. La decisión vive en stores/consent.js y la aplica
// plugins/analytics.client.js.
// <dialog> nativo: Esc, foco atrapado y fondo inerte vienen del navegador.
// Cerrarlo sin elegir no cambia nada.
const consent = useConsentStore();
const ui = useUiStore();
const route = useRoute();

// El servidor no conoce la decisión: el aviso aparece recién al montar.
const mounted = useMounted();
const showBar = computed(() => mounted.value && consent.analytics === null && !isPrivateRoute(route.path));

const dialog = useTemplateRef("dialog");
const analytics = ref(false);
watch(() => ui.cookiesOpen, (open) => {
  if (!open) return dialog.value?.close();
  analytics.value = consent.analytics === true;
  dialog.value?.showModal();
}, { flush: "post" });

const choose = (accepted) => {
  consent.save(accepted);
  ui.cookiesOpen = false;
};
// Clic en el fondo oscuro: solo el backdrop tiene como target al propio dialog.
const onDialogClick = (event) => {
  if (event.target === dialog.value) ui.cookiesOpen = false;
};
</script>

<template>
  <Transition name="cookie-bar">
    <section v-if="showBar" class="cookie-bar" aria-labelledby="cookie-bar-title">
      <h2 id="cookie-bar-title" class="cookie-bar__title">¿Nos permites medir tu visita?</h2>
      <p class="cookie-bar__text">
        Usamos cookies de Google Analytics y Microsoft Clarity para saber cómo se usa el sitio y mejorarlo.
        Solo se activan si aceptas. <NuxtLink to="/privacidad#cookies">Más información</NuxtLink>
      </p>
      <div class="cookie-bar__actions">
        <button type="button" class="thm-btn" @click="choose(false)">Rechazar</button>
        <button type="button" class="thm-btn" @click="choose(true)">Aceptar</button>
        <button type="button" class="cookie-bar__settings" aria-haspopup="dialog" @click="ui.cookiesOpen = true">Configurar</button>
      </div>
    </section>
  </Transition>

  <dialog
    ref="dialog" class="record-history cookie-settings" aria-labelledby="cookie-settings-title"
    @close="ui.cookiesOpen = false" @click="onDialogClick">
    <div class="record-history__panel">
      <header class="record-history__head">
        <span class="record-history__head-icon" aria-hidden="true"><span class="fas fa-cookie-bite"></span></span>
        <div class="record-history__head-text">
          <p class="record-history__kicker">Tu privacidad</p>
          <h2 id="cookie-settings-title" class="record-history__title">Preferencias de cookies</h2>
        </div>
        <button type="button" class="record-history__close" aria-label="Cerrar preferencias de cookies" @click="ui.cookiesOpen = false">
          <span class="fas fa-times" aria-hidden="true"></span>
        </button>
      </header>

      <div class="record-history__body cookie-settings__body">
        <div class="cookie-settings__item">
          <div class="cookie-settings__item-head">
            <h3 class="cookie-settings__name">Necesarias</h3>
            <span class="cookie-settings__fixed">Siempre activas</span>
          </div>
          <p>Hacen que el sitio funcione y recuerdan lo que eliges aquí. No te identifican.</p>
        </div>

        <div class="cookie-settings__item">
          <div class="cookie-settings__item-head">
            <h3 class="cookie-settings__name"><label for="cookie-analytics">Medición</label></h3>
            <input
              id="cookie-analytics" v-model="analytics" type="checkbox" role="switch" class="cookie-settings__switch"
              aria-describedby="cookie-analytics-text">
          </div>
          <p id="cookie-analytics-text">
            Google Analytics cuenta las visitas y Microsoft Clarity graba cómo se navega (clics y desplazamiento),
            sin lo que escribes en los formularios. En el Canal de Denuncias nunca se activan.
          </p>
        </div>

        <NuxtLink to="/privacidad#cookies" class="cookie-settings__more" @click="ui.cookiesOpen = false">Leer la política de privacidad</NuxtLink>
      </div>

      <div class="cookie-settings__foot">
        <button type="button" class="thm-btn" @click="choose(false)">Rechazar</button>
        <button type="button" class="thm-btn" @click="choose(true)">Aceptar</button>
        <button type="button" class="thm-btn cookie-settings__save" @click="choose(analytics)">Guardar selección</button>
      </div>
    </div>
  </dialog>
</template>
