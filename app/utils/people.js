// Iniciales para los avatares sin foto: primera letra de la primera y de la
// última palabra ("Scarlet Dominic Arias" → "SA"); con una sola palabra, sus
// dos primeras letras ("Delfines" → "DE").
export const initials = (name) => {
  const words = name.replace(/[^\p{L}\d\s]/gu, " ").trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words.at(-1)[0]).toUpperCase();
};

// Género del acta (F/M) en el texto de la web.
export const genderLabel = (gender) => (gender === "F" ? "Femenino" : "Masculino");

// Categoría de edad del acta ("13-14", "18 y más") como etiqueta.
export const categoryLabel = (category) => (/^\d/.test(category) && !category.includes("más") ? `${category} años` : category.replace(/^(\d+) y más$/, "$1 años y más"));

// Al cambiar de página en un listado, vuelve al inicio del listado (sin
// animación si el usuario pidió reducir el movimiento).
export const scrollToTop = (target) => {
  const element = target?.value;
  if (!import.meta.client || !element) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  element.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
};
