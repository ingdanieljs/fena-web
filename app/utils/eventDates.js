// Fechas de los eventos (data/events.js): start y end (AAAA-MM-DD), desde y
// hasta; end solo en los de varios días.
const MONTHS = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

export const eventYear = (event) => Number(event.start.slice(0, 4));

// Día y mes del recuadro de fecha: antes del evento, el inicio; mientras
// dura, el día de hoy; desde el último día, se queda en el último día.
export const eventBadgeDate = (event, today) => {
  const end = event.end ?? event.start;
  let shown = event.start;
  if (today > end) shown = end;
  else if (today > event.start) shown = today;
  const [, month, day] = shown.split("-");
  return { day, month: MONTHS[Number(month) - 1] };
};
