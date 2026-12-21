import { defineStore } from "pinia";

// Decisión de la persona sobre las cookies de medición. Se guarda 6 meses en
// una cookie propia (y no en localStorage) para que el servidor pueda leerla
// cuando el sitio deje de ser estático. Si cambia lo que se mide, subir
// VERSION: la decisión anterior deja de valer y se vuelve a preguntar.
const NAME = "fena-cookies";
const VERSION = "v1";
const MAX_AGE = 60 * 60 * 24 * 180;

export const useConsentStore = defineStore("consent", {
  state: () => ({
    // null: todavía no decide (no se mide). true / false: aceptó o rechazó.
    analytics: null,
  }),
  actions: {
    load() {
      const saved = document.cookie.split("; ").find((item) => item.startsWith(`${NAME}=`))?.split("=")[1];
      this.analytics = { [`${VERSION}-si`]: true, [`${VERSION}-no`]: false }[saved] ?? null;
    },
    save(analytics) {
      const secure = location.protocol === "https:" ? "; Secure" : "";
      document.cookie = `${NAME}=${VERSION}-${analytics ? "si" : "no"}; Path=/; Max-Age=${MAX_AGE}; SameSite=Lax${secure}`;
      this.analytics = analytics;
    },
  },
});
