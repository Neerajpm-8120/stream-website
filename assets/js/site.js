/* STREAM Apex Hub — shared behaviour: language toggle, menus, tabs, pillars wheel, filters, icons. */
(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.add("js");

  /* ---------- Language toggle ----------
     English lives in the markup. Malayalam lives in data-ml (text), data-ml-html (markup),
     data-ml-placeholder, data-ml-aria-label, data-ml-alt and data-ml-title. */
  var STORE = "stream-lang";
  var ATTRS = ["placeholder", "aria-label", "alt", "title"];

  function remember(el) {
    if (el.hasAttribute("data-ml") && !el.hasAttribute("data-en")) el.setAttribute("data-en", el.textContent);
    if (el.hasAttribute("data-ml-html") && !el.hasAttribute("data-en-html")) el.setAttribute("data-en-html", el.innerHTML);
    ATTRS.forEach(function (a) {
      if (el.hasAttribute("data-ml-" + a) && !el.hasAttribute("data-en-" + a)) el.setAttribute("data-en-" + a, el.getAttribute(a) || "");
    });
  }

  function applyLang(lang) {
    var sel = "[data-ml],[data-ml-html]," + ATTRS.map(function (a) { return "[data-ml-" + a + "]"; }).join(",");
    document.querySelectorAll(sel).forEach(function (el) {
      remember(el);
      var ml = lang === "ml";
      if (el.hasAttribute("data-ml")) el.textContent = ml ? el.getAttribute("data-ml") : el.getAttribute("data-en");
      if (el.hasAttribute("data-ml-html")) el.innerHTML = ml ? el.getAttribute("data-ml-html") : el.getAttribute("data-en-html");
      ATTRS.forEach(function (a) {
        if (el.hasAttribute("data-ml-" + a)) el.setAttribute(a, ml ? el.getAttribute("data-ml-" + a) : el.getAttribute("data-en-" + a));
      });
    });
    root.setAttribute("lang", lang === "ml" ? "ml" : "en");
    document.querySelectorAll(".lang-toggle button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-set-lang") === lang));
    });
    try { localStorage.setItem(STORE, lang); } catch (e) { /* storage blocked: language still switches */ }
    document.dispatchEvent(new CustomEvent("stream:lang", { detail: { lang: lang } }));
    if (window.lucide) window.lucide.createIcons();
  }
  window.streamLang = function () { return root.getAttribute("lang") === "ml" ? "ml" : "en"; };
  window.streamApplyLang = applyLang;

  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-set-lang]");
    if (b) applyLang(b.getAttribute("data-set-lang"));
  });

  /* ---------- Mobile menu ---------- */
  var menuBtn = document.querySelector(".menu-btn");
  var nav = document.getElementById("site-nav");
  function closeMenu(focusBtn) {
    if (!nav || !menuBtn) return;
    nav.classList.remove("is-open");
    menuBtn.setAttribute("aria-expanded", "false");
    if (focusBtn) menuBtn.focus();
  }
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = !nav.classList.contains("is-open");
      nav.classList.toggle("is-open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
      if (open) { var first = nav.querySelector("a"); if (first) first.focus(); }
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("is-open")) closeMenu(true); });
    window.addEventListener("resize", function () { if (window.innerWidth >= 1080) closeMenu(false); });
  }

  /* ---------- Tabs (WAI-ARIA tabs pattern, manual activation not needed: panels are cheap) ---------- */
  document.querySelectorAll("[role='tablist']").forEach(function (list) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll("[role='tab']"));
    function select(tab, focus) {
      var activePanel = tab.getAttribute("aria-controls");
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        var id = t.getAttribute("aria-controls");
        var panel = document.getElementById(id);
        /* several tabs may share one panel (e.g. a re-filtered table): never hide the active one */
        if (panel) panel.hidden = id !== activePanel;
      });
      var shown = document.getElementById(activePanel);
      if (shown) shown.setAttribute("aria-labelledby", tab.id);
      if (focus) tab.focus();
      list.dispatchEvent(new CustomEvent("stream:tab", { detail: { id: tab.id }, bubbles: true }));
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(t, false); });
      t.addEventListener("keydown", function (e) {
        var n = null;
        if (e.key === "ArrowRight") n = tabs[(i + 1) % tabs.length];
        if (e.key === "ArrowLeft") n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === "Home") n = tabs[0];
        if (e.key === "End") n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
  });

  /* ---------- Home: header turns solid once the page scrolls past the top of the hero ---------- */
  var header = document.querySelector(".home .site-header");
  if (header) {
    var ticking = false;
    var setScrolled = function () { header.classList.toggle("is-scrolled", window.scrollY > 24); ticking = false; };
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; window.requestAnimationFrame(setScrolled); } }, { passive: true });
    setScrolled();
  }

  /* ---------- Login menu (disclosure) ---------- */
  document.querySelectorAll(".login-menu").forEach(function (menu) {
    var btn = menu.querySelector(".login-menu__btn");
    var list = menu.querySelector(".login-menu__list");
    if (!btn || !list) return;
    function set(open, focusBtn) {
      list.hidden = !open;
      btn.setAttribute("aria-expanded", String(open));
      if (!open && focusBtn) btn.focus();
    }
    btn.addEventListener("click", function () { set(list.hidden, false); });
    document.addEventListener("click", function (e) { if (!list.hidden && !menu.contains(e.target)) set(false, false); });
    menu.addEventListener("keydown", function (e) { if (e.key === "Escape" && !list.hidden) { e.stopPropagation(); set(false, true); } });
    menu.addEventListener("focusout", function (e) { if (!list.hidden && e.relatedTarget && !menu.contains(e.relatedTarget)) set(false, false); });
  });

  /* ---------- Four pillars wheel: pick a quadrant, the centre and caption follow ---------- */
  document.querySelectorAll("[data-wheel]").forEach(function (wheel) {
    var qs = Array.prototype.slice.call(wheel.querySelectorAll(".wheel__q"));
    var outcomeEl = wheel.querySelector("[data-wheel-outcome]");
    var nameEl = wheel.querySelector("[data-wheel-name]");
    var caption = wheel.querySelector("[data-wheel-caption]");
    function text(el) { return el ? el.textContent.trim() : ""; }
    function render(q) {
      var ml = window.streamLang() === "ml";
      var name = text(q.querySelector("b"));
      var skills = Array.prototype.map.call(q.querySelectorAll("i"), text);
      var outcome = ml ? q.getAttribute("data-outcome-ml") : q.getAttribute("data-outcome");
      qs.forEach(function (o) { o.setAttribute("aria-pressed", String(o === q)); });
      wheel.style.setProperty("--pillar", q.getAttribute("data-color"));
      if (outcomeEl) outcomeEl.textContent = outcome;
      if (nameEl) nameEl.textContent = name;
      if (!caption) return;
      var list = ml ? skills.join(", ") : skills.length > 1 ? skills.slice(0, -1).join(", ").toLowerCase() + " and " + skills[skills.length - 1].toLowerCase() : (skills[0] || "").toLowerCase();
      var strong = document.createElement("strong");
      strong.textContent = name;
      caption.textContent = "";
      caption.appendChild(strong);
      caption.appendChild(document.createTextNode(ml ? ": " + list + ". ഫലം: " + outcome + "." : " builds " + list + ". Outcome: " + outcome + "."));
    }
    qs.forEach(function (q) { q.addEventListener("click", function () { render(q); }); });
    document.addEventListener("stream:lang", function () {
      render(wheel.querySelector('.wheel__q[aria-pressed="true"]') || qs[0]);
    });
  });

  /* ---------- Filter buttons (projects page) ---------- */
  document.querySelectorAll("[data-filter-group]").forEach(function (group) {
    var target = document.getElementById(group.getAttribute("data-filter-group"));
    var status = group.parentNode.querySelector("[data-filter-status]");
    var buttons = Array.prototype.slice.call(group.querySelectorAll("[data-filter]"));
    if (!target) return;
    function apply(btn) {
      var key = btn.getAttribute("data-filter");
      var shown = 0;
      buttons.forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
      Array.prototype.forEach.call(target.children, function (item) {
        var on = key === "all" || item.getAttribute("data-topic") === key;
        item.hidden = !on;
        if (on) shown++;
      });
      if (status) {
        var ml = window.streamLang() === "ml";
        var label = btn.textContent.trim();
        status.textContent = key === "all"
          ? (ml ? shown + " പ്രോജക്ടുകൾ കാണിക്കുന്നു" : "Showing all " + shown + " projects")
          : (ml ? label + ": " + shown + " പ്രോജക്ട്" : "Showing " + shown + " " + (shown === 1 ? "project" : "projects") + " on " + label);
      }
    }
    buttons.forEach(function (b) { b.addEventListener("click", function () { apply(b); }); });
    document.addEventListener("stream:lang", function () {
      apply(group.querySelector('[aria-pressed="true"]') || buttons[0]);
    });
  });

  /* ---------- Count-up numbers (impact band) ----------
     The real figure stays in the element's text, so screen readers, the language toggle and no-JS
     visitors always get the final value. While counting, the text is made transparent and the
     running number is drawn over it from data-count (CSS ::after, hidden from assistive tech).
     The box keeps the final width, so nothing jumps. Skipped entirely under reduced motion. */
  var counters = document.querySelectorAll("[data-count-up] strong");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (counters.length && !reduce && "IntersectionObserver" in window) {
    var NUM = /\d[\d,]*(?:\.\d+)?/;
    var group = function (s) { return s.replace(/\B(?=(\d{3})+(?!\d))/g, ","); };
    var frameText = function (el, t) {
      var text = el.textContent, m = text.match(NUM);
      if (!m) return text;
      var raw = m[0], target = parseFloat(raw.replace(/,/g, ""));
      var dec = (raw.split(".")[1] || "").length;
      var n = (target * t).toFixed(dec);
      if (raw.indexOf(",") > -1) { var parts = n.split("."); parts[0] = group(parts[0]); n = parts.join("."); }
      return text.slice(0, m.index) + n + text.slice(m.index + raw.length);
    };
    var run = function (el, delay) {
      var start = null, DUR = 1600;
      el.setAttribute("data-count", frameText(el, 0));
      var step = function (now) {
        if (start === null) start = now + delay;
        var p = Math.min(1, Math.max(0, (now - start) / DUR));
        var eased = 1 - Math.pow(1 - p, 4); /* fast start, gentle landing */
        el.setAttribute("data-count", frameText(el, eased));
        if (p < 1) window.requestAnimationFrame(step);
        else { el.classList.remove("is-counting"); el.removeAttribute("data-count"); }
      };
      window.requestAnimationFrame(step);
    };
    counters.forEach(function (el) { el.classList.add("is-counting"); el.setAttribute("data-count", frameText(el, 0)); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        e.target.querySelectorAll("strong").forEach(function (el, i) { run(el, i * 90); });
      });
    }, { threshold: 0.35 });
    document.querySelectorAll("[data-count-up]").forEach(function (g) { io.observe(g); });
  }

  /* ---------- Footer year ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Start ---------- */
  function start() {
    if (window.lucide) window.lucide.createIcons();
    var saved = "en";
    try { saved = localStorage.getItem(STORE) || "en"; } catch (e) { saved = "en"; }
    applyLang(saved);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
