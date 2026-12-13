/* kfmn.cz site script: copyright year, theme switch and the polygon background.
   Needs js/particles.min.js loaded first and js/theme.js in <head>. */
(function () {
  "use strict";

  var root = document.documentElement;
  var COLOURS = {
    dark: { neutral: "#ffffff", accent: "#00ec72" },
    light: { neutral: "#111111", accent: "#00985a" }
  };
  var lightQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: light)") : null;
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var buttons = [].slice.call(document.querySelectorAll('.theme-switch [role="radio"]'));

  // Copyright year: the page says 2026; keep it current.
  function setYear() {
    var el = document.getElementById("copyright-year");
    if (el) el.textContent = String(new Date().getFullYear());
  }

  // Theme mode: "dark", "light" or "auto". Stored only for dark/light;
  // works in memory when storage is blocked.
  function storedMode() {
    try {
      var t = window.localStorage.getItem("theme");
      return t === "dark" || t === "light" ? t : "auto";
    } catch (e) { return "auto"; }
  }
  function store(mode) {
    try {
      if (mode === "auto") window.localStorage.removeItem("theme");
      else window.localStorage.setItem("theme", mode);
    } catch (e) { /* storage blocked */ }
  }
  var mode = storedMode();
  function effectiveTheme() {
    if (mode !== "auto") return mode;
    return lightQuery && lightQuery.matches ? "light" : "dark";
  }

  function updateSwitch() {
    buttons.forEach(function (b) {
      var on = b.getAttribute("data-mode") === mode;
      b.setAttribute("aria-checked", on ? "true" : "false");
      b.tabIndex = on ? 0 : -1;
    });
  }

  function applyMode(next) {
    mode = next;
    store(next);
    if (next === "auto") root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", next);
    updateSwitch();
    startParticles(effectiveTheme());
  }

  function setupSwitch() {
    buttons.forEach(function (b, i) {
      b.addEventListener("click", function () { applyMode(b.getAttribute("data-mode")); });
      // Radio group keys: arrows move the choice.
      b.addEventListener("keydown", function (e) {
        var step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        var next = buttons[(i + step + buttons.length) % buttons.length];
        applyMode(next.getAttribute("data-mode"));
        next.focus();
      });
    });
    updateSwitch();
    if (lightQuery) {
      var onChange = function () { if (mode === "auto") startParticles(effectiveTheme()); };
      if (lightQuery.addEventListener) lightQuery.addEventListener("change", onChange);
      else if (lightQuery.addListener) lightQuery.addListener(onChange);
    }
  }

  // Polygon background (particles.js): about 1 in 8 nodes accent green, lines
  // neutral. Restarted with the theme's colours when the theme changes.
  // Reduced motion: the same network, drawn once and kept still.
  function startParticles(theme) {
    if (typeof window.particlesJS !== "function") return;
    if (window.pJSDom && window.pJSDom.length) {
      window.pJSDom.forEach(function (p) { p.pJS.fn.vendors.destroypJS(); });
    }
    window.pJSDom = []; // destroypJS sets it to null
    var c = COLOURS[theme];
    var n = c.neutral;

    window.particlesJS("particles-js", {
      particles: {
        number: { value: 159, density: { enable: true, value_area: 801.7060304327614 } },
        color: { value: [n, n, n, n, n, n, n, c.accent] },
        shape: { type: "circle", stroke: { width: 0, color: "#000000" } },
        opacity: { value: 0.5, random: false, anim: { enable: false } },
        size: { value: 3, random: true, anim: { enable: false } },
        line_linked: { enable: true, distance: 150, color: n, opacity: 0.4, width: 1 },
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
  setupSwitch();
  startParticles(effectiveTheme());
})();
