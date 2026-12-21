<script setup>
usePageSeo({
  description: "Federación Ecuatoriana de Natación (FENA): organismo rector de la natación, aguas abiertas, clavados, polo acuático, natación artística y masters en Ecuador.",
});
</script>

<template>
  <div>
    <HomeBanner />
    <HomeFeatures />
    <HomeCounter />
    <HomeCountdown />
    <HomeEvents />
    <HomeTournaments />
    <HomeInternationalNews />
    <!-- Ocultas por ahora; los componentes siguen en app/components/home
         (también HomeAbout y HomeTestimonials). -->
    <!-- <HomeGallery /> -->
    <!-- <HomeAffiliation /> -->
    <!-- <HomeResearch /> -->
    <HomeFederations />
    <HomeNews />
    <!-- <HomeNewsletter /> -->
  </div>
</template>
