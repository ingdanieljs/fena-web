// Microsoft Clarity (mapas de calor y grabación de visitas). El proyecto se
// define con NUXT_PUBLIC_CLARITY_ID (vacío lo apaga) y, como Tag Manager, solo
// carga en el build. Las visitas al navegar sin recargar las detecta solo.
//
// Nunca corre en /denuncias, que es un canal confidencial. Enmascarar no
// alcanza: Clarity oculta los textos, pero envía los enlaces (el de
// seguimiento lleva el caso y el correo) y las casillas marcadas. Y una vez
// cargado sigue grabando hasta salir de la página, así que:
//  - si la visita empieza en /denuncias, no se carga, ni al pasar a otra sección;
//  - si empieza en otra página, entrar a /denuncias recarga y lo deja afuera.
const isPrivate = (path) => /^\/denuncias(\/|$)/i.test(path);

export default defineNuxtPlugin(() => {
  const id = useRuntimeConfig().public.clarityId;
  if (import.meta.dev || !id || isPrivate(useRoute().path)) return;

  useHead({
    script: [{
      key: "clarity",
      innerHTML: `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};`
        + `t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;`
        + `y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);`
        + `})(window,document,"clarity","script",${JSON.stringify(id)});`,
    }],
  });

  if (import.meta.client) {
    useRouter().beforeEach((to) => {
      if (!isPrivate(to.path)) return;
      window.location.assign(to.fullPath);
      return false;
    });
  }
});
