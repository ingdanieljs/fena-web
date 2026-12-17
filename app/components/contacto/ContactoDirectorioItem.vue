<script setup>
// Tarjeta de un correo del directorio (ContactoDirectorio): área, correo y
// botón copiar. El estado del aviso lo lleva el directorio, que es quien
// copia: state "ok" | "fail" | undefined y message, el texto del globo.
defineProps({
  item: { type: Object, required: true },
  state: { type: String, default: undefined },
  message: { type: String, default: "" },
});
defineEmits(["copy"]);
</script>

<template>
  <li class="contact-directory__item">
    <span class="contact-directory__icon"><span :class="item.icon" aria-hidden="true"></span></span>
    <div class="contact-directory__text">
      <p class="contact-directory__area">{{ item.area }}</p>
      <a :href="`mailto:${item.email}`" class="contact-directory__email">{{ item.email }}</a>
    </div>
    <span class="contact-directory__copy">
      <button
        type="button" class="contact-directory__copy-btn" :aria-label="`Copiar correo de ${item.area}`"
        :data-copied="state === 'ok' || undefined"
        :data-failed="state === 'fail' || undefined"
        @click="$emit('copy', item.email)">
        <span :class="state === 'ok' ? 'fas fa-check' : 'far fa-copy'" aria-hidden="true"></span>
      </button>
      <span class="contact-directory__tip" role="status">{{ message }}</span>
    </span>
  </li>
</template>
