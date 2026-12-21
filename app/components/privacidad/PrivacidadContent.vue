<script setup>
const ui = useUiStore();
</script>

<template>
  <section class="privacy-policy-page">
      <div class="container">
          <div class="privacy-policy-page__text1">
              <h2>¿Qué es esta Política de privacidad?</h2>
              <p>La Federación Ecuatoriana de Natación (FENA), organismo rector de la natación en Ecuador, está
                  comprometida con la protección de los datos personales de deportistas, entrenadores, jueces,
                  clubes y de todas las personas que interactúan con nuestros servicios institucionales. Esta
                  Política de privacidad describe qué información recopilamos, con qué finalidad la tratamos, cómo
                  la protegemos y cuáles son los derechos que usted puede ejercer sobre sus datos. Al utilizar
                  nuestro sitio web y nuestros servicios de licencias, inscripciones y afiliaciones, usted acepta
                  las prácticas descritas en el presente documento. Le recomendamos leerlo con atención para
                  comprender cómo tratamos su información personal.</p>
          </div>

          <div class="privacy-policy-page__list">
              <div class="row">
                  <div class="col-xl-6">
                      <ul>
                          <li>
                              <p><span class="icon-check-mark"></span> Datos de identificación: nombre completo,
                                  documento de identidad y fecha de nacimiento.</p>
                          </li>

                          <li>
                              <p><span class="icon-check-mark"></span> Datos deportivos: club al que pertenece,
                                  modalidad y categoría.
                              </p>
                          </li>

                          <li>
                              <p><span class="icon-check-mark"></span> Datos de contacto: correo electrónico,
                                  teléfono y dirección.</p>
                          </li>
                      </ul>
                  </div>

                  <div class="col-xl-6">
                      <ul>
                          <li>
                              <p><span class="icon-check-mark"></span> Información de afiliación de clubes,
                                  entrenadores y jueces.</p>
                          </li>

                          <li>
                              <p><span class="icon-check-mark"></span> Datos asociados a licencias, inscripciones
                                  y participación en eventos.
                              </p>
                          </li>

                          <li>
                              <p><span class="icon-check-mark"></span> Información de navegación recopilada
                                  mediante cookies en nuestro sitio web.</p>
                          </li>
                      </ul>
                  </div>
              </div>
          </div>


          <div class="privacy-policy-page__text2">
              <h2>Cómo usamos su información</h2>
              <p>En FENA tratamos su información personal exclusivamente para fines institucionales y deportivos
                  legítimos. Utilizamos los datos recopilados para la emisión y renovación de licencias de
                  deportistas, entrenadores y jueces; la gestión de inscripciones y afiliaciones de clubes; la
                  organización y administración de eventos y competencias; la elaboración de rankings, récords y
                  resultados oficiales; y el envío de comunicaciones institucionales relacionadas con la
                  actividad de la Federación. En ningún caso comercializamos su información personal con
                  terceros.</p>

              <p class="text2">El tratamiento de sus datos se realiza con base en su consentimiento, en el
                  cumplimiento de obligaciones legales y reglamentarias, y en el interés legítimo de FENA como
                  organismo rector de la natación en Ecuador. Al inscribirse, afiliarse o tramitar una licencia,
                  usted otorga su consentimiento para el tratamiento de su información conforme a las finalidades
                  descritas en esta política. Usted puede retirar dicho consentimiento en cualquier momento, sin
                  que ello afecte la licitud del tratamiento realizado con anterioridad ni las obligaciones
                  deportivas y reglamentarias vigentes.</p>
          </div>

          <div class="privacy-policy-page__text3">
              <h2 id="cookies">Cookies</h2>
              <p>Las cookies son pequeños archivos que se almacenan en su dispositivo. Nuestro sitio web utiliza
                  dos tipos:</p>
              <p class="text2"><strong>Necesarias.</strong> Permiten que el sitio funcione y recuerdan su decisión
                  sobre las cookies durante seis meses (<code>fena-cookies</code>). No requieren su consentimiento.</p>
              <p class="text2"><strong>De medición.</strong> Nos ayudan a comprender cómo se usa el sitio para
                  mejorarlo y solo se activan si usted las acepta. Google Analytics (cookies <code>_ga</code>)
                  registra las visitas y las páginas consultadas. Microsoft Clarity (cookies <code>_clck</code> y
                  <code>_clsk</code>) genera mapas de calor y grabaciones de la navegación, como clics y
                  desplazamiento, sin el texto que usted escribe en los formularios. Google y Microsoft tratan esta
                  información en sus propios servidores, que pueden estar fuera del Ecuador.</p>
              <p class="text2">En el Canal de Denuncias no se activa ninguna herramienta de medición, aunque usted
                  haya aceptado estas cookies.</p>
              <p class="text2">Puede cambiar su decisión en cualquier momento, sin que ello afecte el funcionamiento
                  del sitio. Al retirar su consentimiento se borran las cookies de medición.</p>
              <button type="button" class="thm-btn privacy-policy-page__cookies-btn" aria-haspopup="dialog" @click="ui.cookiesOpen = true">Preferencias de cookies</button>
          </div>

          <div class="privacy-policy-page__list">
              <div class="row">
                  <div class="col-xl-12">
                      <ul>
                          <li>
                              <p><span class="icon-check-mark"></span> Compartimos datos con World Aquatics cuando
                                  se requiere para licencias y competencias internacionales.</p>
                          </li>

                          <li>
                              <p><span class="icon-check-mark"></span> Compartimos información con la Confederación
                                  Sudamericana de Natación cuando corresponde a eventos regionales.
                              </p>
                          </li>

                          <li>
                              <p><span class="icon-check-mark"></span> Compartimos datos con el Comité Olímpico
                                  Ecuatoriano para procesos deportivos oficiales.</p>
                          </li>

                          <li>
                              <p><span class="icon-check-mark"></span> Solo compartimos la información necesaria y
                                  siempre conforme a la normativa vigente.</p>
                          </li>
                      </ul>
                  </div>
              </div>
          </div>

          <div class="privacy-policy-page__text4">
              <h2>Seguridad de la información</h2>
              <p>En FENA aplicamos medidas técnicas, administrativas y organizativas razonables para proteger su
                  información personal frente a accesos no autorizados, pérdida, alteración o divulgación
                  indebida. El acceso a los datos está restringido al personal autorizado que los necesita para
                  cumplir con las finalidades institucionales descritas en esta política, quienes están obligados
                  a mantener la confidencialidad de la información. Conservamos sus datos únicamente durante el
                  tiempo necesario para cumplir con los fines para los que fueron recopilados y con las
                  obligaciones legales y deportivas aplicables. Si bien implementamos medidas de protección
                  adecuadas, ningún sistema es completamente infalible; por ello trabajamos de forma continua
                  para reforzar la seguridad de nuestras plataformas y resguardar la integridad de su
                  información personal.</p>
          </div>

          <div class="privacy-policy-page__list">
              <div class="row">
                  <div class="col-xl-6">
                      <ul>
                          <li>
                              <p><span class="icon-check-mark"></span> Derecho de acceso: conocer qué datos
                                  personales tratamos sobre usted.</p>
                          </li>

                          <li>
                              <p><span class="icon-check-mark"></span> Derecho de rectificación: solicitar la
                                  corrección de datos inexactos o desactualizados.
                              </p>
                          </li>

                          <li>
                              <p><span class="icon-check-mark"></span> Derecho de eliminación: pedir la supresión
                                  de sus datos cuando proceda.</p>
                          </li>

                          <li>
                              <p><span class="icon-check-mark"></span> Derecho a retirar el consentimiento
                                  otorgado en cualquier momento.</p>
                          </li>
                      </ul>
                  </div>

                  <div class="col-xl-6">
                      <ul>
                          <li>
                              <p><span class="icon-check-mark"></span> Almacenamiento seguro de la información en
                                  sistemas con acceso restringido.</p>
                          </li>

                          <li>
                              <p><span class="icon-check-mark"></span> Acceso limitado al personal autorizado de la
                                  Federación.
                              </p>
                          </li>

                          <li>
                              <p><span class="icon-check-mark"></span> Tratamiento confidencial de los datos de
                                  deportistas, entrenadores, jueces y clubes.</p>
                          </li>

                          <li>
                              <p><span class="icon-check-mark"></span> Conservación de los datos solo por el tiempo
                                  necesario según la normativa vigente.</p>
                          </li>
                      </ul>
                  </div>
              </div>
          </div>

          <div class="privacy-policy-page__text5">
              <p>FENA podrá actualizar esta Política de privacidad periódicamente con el fin de reflejar cambios
                  normativos, mejoras en nuestros servicios o ajustes en nuestras prácticas de tratamiento de
                  datos. Cualquier modificación será publicada en esta misma página, indicando su fecha de
                  vigencia, por lo que le recomendamos revisarla de forma regular. El uso continuado de nuestro
                  sitio web y servicios tras la publicación de los cambios implica la aceptación de la política
                  actualizada. Si tiene preguntas, comentarios o desea ejercer sus derechos de acceso,
                  rectificación o eliminación de datos, puede contactarnos a través del correo
                  secretaria@ecuadoraquatics.com, al teléfono (593) 04-2295804, o de forma presencial en la Av. de
                  las Américas, Plazoleta Olímpica, Edificio de Federaciones, Guayaquil, Ecuador. Nuestro equipo
                  atenderá su solicitud conforme a la normativa vigente.</p>
          </div>
      </div>
  </section>
</template>
