<script setup>
import infoContact from "~/constants/infoContact.js";

// Siempre a la vista los correos featured; el resto, en un <details> nativo
// ("Ver el resto de correos"): se abre sin JS y la búsqueda del navegador
// también encuentra lo que está plegado.
const featured = infoContact.directory.filter((item) => item.featured);
const others = infoContact.directory.filter((item) => !item.featured);

// Aviso del botón copiar: { email, ok, message } del último correo copiado.
// El globo es la región aria-live: se vacía, se vuelve a llenar un frame
// después (para que se anuncie otra vez) y se borra a los 2 s, para no dejar
// un "Copiado" viejo en el árbol de accesibilidad. useClipboard con legacy
// copia también donde no existe navigator.clipboard.
const { copy: writeText } = useClipboard({ legacy: true });
const notice = ref(null);
const { start, stop } = useTimeoutFn(() => (notice.value = null), 2000, { immediate: false });
let lastMessage = "";

const copy = async (email) => {
  stop();
  notice.value = null;
  let ok = true;
  try {
    await writeText(email);
  } catch {
    ok = false;
  }
  let message = ok ? "Copiado" : "No se pudo copiar";
  // VoiceOver no repite un aviso idéntico al anterior: el espacio duro lo hace distinto.
  if (message === lastMessage) message += " ";
  lastMessage = message;
  await new Promise(requestAnimationFrame);
  notice.value = { email, ok, message };
  start();
};
const stateOf = (email) => (notice.value?.email === email ? (notice.value.ok ? "ok" : "fail") : undefined);
const messageOf = (email) => (notice.value?.email === email ? notice.value.message : "");
</script>

<template>
  <section class="contact-directory" aria-labelledby="contact-directory-title">
    <div class="container">
      <div class="contact-directory__head">
        <div class="section-title text-left sec-title-animation animation-style2">
          <h2 id="contact-directory-title" v-title-animation class="section-title__title title-animation">
            Directorio de <span>correos</span>
          </h2>
        </div>
        <p class="contact-directory__intro">Escribe directamente al área que necesitas y tu mensaje llegará
          a la persona indicada.</p>
      </div>
      <ul class="contact-directory__list">
        <ContactoDirectorioItem
          v-for="item in featured" :key="item.email" :item="item"
          :state="stateOf(item.email)" :message="messageOf(item.email)" @copy="copy" />
      </ul>
      <details v-if="others.length" class="contact-directory__more">
        <summary class="contact-directory__toggle">
          <span class="contact-directory__toggle-open">Ver el resto de correos ({{ others.length }})</span>
          <span class="contact-directory__toggle-close">Ocultar el resto de correos</span>
          <span class="fas fa-chevron-down" aria-hidden="true"></span>
        </summary>
        <ul class="contact-directory__list">
          <ContactoDirectorioItem
            v-for="item in others" :key="item.email" :item="item"
            :state="stateOf(item.email)" :message="messageOf(item.email)" @copy="copy" />
        </ul>
      </details>
    </div>
  </section>
</template>
