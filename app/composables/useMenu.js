import menuItems from "~/constants/menu.js";

// Marca como activo el ítem del menú (o su padre) que coincide con la ruta actual.
// exact: solo activo en esa ruta, no en sus subpáginas (ej. "Institución"
// dentro del desplegable, que no debe marcarse en /institucion/documentos).
export const useMenu = () => {
  const route = useRoute();

  const isActive = (item) => {
    if (item.to === "/" || item.exact) return route.path === item.to;
    if (item.to && route.path.startsWith(item.to)) return true;
    return (item.children || []).some((child) => isActive(child));
  };

  return { menuItems, isActive };
};
