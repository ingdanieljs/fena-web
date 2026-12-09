<script setup>
import infoContact from "~/constants/infoContact.js";

const items = infoContact.directory;

// Estado del botón copiar por correo: "ok" | "fail" | undefined. El texto del
// aviso vive aparte porque el globo es la región aria-live: se vacía tras el
// timeout para no dejar un "Copiado" viejo en el árbol de accesibilidad.
const state = ref({});
const messages = ref({});
const timers = new Map();
let lastMessage = "";

const report = (email, ok) => {
  clearTimeout(timers.get(email));
  state.value[email] = undefined;
  messages.value[email] = "";
  let message = ok ? "Copiado" : "No se pudo copiar";
  // VoiceOver no repite un aviso idéntico al anterior: el espacio duro lo hace distinto.
  if (message === lastMessage) message += " ";
  lastMessage = message;
  requestAnimationFrame(() => {
    state.value[email] = ok ? "ok" : "fail";
    messages.value[email] = message;
  });
  timers.set(email, setTimeout(() => {
    state.value[email] = undefined;
    messages.value[email] = "";
  }, 2000));
};

const copy = async (email) => {
  try {
    await navigator.clipboard.writeText(email);
    report(email, true);
  } catch {
    report(email, false);
  }
};

onBeforeUnmount(() => timers.forEach(clearTimeout));
</script>

<template>
  <section class="contact-directory" aria-labelledby="contact-directory-title">
    <div class="container">
      <div class="contact-directory__head">
        <div class="section-title text-left sec-title-animation animation-style2">
          <h2 id="contact-directory-title" class="section-title__title title-animation">
            Directorio de <span>correos</span>
          </h2>
        </div>
        <p class="contact-directory__intro">Escribe directamente al área que necesitas y tu mensaje llegará
          a la persona indicada.</p>
      </div>
      <ul class="contact-directory__list">
        <li v-for="item in items" :key="item.email" class="contact-directory__item">
          <span class="contact-directory__icon"><span :class="item.icon" aria-hidden="true"></span></span>
          <div class="contact-directory__text">
            <p class="contact-directory__area">{{ item.area }}</p>
            <a :href="`mailto:${item.email}`" class="contact-directory__email">{{ item.email }}</a>
          </div>
          <span class="contact-directory__copy">
            <button
              type="button" class="contact-directory__copy-btn" :aria-label="`Copiar correo de ${item.area}`"
              :data-copied="state[item.email] === 'ok' || undefined"
              :data-failed="state[item.email] === 'fail' || undefined"
              @click="copy(item.email)">
              <span
                :class="state[item.email] === 'ok' ? 'fas fa-check' : 'far fa-copy'"
                aria-hidden="true"></span>
            </button>
            <span class="contact-directory__tip" role="status">{{ messages[item.email] }}</span>
          </span>
        </li>
      </ul>
    </div>
  </section>
</template>
