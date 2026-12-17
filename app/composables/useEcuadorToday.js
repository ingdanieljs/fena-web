// Fecha de hoy en Ecuador (AAAA-MM-DD). El valor del servidor viaja en el
// payload (useState) para que la hidratación no choque; al montar se toma la
// del navegador (el sitio estático puede ser de otro día) y se revisa cada
// minuto, así el cambio de día llega solo aunque la página siga abierta.
const ecuadorToday = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Guayaquil" }).format(new Date());

export const useEcuadorToday = () => {
  const today = useState("ecuador-today", ecuadorToday);
  onMounted(() => {
    today.value = ecuadorToday();
  });
  useIntervalFn(() => {
    today.value = ecuadorToday();
  }, 60_000);
  return readonly(today);
};
