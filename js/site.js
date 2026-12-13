/* kfmn.cz site script: the copyright year and the polygon background.
   Needs js/particles.min.js loaded first. */
(function () {
  "use strict";

  // Copyright year: the page says 2026; keep it current.
  function setYear() {
    var el = document.getElementById("copyright-year");
    if (el) el.textContent = String(new Date().getFullYear());
  }

  // Polygon background (particles.js). Visitors who ask their system for
  // reduced motion get the same network, drawn once and kept still.
  function startParticles() {
    if (typeof window.particlesJS !== "function") return;
    var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    window.particlesJS("particles-js", {
      particles: {
        number: { value: 159, density: { enable: true, value_area: 801.7060304327614 } },
        color: { value: "#ffffff" },
        shape: { type: "circle", stroke: { width: 0, color: "#000000" } },
        opacity: { value: 0.5, random: false, anim: { enable: false } },
        size: { value: 3, random: true, anim: { enable: false } },
        line_linked: { enable: true, distance: 150, color: "#ffffff", opacity: 0.4, width: 1 },
        move: {
          enable: !still, speed: 2, direction: "none", random: false,
          straight: false, out_mode: "out", bounce: false,
          attract: { enable: false, rotateX: 600, rotateY: 1200 }
        }
      },
      interactivity: {
        detect_on: "canvas",
        events: {
          onhover: { enable: !still, mode: "repulse" },
          onclick: { enable: !still, mode: "push" },
          resize: true
        },
        modes: {
          repulse: { distance: 200, duration: 0.4 },
          push: { particles_nb: 4 }
        }
      },
      retina_detect: true
    });
  }

  setYear();
  startParticles();
})();
