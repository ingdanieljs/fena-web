import { defineStore } from "pinia";

// Estado de los paneles del layout: sidebar de info y menú móvil.
export const useUiStore = defineStore("ui", {
  state: () => ({
    sidebarOpen: false,
    mobileNavOpen: false,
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
    },
  },
});

