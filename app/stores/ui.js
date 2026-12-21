import { defineStore } from "pinia";

// Estado de los paneles del layout: sidebar de info, menú móvil y
// preferencias de cookies.
export const useUiStore = defineStore("ui", {
  state: () => ({
    sidebarOpen: false,
    mobileNavOpen: false,
    cookiesOpen: false,
  }),
  actions: {
    openSidebar() {
      this.sidebarOpen = true;
    },
    toggleMobileNav() {
      this.mobileNavOpen = !this.mobileNavOpen;
    },
    closeAll() {
      this.sidebarOpen = false;
      this.mobileNavOpen = false;
      this.cookiesOpen = false;
    },
  },
});

