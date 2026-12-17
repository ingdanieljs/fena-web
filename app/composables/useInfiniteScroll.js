// Scroll infinito para los listados (en lugar de paginación con clics).
// Muestra `step` elementos y suma otros tantos cuando el centinela (un
// elemento vacío al final de la lista, ref="sentinel") se acerca a la
// pantalla. Si la lista cambia (filtros, búsqueda), vuelve a empezar.
// Después de cada tanda se mide dónde quedó el centinela y, si sigue cerca
// (pantallas altas o scroll rápido), se suma otra: el observer solo avisa
// cuando cambia de estado y podría no volver a hacerlo.
const MARGIN = 400;

export const useInfiniteScroll = (items, { step = 12 } = {}) => {
  const limit = ref(step);
  const sentinel = ref(null);
  const total = computed(() => toValue(items).length);
  const visible = computed(() => toValue(items).slice(0, limit.value));
  const hasMore = computed(() => limit.value < total.value);
  let observer;

  const target = () => [sentinel.value].flat()[0];
  const isNear = (element) => element.getBoundingClientRect().top < window.innerHeight + MARGIN;

  let filling = false;
  const fill = async () => {
    if (filling) return;
    filling = true;
    while (hasMore.value && target() && isNear(target())) {
      limit.value += step;
      await nextTick();
    }
    filling = false;
  };

  // Al cambiar la lista se vuelve a la primera tanda y se mide de nuevo: si
  // el centinela ya estaba a la vista, el observer no avisaría.
  watch(() => toValue(items), async () => {
    limit.value = step;
    await nextTick();
    if (observer) fill();
  });

  onMounted(() => {
    observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) fill();
      },
      { rootMargin: `0px 0px ${MARGIN}px 0px` },
    );
    watch(target, (element, previous) => {
      if (previous) observer.unobserve(previous);
      if (element) observer.observe(element);
    }, { immediate: true, flush: "post" });
  });

  onBeforeUnmount(() => observer?.disconnect());

  return { visible, sentinel, hasMore, total };
};
