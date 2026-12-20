// Animación de títulos de la plantilla (antes GSAP SplitText + ScrollTrigger),
// como directiva v-title-animation en el <h2 class="... title-animation"> de
// un bloque .sec-title-animation.animation-styleN:
//  - parte el título en palabras y letras (inline-block), como SplitText;
//  - cuando su borde superior llega al 90 % de la pantalla, las letras entran
//    una tras otra (20 ms entre letras, 1 s, curva Back.easeOut de GSAP):
//    style1 suben girando, style2 llegan desde la derecha, style3 solo
//    aparecen; style4 no se anima.
// Las transiciones están en main.css (.title-split). El título conserva su
// texto para lectores de pantalla en aria-label (las letras sueltas se ocultan).
// En la primera carga, un título que ya está en pantalla se queda como llegó
// en el HTML del servidor: partirlo y ocultarlo para animarlo sería un parpadeo.
const STYLES = ["style1", "style2", "style3"];

const split = (el) => {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const texts = [];
  while (walker.nextNode()) texts.push(walker.currentNode);
  let index = 0;
  for (const text of texts) {
    const parts = text.data.split(/(\s+)/);
    if (!parts.some((part) => part.trim())) continue;
    const fragment = document.createDocumentFragment();
    for (const part of parts) {
      if (!part) continue;
      if (!part.trim()) {
        fragment.append(part);
        continue;
      }
      const word = document.createElement("span");
      word.className = "title-word";
      word.setAttribute("aria-hidden", "true");
      for (const char of part) {
        const letter = document.createElement("span");
        letter.className = "title-char";
        letter.style.setProperty("--i", index++);
        letter.textContent = char;
        word.append(letter);
      }
      fragment.append(word);
    }
    text.replaceWith(fragment);
  }
};

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.directive("title-animation", {
    getSSRProps: () => ({}),
    mounted(el) {
      const box = el.closest(".sec-title-animation");
      const style = box?.className.match(/animation-(style\d)/)?.[1];
      if (!STYLES.includes(style)) return;
      if (nuxtApp.isHydrating && isOnScreen(el)) return;

      const label = el.textContent.replace(/\s+/g, " ").trim();
      if (!el.hasAttribute("aria-label")) el.setAttribute("aria-label", label);
      split(el);
      el.style.perspective = "400px";
      el.classList.add("title-split", `title-split--${style}`);

      const settled = usePageSettled();
      const passed = ref(false);
      // Raíz recortada al 90 % de alto: "pasó" cuando su borde superior está por
      // encima de esa línea (también si ya quedó arriba, como ScrollTrigger).
      const observer = new IntersectionObserver(([entry]) => {
        passed.value = entry.boundingClientRect.top <= entry.rootBounds.bottom;
      }, { rootMargin: "0px 0px -10% 0px" });
      observer.observe(el);

      const stop = watch([passed, settled], () => {
        if (!passed.value || !settled.value) return;
        el.classList.add("is-visible");
        el._titleCleanup();
      });
      el._titleCleanup = () => {
        observer.disconnect();
        stop();
      };
    },
    unmounted(el) {
      el._titleCleanup?.();
    },
  });
});
