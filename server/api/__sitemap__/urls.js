import { defineSitemapEventHandler } from "#sitemap/server";
import news from "~~/app/data/news.js";
import events from "~~/app/data/events.js";
import documentos from "~~/app/data/documentos-institucionales.js";
import resultados from "~~/app/data/resultados.js";
import { modalidades } from "~~/app/data/home.js";
import { athletes } from "~~/app/data/athletes.js";
import clubes from "~~/app/data/clubes.json";
import { courses } from "~~/app/data/academia.js";

// Páginas del sitemap que salen de datos (las de ruta fija, como /noticias o
// /contacto, las añade el módulo solo). Hoy los datos están en app/data;
// cuando vengan del CMS, aquí se cambia cada lista por su consulta.
//  - loc: ruta de la página (el módulo le pone el dominio).
//  - lastmod: solo si hay una fecha real de publicación o cambio.
//  - images: foto principal, para la búsqueda de imágenes.
export default defineSitemapEventHandler(() => [
  ...modalidades.map((item) => ({ loc: `/disciplinas/${item.slug}` })),
  ...news.map((post) => ({
    loc: `/noticias/${post.slug}`,
    lastmod: post.published,
    images: [{ loc: post.image, title: post.title }],
  })),
  ...events.map((item) => ({
    loc: `/eventos/${item.slug}`,
    images: [{ loc: item.image, title: item.title }],
  })),
  ...courses.map((course) => ({
    loc: `/academia/${course.slug}`,
    images: [{ loc: course.image, title: course.title }],
  })),
  ...resultados.map((meet) => ({ loc: `/resultados/${meet.slug}` })),
  ...documentos.map((doc) => ({ loc: `/institucion/documentos/${doc.slug}`, lastmod: doc.published })),
  ...athletes.filter((athlete) => athlete.profile).map((athlete) => ({ loc: `/atletas/${athlete.slug}` })),
  ...clubes.flatMap((club) => [
    { loc: `/atletas/clubes/${club.slug}` },
    ...club.athletes.map((athlete) => ({ loc: `/atletas/clubes/${club.slug}/${athlete.id}` })),
  ]),
]);
