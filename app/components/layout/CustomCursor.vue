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
// Solo existe con un mouse o trackpad (puntero fino que puede pasar por
// encima): en celulares y tablets no hay mouse que seguir y el aro solo
// saltaría al punto del toque. Se decide por la capacidad del dispositivo
// (media query), no por el user agent; así una laptop con pantalla táctil lo
// conserva y un iPad con mouse conectado también. El servidor no sabe qué
// puntero hay y en el navegador useMediaQuery ya responde al hidratar: el
// cursor aparece recién al montar para que el HTML coincida con el servidor.
const mounted = useMounted();
const finePointer = useMediaQuery("(hover: hover) and (pointer: fine)");
const active = computed(() => mounted.value && finePointer.value);
const target = computed(() => (active.value ? document : null));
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

// Los elementos aparecen después de montar (cuando la media query responde).
watch(ring, (el) => {
  if (el && last.x !== null) place(last.x, last.y);
});

useEventListener(target, "mousemove", (event) => {
  last.x = event.clientX;
  last.y = event.clientY;
  place(event.clientX, event.clientY);
});
useEventListener(target, "mousedown", () => (pressed.value = true));
useEventListener(target, "mouseup", () => (pressed.value = false));
useEventListener(target, "mouseover", (event) => {
  if (event.target.closest?.("a")) overLink.value = true;
});
useEventListener(target, "mouseout", (event) => {
  const link = event.target.closest?.("a");
  if (link && !link.contains(event.relatedTarget)) overLink.value = false;
});
</script>

<template>
  <template v-if="active">
    <div ref="ring" :class="['custom-cursor__cursor', { click: pressed, 'custom-cursor__hover': overLink }]"></div>
    <div ref="dot" :class="['custom-cursor__cursor-two', { 'custom-cursor__innerhover': pressed }]"></div>
  </template>
</template>
