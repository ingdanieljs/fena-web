/*
 * FENA - JS de la plantilla adaptado a Nuxt (solo lo que usan las páginas).
 * initGlobal(): una sola vez (refresco de la animación de títulos).
 * initPage():   en cada navegación, sobre el DOM de la página actual
 *               (WOW, video emergente, contadores y animación de títulos).
 * Lo llama app/plugins/template.client.js
 */
(function ($) {
  "use strict";

  gsap.registerPlugin(ScrollTrigger, SplitText);
  gsap.config({
    nullTargetWarn: false,
    trialWarn: false
  });

  var wowInstance = null;

  function title_animation() {
    var tg_var = jQuery('.sec-title-animation');
    if (!tg_var.length) {
      return;
    }
    const quotes = document.querySelectorAll(".sec-title-animation .title-animation");

    quotes.forEach(quote => {

      //Reset if needed
      if (quote.animation) {
        quote.animation.progress(1).kill();
        quote.split.revert();
      }

      var getclass = quote.closest('.sec-title-animation').className;
      var animation = getclass.split('animation-');
      if (animation[1] == "style4") return

      quote.split = new SplitText(quote, {
        type: "lines,words,chars",
        linesClass: "split-line"
      });
      gsap.set(quote, {
        perspective: 400
      });

      if (animation[1] == "style1") {
        gsap.set(quote.split.chars, {
          opacity: 0,
          y: "90%",
          rotateX: "-40deg"
        });
      }
      if (animation[1] == "style2") {
        gsap.set(quote.split.chars, {
          opacity: 0,
          x: "50"
        });
      }
      if (animation[1] == "style3") {
        gsap.set(quote.split.chars, {
          opacity: 0,
        });
      }
      quote.animation = gsap.to(quote.split.chars, {
        scrollTrigger: {
          trigger: quote,
          start: "top 90%",
        },
        x: "0",
        y: "0",
        rotateX: "0",
        opacity: 1,
        duration: 1,
        ease: Back.easeOut,
        stagger: .02
      });
    });
  }

  // Preloader, cursor y header fijo ya viven en Vue (Preloader.vue,
  // CustomCursor.vue y AppHeader.vue).
  function initGlobal() {
    ScrollTrigger.addEventListener("refresh", title_animation);
  }

  function initPage() {
    // Limpia animaciones de la página anterior
    ScrollTrigger.getAll().forEach(function (t) { t.kill(); });

    if ($(".wow").length) {
      if (!wowInstance) {
        wowInstance = new WOW({ boxClass: "wow", animateClass: "animated", mobile: true, live: true });
        wowInstance.init();
      } else {
        wowInstance.sync();
      }
    }

    if ($(".video-popup").length) {
      $(".video-popup").magnificPopup({
        type: "iframe",
        mainClass: "mfp-fade",
        removalDelay: 160,
        preloader: true,

        fixedContentPos: false
      });
    }

    if ($(".odometer").length) {
      var odo = $(".odometer");
      odo.each(function () {
        $(this).appear(function () {
          var countNumber = $(this).attr("data-count");
          $(this).html(countNumber);
        });
      });
    }

    title_animation();

    ScrollTrigger.refresh();
  }

  window.FenaTemplate = { initGlobal: initGlobal, initPage: initPage };
})(jQuery);
