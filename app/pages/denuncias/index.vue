<script setup>
// Estilos del canal de denuncias: solo los cargan sus páginas.
import "~/assets/css/denuncias.css";

usePageSeo({
  title: "Canal de Denuncias",
  description: "Canal seguro y confidencial de la FENA para denunciar maltrato, acoso sexual, abuso sexual y discriminación en la natación y las disciplinas acuáticas del Ecuador.",
});
</script>

<template>
  <div>
    <PageHeader title="Canal de Denuncias" title-tag="p" />
    <DenunciasIntro />
    <DenunciasConducts />
    <DenunciasRights />
    <DenunciasProcess />
    <DenunciasLegal />
  </div>
</template>
