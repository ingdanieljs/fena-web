// true si el elemento se ve (aunque sea en parte) en la pantalla ahora mismo.
export const isOnScreen = (el) => {
  const rect = el.getBoundingClientRect();
  return rect.bottom > 0 && rect.top < window.innerHeight;
};
