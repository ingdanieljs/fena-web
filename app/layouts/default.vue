<script setup>
const route = useRoute();
const ui = useUiStore();

const headerVariant = computed(() => (route.path === "/" ? "home" : "page"));

watch(() => route.fullPath, () => ui.closeAll());
</script>

<template>
  <div>
    <CustomCursor />
    <Preloader />

    <div class="page-wrapper">
      <AppHeader :variant="headerVariant" />
      <slot />
      <AppFooter :variant="headerVariant" />
    </div>

    <MobileNav />
    <InfoSidebar />
    <ScrollToTop />
  </div>
</template>
