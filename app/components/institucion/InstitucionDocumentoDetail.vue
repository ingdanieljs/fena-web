<script setup>
import documentos from "~/data/documentos-institucionales.js";

// Vista de un documento institucional (/institucion/documentos/<slug>): el
// PDF incrustado y, al lado, sus datos, los botones para abrirlo o
// descargarlo y otros documentos recientes. En celular el visor se oculta
// (los navegadores móviles no muestran PDFs incrustados) y quedan los botones.
const props = defineProps({
  doc: { type: Object, required: true },
});

const info = computed(() => [
  { icon: "fas fa-tag", label: "Tipo", value: props.doc.type },
  { icon: "fas fa-calendar-alt", label: "Fecha", value: props.doc.date },
]);
const others = computed(() => documentos.filter((item) => item.slug !== props.doc.slug).slice(0, 3));
</script>

<template>
  <section class="event-detail doc-detail">
    <div class="container">
      <div class="row">
        <div class="col-xl-8 col-lg-7">
          <article>
            <h1 class="event-detail__title doc-detail__title">{{ doc.title }}</h1>
            <p v-if="doc.summary" class="doc-detail__summary">{{ doc.summary }}</p>

            <div class="doc-detail__viewer">
              <iframe :src="`${doc.file}#view=FitH&navpanes=0`" :title="doc.title" loading="lazy"></iframe>
            </div>
            <p class="doc-detail__mobile-note">
              <span class="fas fa-info-circle" aria-hidden="true"></span>
              Usa «Ver completo» para abrir el documento en el visor de tu teléfono.
            </p>
          </article>
        </div>

        <div class="col-xl-4 col-lg-5">
          <aside class="faq-hub__help event-detail__info doc-detail__info">
            <h2 class="faq-hub__help-title">Información del documento</h2>
            <ul class="event-detail__info-list">
              <li v-for="item in info" :key="item.label">
                <span class="event-detail__info-icon"><span :class="item.icon" aria-hidden="true"></span></span>
                <div>
                  <p class="event-detail__info-label">{{ item.label }}</p>
                  <p class="event-detail__info-value">{{ item.value }}</p>
                </div>
              </li>
            </ul>
            <div class="doc-detail__actions">
              <a :href="doc.file" target="_blank" rel="noopener" class="thm-btn">
                Ver completo<span class="fas fa-external-link-alt" aria-hidden="true"></span>
                <span class="visually-hidden"> (se abre en una pestaña nueva)</span>
              </a>
              <a :href="doc.file" download class="doc-detail__download">
                <span class="fas fa-download" aria-hidden="true"></span>Descargar PDF
              </a>
            </div>
          </aside>

          <aside v-if="others.length" class="doc-detail__others" aria-labelledby="doc-others-title">
            <h2 id="doc-others-title" class="doc-detail__others-title">Otros documentos</h2>
            <ul>
              <li v-for="item in others" :key="item.slug">
                <NuxtLink :to="`/institucion/documentos/${item.slug}`">
                  <span class="doc-detail__others-meta">{{ item.type }} · {{ item.date }}</span>
                  <span class="doc-detail__others-name">{{ item.title }}</span>
                </NuxtLink>
              </li>
            </ul>
          </aside>

          <NuxtLink to="/institucion/documentos" class="doc-detail__back">
            <span class="fas fa-arrow-left" aria-hidden="true"></span>Todos los documentos
          </NuxtLink>
        </div>
      </div>
    </div>
  </section>
</template>
