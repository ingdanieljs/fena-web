// Helpers de los récords de natación (DisciplinaRecords y su modal de histórico).
// Nuxt los auto-importa desde app/utils.

const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const PARTICLES = ["de", "del", "la", "las", "los"];

// Titular visible: el nombre o, en relevos, el club.
export const recordHolder = (record) => (record.swimmers ? record.club ?? "Equipo de relevos" : record.name);

export const recordInitials = (name) => name.replace(/[^\p{L}\s]/gu, " ").split(/\s+/)
  .filter((word) => word && !PARTICLES.includes(word.toLowerCase()))
  .slice(0, 2).map((word) => word[0].toUpperCase()).join("");

// "2019-03-29" → "29 mar 2019"; "2011-11" → "nov 2011"; "2022" → "2022".
export const formatRecordDate = (date) => {
  if (!date) return "";
  const [year, month, day] = date.split("-");
  return [day && Number(day), month && MONTHS[month - 1], year].filter(Boolean).join(" ");
};

// "22.34" → 22.34; "1:58.20" → 118.2; "15:20.11" → 920.11.
export const recordSeconds = (time) => time.split(":").reduce((total, part) => total * 60 + Number(part), 0);
