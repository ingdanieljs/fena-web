// Videos de un evento (data/events.js). Un evento puede tener:
// - streams: lista de videos por jornada, { date, video, title? }, en orden.
// - stream: un solo video (formato anterior); cuenta como un video del día
//   de inicio.
// video acepta el ID de YouTube o el link completo (watch?v=, youtu.be/,
// /live/, /embed/, /shorts/).
// Sin title, el nombre sale de la fecha: "Jornada N" según el día del evento,
// y si hay varios videos sin título el mismo día, "Jornada N · Parte M".
// Con live, el último video de la lista es el directo.
const MONTHS = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
const DAY_MS = 86_400_000;

const toUTC = (date) => {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
};

export const youTubeId = (value) => {
  const text = String(value ?? "").trim();
  if (!/[/?]/.test(text)) return text;
  try {
    const url = new URL(text.includes("://") ? text : `https://${text}`);
    const fromQuery = url.searchParams.get("v");
    if (fromQuery) return fromQuery;
    const parts = url.pathname.split("/").filter(Boolean);
    if (url.hostname.endsWith("youtu.be")) return parts[0] ?? "";
    const index = parts.findIndex((part) => ["live", "embed", "shorts"].includes(part));
    return index >= 0 ? parts[index + 1] ?? "" : "";
  } catch {
    return "";
  }
};

export const eventStreams = (event) => {
  const list = event.streams ?? (event.stream ? [{ date: event.start, video: event.stream }] : []);
  const untitledPerDay = {};
  for (const item of list) {
    if (!item.title) untitledPerDay[item.date] = (untitledPerDay[item.date] ?? 0) + 1;
  }
  const partOfDay = {};
  return list
    .map((item, index) => {
      let label = item.title;
      if (!label) {
        label = `Jornada ${Math.round((toUTC(item.date) - toUTC(event.start)) / DAY_MS) + 1}`;
        if (untitledPerDay[item.date] > 1) {
          partOfDay[item.date] = (partOfDay[item.date] ?? 0) + 1;
          label += ` · Parte ${partOfDay[item.date]}`;
        }
      }
      return {
        id: youTubeId(item.video),
        date: item.date,
        day: item.date.slice(8, 10),
        month: MONTHS[Number(item.date.slice(5, 7)) - 1],
        label,
        live: Boolean(event.live) && index === list.length - 1,
      };
    })
    .filter((item) => item.id);
};

// Video principal: el último de la lista (el directo, si está en vivo).
export const eventLatestStream = (event) => eventStreams(event).at(-1) ?? null;
