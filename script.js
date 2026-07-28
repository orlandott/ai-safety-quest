/* AI Safety Quest shared interactions */

(function () {
  "use strict";

  // Nav: hairline shadow once the page scrolls
  var nav = document.querySelector(".site-nav");
  function onScroll() {
    if (nav) nav.classList.toggle("scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Mobile menu
  var burger = document.querySelector(".nav-burger");
  if (burger) {
    burger.addEventListener("click", function () {
      var open = document.body.classList.toggle("menu-open");
      burger.setAttribute("aria-expanded", String(open));
    });
    document.querySelectorAll(".nav-links a").forEach(function (a) {
      a.addEventListener("click", function () {
        document.body.classList.remove("menu-open");
        burger.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Scroll-reveal with stagger.
  // Runs at load and again whenever render.js adds blocks, so sections built
  // from content/*.json animate exactly like hand-written ones.
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var io = null;

  if (!reduced && "IntersectionObserver" in window) {
    io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
  }

  function wireReveals() {
    document.querySelectorAll("[data-stagger]").forEach(function (parent) {
      parent.querySelectorAll(".reveal").forEach(function (el, i) {
        el.style.transitionDelay = i * 90 + "ms";
      });
    });
    document.querySelectorAll(".reveal:not([data-observed])").forEach(function (el) {
      el.setAttribute("data-observed", "");
      if (io) { io.observe(el); } else { el.classList.add("in"); }
    });
  }

  wireReveals();
  document.addEventListener("quest:rendered", wireReveals);

  // Footer year
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
