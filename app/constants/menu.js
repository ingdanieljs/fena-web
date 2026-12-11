import featuredLanding from "~/constants/featuredLanding.js";
import { modalidades } from "~/data/home.js";

// disabled: el ítem se muestra atenuado, con "Próximamente" y sin enlace.
// exact: activo solo en su ruta exacta, no en las subpáginas.
// href: enlace externo (se abre en otra pestaña), en lugar de una ruta interna (to).

const menuItems = [
  {
    label: "Institución",
    to: "/institucion",
    children: [
      { label: "Institución", to: "/institucion", exact: true },
      { label: "Historia", to: "/institucion/historia" },
      { label: "Asambleas y documentos", to: "/institucion/documentos" },
    ],
  },
  {
    label: "Federación",
    children: [
      { label: "Atletas", to: "/atletas" },
      { label: "Licencias FENA", to: "/licencias" },
      { label: "Preguntas Frecuentes", to: "/preguntas-frecuentes" },
    ],
  },
  {
    label: "Disciplinas",
    to: "/disciplinas",
    children: modalidades.map((item) => ({ label: item.title, to: `/disciplinas/${item.slug}`, disabled: item.disabled })),
  },
  // Pestaña destacada: cambia según la landing del momento (constants/featuredLanding.js).
  { label: featuredLanding.label, to: featuredLanding.to, href: featuredLanding.href },
  {
    label: "Contacto",
    to: "/contacto",
    children: [
      { label: "Contacto", to: "/contacto" },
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
