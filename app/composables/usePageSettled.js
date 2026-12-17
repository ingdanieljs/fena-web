// true cuando la página actual ya terminó de cargar y Nuxt la llevó a su
// posición de scroll (arriba, o al ancla). Mientras se navega es false: el
// nuevo contenido se monta con el scroll de la página anterior y daría por
// "visibles" elementos que luego quedan fuera de pantalla.
// La actualiza el plugin page-settled.client.js.
const settled = ref(false);

export const setPageSettled = (value) => {
  settled.value = value;
};

export const usePageSettled = () => readonly(settled);
