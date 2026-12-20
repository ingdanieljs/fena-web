<script setup>
// Estilos del canal de denuncias: solo los cargan sus páginas.
import "~/assets/css/denuncias.css";

const crumbs = [{ label: "Canal de Denuncias", to: "/denuncias" }];

usePageSeo({
  title: "Ingresar denuncia o reclamo",
  description: "Formulario confidencial del Canal de Denuncias de la FENA para ingresar una denuncia o un reclamo.",
});
</script>

<template>
  <div>
    <PageHeader title="Ingresar denuncia o reclamo" :crumbs="crumbs" current="Ingresar denuncia" />
    <DenunciasForm />
  </div>
</template>
