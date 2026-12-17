<script>
// Última posición del mouse, compartida: una copia nueva del cursor (la del
// video emergente, que vive en la capa superior) arranca donde está el mouse.
const last = { x: null, y: null };
</script>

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

const place = (x, y) => {
  if (ring.value) ring.value.style.transform = `translate3d(calc(${x}px - 50%), calc(${y}px - 50%), 0)`;
  if (dot.value) {
    dot.value.style.left = `${x}px`;
    dot.value.style.top = `${y}px`;
  }
};

onMounted(() => {
  if (last.x !== null) place(last.x, last.y);
});

useEventListener(document, "mousemove", (event) => {
  last.x = event.clientX;
  last.y = event.clientY;
  place(event.clientX, event.clientY);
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
