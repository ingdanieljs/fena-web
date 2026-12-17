<script setup>
// Enlace a un video de YouTube que lo abre en una ventana emergente (antes,
// Magnific Popup de jQuery). Es un <dialog> modal: Esc lo cierra y el foco
// vuelve al enlace solos; clic fuera del video o en × también lo cierra.
// Medidas y colores iguales a los de Magnific: fondo #0b0b0b al 80 %, video
// 16:9 de hasta 900 px con × blanca encima, sin animación.
// Sin JS el enlace sigue llevando a YouTube.
const props = defineProps({
  href: { type: String, required: true },
  label: { type: String, default: "Ver video" },
});

const dialog = useTemplateRef("dialog");
const open = ref(false);
const embed = computed(() => {
  const id = new URL(props.href).searchParams.get("v");
  return `https://www.youtube.com/embed/${id}?autoplay=1`;
});

const show = () => {
  open.value = true;
  dialog.value?.showModal();
};
const close = () => dialog.value?.close();

// Clic fuera del video: en el fondo (::backdrop, cuyo target es el <dialog>)
// o en el margen alrededor. El × tiene su propio clic.
const onClick = (event) => {
  const box = dialog.value.getBoundingClientRect();
  const outside = event.clientX < box.left || event.clientX > box.right
    || event.clientY < box.top || event.clientY > box.bottom;
  if (outside && event.target === dialog.value) close();
};
</script>

<template>
  <a :href="href" class="video-popup" :aria-label="label" @click.prevent="show">
    <slot />
  </a>
  <dialog ref="dialog" class="video-dialog" :aria-label="label" @click="onClick" @close="open = false">
    <template v-if="open">
      <button type="button" class="video-dialog__close" title="Cerrar (Esc)" aria-label="Cerrar video" @click="close">×</button>
      <iframe class="video-dialog__frame" :src="embed" :title="label" frameborder="0" allowfullscreen></iframe>
      <!-- El cursor de la plantilla va encima de todo; el diálogo está en la capa superior del navegador. -->
      <CustomCursor />
    </template>
  </dialog>
</template>
