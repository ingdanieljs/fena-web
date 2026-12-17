// Scroll infinito para los listados (en lugar de paginación con clics).
// Muestra `step` elementos y suma otros tantos cuando el centinela (un
// elemento vacío al final de la lista, ref="sentinel") se acerca a la
// pantalla. Si la lista cambia (filtros, búsqueda), vuelve a empezar.
// Después de cada tanda se mide dónde quedó el centinela y, si sigue cerca
// (pantallas altas o scroll rápido), se suma otra: el observer solo avisa
// cuando cambia de estado y podría no volver a hacerlo.
// No usa useInfiniteScroll de VueUse porque ese mide contra el final de la
// página y aquí, debajo de la lista, va el footer.
const MARGIN = 400;

export const useInfiniteList = (items, { step = 12 } = {}) => {
  const limit = ref(step);
  const sentinel = useTemplateRef("sentinel");
  const total = computed(() => toValue(items).length);
  const visible = computed(() => toValue(items).slice(0, limit.value));
  const hasMore = computed(() => limit.value < total.value);

  const isNear = () => {
    const element = unrefElement(sentinel);
    return Boolean(element) && element.getBoundingClientRect().top < window.innerHeight + MARGIN;
  };

  let filling = false;
  const fill = async () => {
    if (filling) return;
    filling = true;
    while (hasMore.value && isNear()) {
      limit.value += step;
      await nextTick();
    }
    filling = false;
  };

  useIntersectionObserver(sentinel, (entries) => {
    if (entries.some((entry) => entry.isIntersecting)) fill();
  }, { rootMargin: `0px 0px ${MARGIN}px 0px` });

  // Al cambiar la lista se vuelve a la primera tanda y se mide de nuevo: si
  // el centinela ya estaba a la vista, el observer no avisaría.
  watch(() => toValue(items), async () => {
    limit.value = step;
    await nextTick();
    if (import.meta.client) fill();
  });

  return { visible, hasMore, total };
};
