<script setup>
// Estilos del canal de denuncias: solo los cargan sus páginas.
import "~/assets/css/denuncias.css";

const crumbs = [{ label: "Canal de Denuncias", to: "/denuncias" }];

usePageSeo({
  title: "Consultar estado",
  description: "Consulta con tu código el estado de una denuncia o reclamo ingresado en el Canal de Denuncias de la FENA.",
});
</script>

<template>
  <div>
    <PageHeader title="Consultar estado" :crumbs="crumbs" />
    <DenunciasTracking />
  </div>
</template>
