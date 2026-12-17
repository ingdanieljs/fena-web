<script>
// Una sola carga de odometer.js para todos los contadores (solo en las páginas
// que los tienen). Sin auto: cada contador lo crea su componente.
let odometerPromise;
const loadOdometer = () => {
  if (window.Odometer) return Promise.resolve(window.Odometer);
  odometerPromise ??= new Promise((resolve, reject) => {
    window.odometerOptions = { auto: false };
    const script = document.createElement("script");
    script.src = "/assets/js/odometer.min.js";
    script.onload = () => resolve(window.Odometer);
    script.onerror = reject;
    document.head.append(script);
  });
  return odometerPromise;
};
</script>

<script setup>
// Contador animado de la plantilla (odometer.js): arranca en 0 y gira hasta
// `value` la primera vez que entra en pantalla, como hacía jquery.appear.
const props = defineProps({
  value: { type: [Number, String], required: true },
  tag: { type: String, default: "span" },
});

const el = useTemplateRef("el");
const odometer = shallowRef(null);
const inView = ref(false);
const settled = usePageSettled();

onMounted(async () => {
  const Odometer = await loadOdometer();
  if (el.value) odometer.value = new Odometer({ el: el.value, value: 0 });
});

const { stop } = useIntersectionObserver(el, ([entry]) => {
  inView.value = entry?.isIntersecting ?? false;
});

const stopWatch = watch([odometer, inView, settled], () => {
  if (!odometer.value || !inView.value || !settled.value) return;
  stop();
  odometer.value.update(props.value);
  queueMicrotask(() => stopWatch());
});
</script>

<template>
  <component :is="tag" ref="el" class="odometer">00</component>
</template>
