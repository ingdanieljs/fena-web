<script setup>
// Cursor de la plantilla: un aro que sigue al mouse con retraso (transición
// del CSS) y un punto que va pegado. Al hacer clic se encoge y sobre los
// enlaces cambia de estilo. Replica lo que hacía jQuery: mouseover delegado en
// <a> y mouseleave delegado (mouseout cuando el mouse sale del enlace).
// El body lleva la clase custom-cursor (app.vue), que oculta el cursor nativo.
const ring = useTemplateRef("ring");
const dot = useTemplateRef("dot");
const pressed = ref(false);
const overLink = ref(false);

useEventListener(document, "mousemove", (event) => {
  if (ring.value) ring.value.style.transform = `translate3d(calc(${event.clientX}px - 50%), calc(${event.clientY}px - 50%), 0)`;
  if (dot.value) {
    dot.value.style.left = `${event.clientX}px`;
    dot.value.style.top = `${event.clientY}px`;
  }
});
useEventListener(document, "mousedown", () => (pressed.value = true));
useEventListener(document, "mouseup", () => (pressed.value = false));
useEventListener(document, "mouseover", (event) => {
  if (event.target.closest?.("a")) overLink.value = true;
});
useEventListener(document, "mouseout", (event) => {
  const link = event.target.closest?.("a");
  if (link && !link.contains(event.relatedTarget)) overLink.value = false;
});
</script>

<template>
  <div ref="ring" :class="['custom-cursor__cursor', { click: pressed, 'custom-cursor__hover': overLink }]"></div>
  <div ref="dot" :class="['custom-cursor__cursor-two', { 'custom-cursor__innerhover': pressed }]"></div>
</template>
