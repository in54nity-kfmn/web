/* kfmn.cz site script: copyright year, Prague clock, theme switch and the polygon background.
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

  // Prague clock at the end of the copyright line: "Praha 14:32" / "Prague 14:32",
  // always Europe/Prague time, updated on the minute (and when the tab comes back).
  // Added by script, so without JavaScript the line is unchanged.
  function setupClock() {
    var line = document.querySelector(".home-copyright");
    if (!line || !window.Intl) return;
    var fmt;
    try {
      fmt = new Intl.DateTimeFormat("cs-CZ", { timeZone: "Europe/Prague", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    } catch (err) { return; }
    var label = /^cs/i.test(root.lang || "") ? "Praha" : "Prague";
    var span = document.createElement("span");
    span.className = "home-clock";
    var time = document.createElement("time");
    span.appendChild(document.createTextNode(label + " "));
    span.appendChild(time);
    line.appendChild(span);
    var timer = null;
    function tick() {
      var now = new Date();
      var text = fmt.format(now);
      time.textContent = text;
      time.setAttribute("datetime", text);
      clearTimeout(timer);
      timer = setTimeout(tick, 60000 - (now.getTime() % 60000) + 50);
    }
    document.addEventListener("visibilitychange", function () { if (!document.hidden) tick(); });
    window.addEventListener("pageshow", tick);
    tick();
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
    recolourParticles(effectiveTheme());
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
      var onChange = function () { if (mode === "auto") recolourParticles(effectiveTheme()); };
      if (lightQuery.addEventListener) lightQuery.addEventListener("change", onChange);
      else if (lightQuery.addListener) lightQuery.addListener(onChange);
    }
  }

  function rgb(hex) {
    return { r: parseInt(hex.slice(1, 3), 16), g: parseInt(hex.slice(3, 5), 16), b: parseInt(hex.slice(5, 7), 16) };
  }
  function palette(c) {
    var n = c.neutral;
    return [n, n, n, n, n, n, n, c.accent];
  }

  // Theme change: recolour the running network in place. (Restarting it would
  // leave particles.js's window resize listener behind each time.) Each node
  // keeps its role: accent nodes stay accent, the rest neutral.
  function recolourParticles(theme) {
    var inst = window.pJSDom && window.pJSDom[0];
    if (!inst) return;
    var pJS = inst.pJS;
    var c = COLOURS[theme];
    pJS.particles.color.value = palette(c); // nodes added later by a click
    pJS.particles.line_linked.color = c.neutral;
    pJS.particles.line_linked.color_rgb_line = rgb(c.neutral);
    pJS.particles.array.forEach(function (p) {
      p.color.value = p.kfmnAccent ? c.accent : c.neutral;
      p.color.rgb = rgb(p.color.value);
    });
    if (still) pJS.fn.particlesDraw(); // no animation loop to pick it up
  }

  // Polygon background (particles.js): about 1 in 8 nodes accent green, lines
  // neutral. Started once; theme changes recolour it (above).
  // Reduced motion: the same network, drawn once and kept still.
  function startParticles(theme) {
    if (typeof window.particlesJS !== "function") return;
    var c = COLOURS[theme];
    var n = c.neutral;

    window.particlesJS("particles-js", {
      particles: {
        number: { value: 159, density: { enable: true, value_area: 801.7060304327614 } },
        color: { value: palette(c) },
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
    // Remember each node's role for recolouring.
    var inst = window.pJSDom && window.pJSDom[0];
    if (inst) inst.pJS.particles.array.forEach(function (p) {
      var x = p.color.rgb;
      p.kfmnAccent = x && x.r === rgb(c.accent).r && x.g === rgb(c.accent).g && x.b === rgb(c.accent).b;
    });
  }

  // Logo: the green dot bounces once, Dock-style, on pointer hover (not touch) or keyboard focus.
  // Runs to the end even if the pointer leaves; not restarted mid-bounce. Off with reduce motion.
  function setupDotBounce() {
    var link = document.querySelector(".home-logo a");
    var dot = link && link.querySelector(".logo-dot");
    if (!dot || still) return;
    function bounce() { dot.classList.add("is-bouncing"); }
    dot.addEventListener("animationend", function () { dot.classList.remove("is-bouncing"); });
    link.addEventListener("pointerenter", function (e) { if (e.pointerType !== "touch") bounce(); });
    link.addEventListener("focus", function () {
      var keyboard = true;
      try { keyboard = link.matches(":focus-visible"); } catch (err) {}
      if (keyboard) bounce();
    });
  }

  setYear();
  setupClock();
  setupSwitch();
  setupDotBounce();
  startParticles(effectiveTheme());
})();
