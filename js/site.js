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
          // The page feeds the pointer in (setupPointer): text layers cover the canvas.
          onhover: { enable: !still, mode: "grab" },
          onclick: { enable: false, mode: "push" },
          resize: true
        },
        modes: {
          grab: { distance: 150, line_linked: { opacity: 0.5 } },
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

  function pjs() {
    var inst = window.pJSDom && window.pJSDom[0];
    return inst ? inst.pJS : null;
  }

  // Cursor light. A mouse or pen pointer (never touch) is fed into particles.js, which
  // can't see it itself because the text layers cover its canvas: "grab" lines join the
  // pointer to nearby nodes, and nodes within TINT_RADIUS blend to the accent green.
  // A soft green glow (.cursor-glow) follows the pointer. Reduced motion: glow only,
  // placed directly; the still network isn't touched.
  var TINT_RADIUS = 150;
  var pointer = { x: 0, y: 0, inside: false };
  var party = { level: 0, until: 0 }; // easter egg: 0..1, whole network accent
  var glow = null, glowX = 0, glowY = 0, glowRaf = 0;

  function setupPointer() {
    // Network coordinates are relative to its canvas, which scrolls with the page in the
    // narrow layout: re-fed on scroll too, so the tint stays under a still pointer.
    function feed() {
      var p = pjs();
      if (!p || still || !pointer.inside) return;
      var box = p.canvas.el.getBoundingClientRect();
      var r = p.tmp.retina ? p.canvas.pxratio : 1;
      p.interactivity.mouse.pos_x = (pointer.x - box.left) * r;
      p.interactivity.mouse.pos_y = (pointer.y - box.top) * r;
      p.interactivity.status = "mousemove";
    }
    window.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      pointer.x = e.clientX; pointer.y = e.clientY; pointer.inside = true;
      feed();
      moveGlow();
    }, { passive: true });
    window.addEventListener("scroll", feed, { passive: true });
    document.addEventListener("mouseout", function (e) {
      if (e.relatedTarget) return; // still inside the page
      pointer.inside = false;
      var p = pjs();
      if (p && !still) {
        p.interactivity.mouse.pos_x = null;
        p.interactivity.mouse.pos_y = null;
        p.interactivity.status = "mouseleave";
      }
      if (glow) glow.classList.remove("is-on");
    });
  }

  function setupGlow() {
    if (!window.matchMedia || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    var home = document.querySelector(".s-home");
    if (!home) return;
    glow = document.createElement("div");
    glow.className = "cursor-glow";
    glow.setAttribute("aria-hidden", "true");
    home.appendChild(glow);
  }
  function placeGlow(x, y) { glow.style.transform = "translate(" + x + "px, " + y + "px)"; }
  function moveGlow() {
    if (!glow) return;
    if (still || !glow.classList.contains("is-on")) {
      glowX = pointer.x; glowY = pointer.y;
      placeGlow(glowX, glowY);
      glow.classList.add("is-on");
      return;
    }
    if (!glowRaf) glowRaf = window.requestAnimationFrame(stepGlow);
  }
  // Ease towards the pointer; stop once caught up, so a still pointer costs no frames.
  function stepGlow() {
    glowRaf = 0;
    glowX += (pointer.x - glowX) * 0.18;
    glowY += (pointer.y - glowY) * 0.18;
    if (Math.abs(pointer.x - glowX) < 0.5 && Math.abs(pointer.y - glowY) < 0.5) {
      glowX = pointer.x; glowY = pointer.y;
      placeGlow(glowX, glowY);
      return;
    }
    placeGlow(glowX, glowY);
    glowRaf = window.requestAnimationFrame(stepGlow);
  }

  function mixRgb(a, b, f) {
    return { r: Math.round(a.r + (b.r - a.r) * f), g: Math.round(a.g + (b.g - a.g) * f), b: Math.round(a.b + (b.b - a.b) * f) };
  }
  function smooth(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }

  // Runs before every network draw: each node's colour from its role, the pointer and
  // the easter egg. (recolourParticles sets roles; this keeps the frame consistent.)
  function tintFrame(p) {
    updateParty();
    var c = COLOURS[effectiveTheme()];
    var acc = rgb(c.accent), neu = rgb(c.neutral);
    var m = p.interactivity.mouse;
    var live = !still && pointer.inside && p.interactivity.status === "mousemove" && m.pos_x !== null;
    var reach = TINT_RADIUS * (p.tmp.retina ? p.canvas.pxratio : 1);
    p.particles.array.forEach(function (n) {
      // Nodes the library adds later (resize top-up, reduced-motion rebuild, clicks) get
      // their role from the colour they were born with, before it is first overwritten.
      if (n.kfmnAccent === undefined) {
        var x = n.color.rgb;
        n.kfmnAccent = !!x && x.r === acc.r && x.g === acc.g && x.b === acc.b;
      }
      var base = n.kfmnAccent ? acc : neu;
      var f = party.level;
      if (live) {
        var dx = n.x - m.pos_x, dy = n.y - m.pos_y;
        var d = Math.sqrt(dx * dx + dy * dy);
        if (d < reach) f = Math.max(f, smooth(1 - d / reach));
      }
      n.color.rgb = f > 0 ? mixRgb(base, acc, f) : base;
    });
    p.particles.line_linked.color_rgb_line = party.level > 0 ? mixRgb(neu, acc, party.level) : neu;
    showParty();
  }
  // The network layer is drawn at 35 % (stylesheet); the easter egg lifts it to 70 %
  // with the green, then hands back to the stylesheet.
  var layerEl = document.getElementById("particles-js");
  function showParty() {
    if (!layerEl) return;
    layerEl.style.opacity = party.level > 0 ? String(Math.round((0.35 + 0.35 * party.level) * 1000) / 1000) : "";
  }
  // Easter egg level: eases to 1 while active and back to 0 after (animated network only;
  // with reduced motion triggerParty switches it directly).
  var PARTY_MS = 4000, FADE_MS = 400, lastFrame = 0;
  function updateParty() {
    if (still) return;
    var now = Date.now();
    var dt = lastFrame ? Math.min(now - lastFrame, 100) : 16;
    lastFrame = now;
    var target = now < party.until ? 1 : 0;
    if (party.level < target) party.level = Math.min(1, party.level + dt / FADE_MS);
    else if (party.level > target) party.level = Math.max(0, party.level - dt / FADE_MS);
  }

  function redraw() {
    var p = pjs();
    if (p) p.fn.particlesDraw();
  }

  // Easter egg: typing "kfmn", or 5 quick clicks/taps on the headline's full stop, turns
  // the whole network (nodes and lines) accent green and twice as strong for 4 s.
  // Re-triggering extends it.
  function triggerParty() {
    party.until = Date.now() + PARTY_MS;
    if (!still) return; // tintFrame eases it in and out
    party.level = 1;
    redraw();
    clearTimeout(party.timer);
    party.timer = setTimeout(function () { party.level = 0; party.until = 0; redraw(); }, PARTY_MS);
  }
  function setupEgg() {
    var typed = "", lastKey = 0;
    document.addEventListener("keydown", function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      var t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      var now = Date.now();
      if (now - lastKey > 1500) typed = "";
      lastKey = now;
      if (!e.key || e.key.length !== 1) return;
      typed = (typed + e.key.toLowerCase()).slice(-4);
      if (typed === "kfmn") { typed = ""; triggerParty(); }
    });
    var dot = document.querySelector("h1 .dot");
    if (!dot) return;
    var taps = [];
    dot.addEventListener("click", function () {
      var now = Date.now();
      taps = taps.filter(function (t) { return now - t < 2000; });
      taps.push(now);
      if (taps.length >= 5) { taps = []; triggerParty(); }
    });
  }

  // Click (or tap) on an empty spot adds 4 nodes there; at most MAX_ADDED added nodes,
  // the oldest go first. Not on links, controls, the logo or the full stop.
  var MAX_ADDED = 40;
  function setupPush() {
    window.addEventListener("click", function (e) {
      if (e.button !== 0) return;
      var t = e.target;
      if (t && t.closest && t.closest("a, button, input, label, [role=radio], .home-tools, .home-logo, h1 .dot")) return;
      var sel = window.getSelection && window.getSelection();
      if (sel && String(sel).length) return;
      var p = pjs();
      if (!p) return;
      var box = p.canvas.el.getBoundingClientRect();
      var r = p.tmp.retina ? p.canvas.pxratio : 1;
      var list = p.particles.array;
      var before = list.length;
      p.fn.modes.pushParticles(4, { pos_x: (e.clientX - box.left) * r, pos_y: (e.clientY - box.top) * r });
      var acc = rgb(COLOURS[effectiveTheme()].accent);
      list.slice(before).forEach(function (n) {
        var x = n.color.rgb;
        n.kfmnAdded = true;
        // With reduced motion the push already drew (and tintFrame set the role).
        if (n.kfmnAccent === undefined) n.kfmnAccent = !!x && x.r === acc.r && x.g === acc.g && x.b === acc.b;
      });
      var added = list.filter(function (n) { return n.kfmnAdded; });
      while (added.length > MAX_ADDED) list.splice(list.indexOf(added.shift()), 1);
      if (still) redraw();
    });
  }

  // particles.js looks particlesDraw up on its fn object every frame, so wrapping it
  // here runs tintFrame before each draw (also the single draws of reduced motion).
  function hookDraw() {
    var p = pjs();
    if (!p || p.fn.kfmnHooked) return;
    var draw = p.fn.particlesDraw;
    p.fn.particlesDraw = function () { tintFrame(p); draw(); };
    // On resize the library tops the network up or trims it to its density target,
    // counting every node. Added (clicked) nodes are left out of that count, so they
    // never push the background network out (phones fire resize on scroll and rotation).
    var densify = p.fn.vendors.densityAutoParticles;
    p.fn.vendors.densityAutoParticles = function () {
      var added = p.particles.array.filter(function (n) { return n.kfmnAdded; });
      if (!added.length) { densify(); return; }
      p.particles.array = p.particles.array.filter(function (n) { return !n.kfmnAdded; });
      densify();
      p.particles.array = p.particles.array.concat(added);
      if (still) p.fn.particlesDraw();
    };
    p.fn.kfmnHooked = true;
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
  hookDraw();
  setupGlow();
  setupPointer();
  setupPush();
  setupEgg();
})();
