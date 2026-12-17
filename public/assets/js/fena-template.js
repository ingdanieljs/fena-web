/*
 * FENA - JS de la plantilla adaptado a Nuxt (solo lo que usan las páginas).
 * initGlobal(): una sola vez (preloader, cursor, header fijo).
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

  function initGlobal() {
    // Preloader
    if (document.readyState === "complete") {
      $(".js-preloader").delay(200).fadeOut(300);
    } else {
      $(window).on("load", function () {
        $(".js-preloader").delay(200).fadeOut(300);
      });
    }

    // Custom cursor
    if ($(".custom-cursor").length) {
      var cursor = document.querySelector(".custom-cursor__cursor");
      var cursorinner = document.querySelector(".custom-cursor__cursor-two");

      $(document).on("mousemove", function (e) {
        cursor.style.transform = `translate3d(calc(${e.clientX}px - 50%), calc(${e.clientY}px - 50%), 0)`;
        cursorinner.style.left = e.clientX + "px";
        cursorinner.style.top = e.clientY + "px";
      });
      $(document).on("mousedown", function () {
        cursor.classList.add("click");
        cursorinner.classList.add("custom-cursor__innerhover");
      });
      $(document).on("mouseup", function () {
        cursor.classList.remove("click");
        cursorinner.classList.remove("custom-cursor__innerhover");
      });
      $(document).on("mouseover", "a", function () {
        cursor.classList.add("custom-cursor__hover");
      });
      $(document).on("mouseleave", "a", function () {
        cursor.classList.remove("custom-cursor__hover");
      });
    }

    // Sticky header
    $(window).on("scroll", function () {
      var stricky = $(".stricked-menu");
      if (stricky.length) {
        stricky.toggleClass("stricky-fixed", $(window).scrollTop() > 300);
      }
    });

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
