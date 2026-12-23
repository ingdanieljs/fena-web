import featuredLanding from "~/constants/featuredLanding.js";
import { modalidades } from "~/data/home.js";

// disabled: el ítem se muestra atenuado, con "Próximamente" y sin enlace.
// href: enlace externo (se abre en otra pestaña), en lugar de una ruta interna (to).

const menuItems = [
  { label: "Institución", to: "/institucion" },
  {
    label: "Federación",
    children: [
      { label: "Atletas y Clubes", to: "/atletas" },
      { label: "Licencias FENA", to: "/licencias" },
      { label: "Ecuador Aquatics Academy", to: "/academia" },
      { label: "Noticias", to: "/noticias" },
    ],
  },
  {
    label: "Disciplinas",
    to: "/disciplinas",
    children: modalidades.map((item) => ({ label: item.title, to: `/disciplinas/${item.slug}`, disabled: item.disabled })),
  },
  {
    label: "Competencias",
    children: [
      { label: "Calendario", to: "/calendario" },
      { label: "Resultados", to: "/resultados" },
    ],
  },
  // Pestaña destacada: cambia según la landing del momento (constants/featuredLanding.js).
  { label: featuredLanding.label, to: featuredLanding.to, href: featuredLanding.href },
  {
    label: "Contacto",
    to: "/contacto",
    children: [
      { label: "Contacto", to: "/contacto" },
      { label: "Preguntas Frecuentes", to: "/preguntas-frecuentes" },
      { label: "Canal de Denuncias", to: "/denuncias" },
    ],
  },
];

export const footerLinks = [
  { label: "Inicio", to: "/" },
  { label: "Calendario", to: "/calendario" },
  { label: "Licencias FENA", to: "/licencias" },
  { label: "Canal de Denuncias", to: "/denuncias" },
  { label: "Contacto", to: "/contacto" },
];

export const footerBottomLinks = [
  { label: "Términos del servicio", to: "/privacidad" },
  { label: "Política de privacidad", to: "/privacidad" },
  { label: "Soporte", to: "/contacto" },
];

export default menuItems;
