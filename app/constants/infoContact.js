const infoContact = {
  email: {
    label: "secretaria@ecuadoraquatics.com",
    url: "mailto:secretaria@ecuadoraquatics.com",
  },
  phone: {
    label: "(593) 04-2295804",
    url: "tel:+59342295804",
  },
  // Botón flotante de WhatsApp. number va en formato internacional sin "+"
  // ni espacios (ej. 593991234567). PENDIENTE: número oficial de FENA.
  whatsapp: {
    number: "",
    message: "Hola, quisiera información sobre la FENA",
  },
  // Directorio de correos por área (ContactoDirectorio en /contacto).
  // featured: se ven siempre; el resto va en el desplegable "Ver el resto de
  // correos", en este mismo orden.
  directory: [
    { area: "Comentarios y denuncias", email: "comentariosydenuncias@ecuadoraquatics.com", icon: "fas fa-comment-dots" },
    { area: "Comunicación", email: "comunicacion@ecuadoraquatics.com", icon: "fas fa-bullhorn" },
    { area: "Contabilidad", email: "contabilidad@ecuadoraquatics.com", icon: "fas fa-calculator" },
    { area: "Coordinación", email: "coordinacion@ecuadoraquatics.com", icon: "fas fa-sitemap" },
    { area: "Departamento deportivo", email: "departamentodeportivo@ecuadoraquatics.com", icon: "fas fa-swimmer" },
    { area: "Financiero", email: "financiero@ecuadoraquatics.com", icon: "fas fa-coins" },
    { area: "Inscripciones", email: "inscripciones@ecuadoraquatics.com", icon: "fas fa-clipboard-list" },
    { area: "Licencias", email: "licencias@ecuadoraquatics.com", icon: "fas fa-id-card" },
    { area: "Presidencia", email: "presidencia@ecuadoraquatics.com", icon: "fas fa-user-tie" },
    { area: "Secretaría", email: "secretaria@ecuadoraquatics.com", icon: "fas fa-inbox", featured: true },
    { area: "Trámites", email: "tramites@ecuadoraquatics.com", icon: "fas fa-folder-open", featured: true },
  ],
  city: "Guayaquil, Ecuador",
  hours: "Martes y Jueves, 09:00 – 16:00",
  address:
    "Av. de las Américas, Plazoleta Olímpica, Edificio de Federaciones, Guayaquil",
  about:
    "La Federación Ecuatoriana de Natación —FENA— es el organismo rector de la natación en Ecuador: planificamos, dirigimos, regulamos y promovemos el desarrollo de las disciplinas acuáticas.",
};

export default infoContact;
