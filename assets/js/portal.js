/* STREAM Apex Hub portal — front-end demo behaviour. No backend: state lives in localStorage.
   Replace the DATA section with API calls when the real portal is built. */
(function () {
  "use strict";

  /* ---------- helpers ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function lang() { return window.streamLang ? window.streamLang() : "en"; }
  function t(en, ml) { return lang() === "ml" && ml ? ml : en; }
  function store(k, v) {
    try {
      if (v === undefined) return JSON.parse(localStorage.getItem("stream-" + k));
      localStorage.setItem("stream-" + k, JSON.stringify(v));
    } catch (e) { return undefined; }
  }
  function num(n) { return new Intl.NumberFormat(lang() === "ml" ? "ml-IN" : "en-IN").format(n); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function icons() { if (window.lucide) window.lucide.createIcons(); }
  function seeded(seed) { var s = seed % 2147483647; if (s <= 0) s += 2147483646; return function () { s = s * 16807 % 2147483647; return (s - 1) / 2147483646; }; }
  function hash(str) { var h = 0; for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0; return Math.abs(h) + 1; }
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- user (shared) ---------- */
  var user = store("user") || { name: "StarGazer_08", role: "student" };
  function paintUser() {
    $$("[data-user-name]").forEach(function (el) { el.textContent = user.name; });
    $$("[data-user-initial]").forEach(function (el) { el.textContent = user.name.charAt(0).toUpperCase(); });
  }
  $$("[data-action='logout']").forEach(function (a) { a.addEventListener("click", function () { try { localStorage.removeItem("stream-user"); } catch (e) { /* ignore */ } }); });

  /* ---------- course state (shared by dashboard + course) ---------- */
  var LESSONS = [
    ["What is energy?", "എന്താണ് ഊർജം?"],
    ["Where our electricity comes from", "നമ്മുടെ വൈദ്യുതി എവിടെ നിന്ന്"],
    ["Light, heat and the sun", "പ്രകാശം, ചൂട്, സൂര്യൻ"],
    ["How a solar cell makes electricity", "സോളാർ സെൽ വൈദ്യുതി ഉണ്ടാക്കുന്നത് എങ്ങനെ"],
    ["Measuring with a multimeter", "മൾട്ടിമീറ്റർ ഉപയോഗിച്ച് അളക്കാം"],
    ["Designing your lamp", "നിങ്ങളുടെ ലാമ്പ് രൂപകൽപ്പന ചെയ്യാം"],
    ["Building and testing", "നിർമ്മിക്കാം, പരീക്ഷിക്കാം"],
    ["What does it cost?", "ഇതിന് എത്ര ചെലവാകും?"]
  ];
  function courseDone() { var d = store("course-sun"); return typeof d === "number" ? d : 3; }
  function paintCourseProgress() {
    var done = courseDone(), pct = Math.round(done / LESSONS.length * 100);
    $$("[data-course-fill]").forEach(function (el) { el.style.width = pct + "%"; });
    $$("[data-course-pct]").forEach(function (el) { el.textContent = pct + "%"; });
    $$("[data-course-label]").forEach(function (el) {
      el.textContent = t(done + " of " + LESSONS.length + " lessons", LESSONS.length + "-ൽ " + done + " പാഠങ്ങൾ");
    });
    var bar = $("[data-course-bar]"); if (bar) bar.setAttribute("aria-valuenow", done);
  }

  /* ================= LOGIN ================= */
  var ROLE_META = {
    student: {
      dest: "dashboard.html",
      stageTag: ["Student mode", "വിദ്യാർത്ഥി മോഡ്"],
      greeting: ["Ready to explore & build?", "പര്യവേക്ഷണം ചെയ്യാനും നിർമ്മിക്കാനും തയ്യാറാണോ?"],
      title: ["Student login", "വിദ്യാർത്ഥി ലോഗിൻ"],
      sub: ["Use the identifier your school or BRC gave you.", "നിങ്ങളുടെ സ്കൂളോ ബി.ആർ.സി.യോ നൽകിയ ഉപയോക്തൃനാമം ഉപയോഗിക്കുക."],
      hint: ["For example, alp-ghss-0421", "ഉദാ. alp-ghss-0421"],
      svg: '<svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16.5 4.5c3.5-.5 6.5 2.5 6 6-.5 3.6-4.2 7.2-8.2 9.4l-5.2-5.2c2.2-4 5.8-7.7 9.4-8.2Z" stroke="#1f2937" stroke-width="1.8" stroke-linejoin="round" fill="#FFF8E6"/><circle cx="16.5" cy="10.5" r="2" fill="#FDB813" stroke="#1f2937" stroke-width="1.4"/><path d="M9.1 14.7 5.5 15l3.1 3.1M13.3 18.9l-.3 3.6-3.1-3.1" stroke="#1f2937" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.5 22.5 8 20" stroke="#FDB813" stroke-width="2" stroke-linecap="round"/></svg>'
    },
    teacher: {
      dest: "teacher-dashboard.html",
      stageTag: ["Teacher mode", "ടീച്ചർ മോഡ്"],
      greeting: ["Inspire today's makers.", "ഇന്നത്തെ പ്രതിഭകൾക്ക് വഴികാട്ടാം."],
      title: ["Teacher login", "ടീച്ചർ ലോഗിൻ"],
      sub: ["Sign in with your school teacher email or ID.", "നിങ്ങളുടെ സ്കൂൾ ടീച്ചർ ഇമെയിൽ അല്ലെങ്കിൽ ഐ.ഡി. ഉപയോഗിച്ച് ലോഗിൻ ചെയ്യുക."],
      hint: ["For example, teacher@ghss.edu.in", "ഉദാ. teacher@ghss.edu.in"],
      svg: '<svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M14 5a6.5 6.5 0 0 0-4 11.6c.7.6 1 1.3 1 2.1v.8h6v-.8c0-.8.3-1.5 1-2.1A6.5 6.5 0 0 0 14 5Z" fill="#FFF8E6" stroke="#1f2937" stroke-width="1.8" stroke-linejoin="round"/><path d="M11.5 22h5M12.5 24.5h3" stroke="#1f2937" stroke-width="1.8" stroke-linecap="round"/><path d="M14 2v1.5M5.5 5.5l1.1 1.1M22.5 5.5l-1.1 1.1" stroke="#FDB813" stroke-width="1.8" stroke-linecap="round"/></svg>'
    },
    brc: {
      dest: "expert-dashboard.html",
      stageTag: ["BRC expert mode", "ബി.ആർ.സി. എക്സ്പെർട്ട് മോഡ്"],
      greeting: ["Guide your block's hubs.", "നിങ്ങളുടെ ബ്ലോക്കിലെ ഹബ്ബുകളെ നയിക്കൂ."],
      title: ["BRC expert login", "ബി.ആർ.സി. എക്സ്പെർട്ട് ലോഗിൻ"],
      sub: ["Sign in with your Block Resource Centre credentials.", "നിങ്ങളുടെ ബി.ആർ.സി. അക്കൗണ്ട് വിവരങ്ങൾ ഉപയോഗിച്ച് ലോഗിൻ ചെയ്യുക."],
      hint: ["For example, brc-alp@stream.kerala.gov.in", "ഉദാ. brc-alp@stream.kerala.gov.in"],
      svg: '<svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="14" cy="14" r="9.5" fill="#FFF8E6" stroke="#1f2937" stroke-width="1.8"/><polygon points="17.8,10.2 15.6,15.6 10.2,17.8 12.4,12.4" fill="#FDB813" stroke="#1f2937" stroke-width="1.5" stroke-linejoin="round"/><circle cx="14" cy="14" r="1.2" fill="#1f2937"/></svg>'
    },
    admin: {
      dest: "admin-dashboard.html",
      stageTag: ["Admin mode", "അഡ്മിൻ മോഡ്"],
      greeting: ["Ecosystem control centre.", "STREAM ഇക്കോസിസ്റ്റം കൺട്രോൾ സെന്റർ."],
      title: ["Admin login", "അഡ്മിൻ ലോഗിൻ"],
      sub: ["Programme administrator access for STREAM Apex Hub.", "STREAM അപെക്സ് ഹബ് പ്രോഗ്രാം അഡ്മിൻ ലോഗിൻ."],
      hint: ["For example, admin@stream.kerala.gov.in", "ഉദാ. admin@stream.kerala.gov.in"],
      svg: '<svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M14 4.2 21.5 7v6.3c0 4.9-3.2 8.7-7.5 10.5-4.3-1.8-7.5-5.6-7.5-10.5V7L14 4.2Z" fill="#FFF8E6" stroke="#1f2937" stroke-width="1.8" stroke-linejoin="round"/><circle cx="14" cy="12.2" r="2.1" fill="#FDB813" stroke="#1f2937" stroke-width="1.4"/><path d="M14 14.3v3.2" stroke="#1f2937" stroke-width="1.8" stroke-linecap="round"/></svg>'
    }
  };

  function normalizeRole(raw) {
    var clean = String(raw || "").toLowerCase().replace(/[^a-z]/g, "");
    if (clean === "expert") return "brc";
    return ROLE_META[clean] ? clean : "student";
  }

  function initLogin() {
    var form = $("[data-login]"); if (!form) return;
    var card = $("[data-login-card]");
    var roleInputs = $$('[name="role"]');
    var illuEl = $("[data-role-illu]");
    var greetingEl = $("[data-role-greeting]");
    var titleEl = $("[data-role-title]");
    var subEl = $("[data-role-sub]");
    var hintEl = $("[data-role-hint]");
    var stageTagEl = $("[data-stage-tag]");
    var mascotWrap = $("[data-mascot]");
    var mascotSpeech = $("[data-mascot-speech]");
    var pupils = $$(".mascot__pupil");
    var stepId = $('[data-step="id"]');
    var stepPw = $('[data-step="pw"]');
    var authBanner = $("[data-auth-banner]");
    var sum = $("[data-error-summary]");
    var submitBtn = $("[data-submit-btn]");
    var submitLabel = $("[data-submit-label]");
    var userInput = $("#username");
    var pwBtn = $("[data-toggle-pw]"), pw = $("#password");

    function currentRole() {
      var checked = roleInputs.find(function (r) { return r.checked; });
      return normalizeRole(checked ? checked.value : "student");
    }

    function replayAnim(el, cls) {
      if (!el || reduceMotion) return;
      el.classList.remove(cls);
      void el.offsetWidth;
      el.classList.add(cls);
    }

    function setPupils(x, y) {
      if (reduceMotion) return;
      pupils.forEach(function (p) {
        p.style.transform = "translate(" + x + "px, " + y + "px)";
      });
    }

    function setMascot(state, speechEn, speechMl) {
      if (mascotWrap) mascotWrap.setAttribute("data-mascot", state);
      if (mascotSpeech && speechEn) {
        mascotSpeech.setAttribute("data-ml", speechMl || speechEn);
        mascotSpeech.textContent = t(speechEn, speechMl);
      }
      if (state === "idle") setPupils(0, 0);
    }

    function syncTrail() {
      if (stepId) stepId.classList.toggle("is-done", Boolean(userInput.value.trim()));
      if (stepPw) stepPw.classList.toggle("is-done", Boolean(pw.value.length));
    }

    function shakeCard() {
      replayAnim(card, "is-shaking");
    }

    function applyRoleUI(role, animate) {
      var meta = ROLE_META[role] || ROLE_META.student;
      if (mascotWrap) mascotWrap.setAttribute("data-role-theme", role);
      if (stageTagEl) {
        stageTagEl.setAttribute("data-ml", meta.stageTag[1]);
        stageTagEl.textContent = t(meta.stageTag[0], meta.stageTag[1]);
      }
      setMascot("idle", meta.greeting[0], meta.greeting[1]);
      if (illuEl) {
        illuEl.innerHTML = meta.svg;
        if (animate) replayAnim(illuEl, "is-pop");
      }
      if (greetingEl) {
        greetingEl.setAttribute("data-ml", meta.greeting[1]);
        greetingEl.textContent = t(meta.greeting[0], meta.greeting[1]);
        if (animate) replayAnim(greetingEl, "is-animating");
      }
      if (titleEl) {
        titleEl.setAttribute("data-ml", meta.title[1]);
        titleEl.textContent = t(meta.title[0], meta.title[1]);
      }
      if (subEl) {
        subEl.setAttribute("data-ml", meta.sub[1]);
        subEl.textContent = t(meta.sub[0], meta.sub[1]);
      }
      if (hintEl) {
        hintEl.setAttribute("data-ml", meta.hint[1]);
        hintEl.textContent = t(meta.hint[0], meta.hint[1]);
      }
      document.title = t(meta.title[0], meta.title[1]) + " — STREAM Apex Hub";
      icons();
    }

    function clearBanners() {
      if (authBanner) { authBanner.className = ""; authBanner.innerHTML = ""; }
      if (sum) { sum.className = ""; sum.innerHTML = ""; }
    }

    var wanted = new URLSearchParams(window.location.search).get("role");
    var initialRole = normalizeRole(wanted);
    var wantedInput = roleInputs.find(function (r) { return r.value === initialRole; });
    if (wantedInput) wantedInput.checked = true;
    applyRoleUI(currentRole(), false);
    syncTrail();

    roleInputs.forEach(function (input) {
      input.addEventListener("change", function () {
        clearBanners();
        applyRoleUI(currentRole(), true);
      });
    });

    $$("[data-role-link]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        var r = normalizeRole(a.getAttribute("data-role-link"));
        var target = roleInputs.find(function (i) { return i.value === r; });
        if (target) {
          e.preventDefault();
          target.checked = true;
          clearBanners();
          applyRoleUI(r, true);
          if (window.history && window.history.replaceState) {
            window.history.replaceState(null, "", "login.html?role=" + r);
          }
          var menuBtn = $(".login-menu__btn");
          if (menuBtn && menuBtn.getAttribute("aria-expanded") === "true") menuBtn.click();
        }
      });
    });

    document.addEventListener("stream:lang", function () {
      applyRoleUI(currentRole(), false);
      setLoading(submitBtn.disabled);
    });

    var parallaxBg = $("[data-parallax-bg]");
    if (parallaxBg && !reduceMotion && window.matchMedia && window.matchMedia("(pointer: fine)").matches) {
      document.addEventListener("mousemove", function (e) {
        var x = (e.clientX / window.innerWidth - 0.5) * 14;
        var y = (e.clientY / window.innerHeight - 0.5) * 10;
        parallaxBg.style.transform = "translate3d(" + x.toFixed(1) + "px, " + y.toFixed(1) + "px, 0)";
      });
    }

    userInput.addEventListener("focus", function () {
      setMascot("typing", "Typing your ID…", "നിങ്ങളുടെ ഐ.ഡി. ടൈപ്പ് ചെയ്യുന്നു…");
      var len = Math.min(userInput.value.length, 24);
      setPupils(((len / 24) * 4 - 2).toFixed(1), 1.5);
    });
    userInput.addEventListener("input", function () {
      syncTrail();
      var len = Math.min(userInput.value.length, 24);
      setPupils(((len / 24) * 4 - 2).toFixed(1), 1.5);
    });
    userInput.addEventListener("blur", function () {
      var meta = ROLE_META[currentRole()];
      setMascot("idle", meta.greeting[0], meta.greeting[1]);
    });

    function syncPwMascot() {
      if (document.activeElement === pw || pw.type === "text") {
        if (pw.type === "text") {
          setMascot("peek", "One quick peek!", "ഒരു ചെറിയ നോട്ടം!");
        } else {
          setMascot("cover", "No peeking! Your secret is safe.", "ഞാൻ നോക്കുന്നില്ല! പാസ്‌വേഡ് സുരക്ഷിതമാണ്.");
        }
      } else {
        var meta = ROLE_META[currentRole()];
        setMascot("idle", meta.greeting[0], meta.greeting[1]);
      }
    }
    pw.addEventListener("focus", syncPwMascot);
    pw.addEventListener("input", syncTrail);
    pw.addEventListener("blur", function () {
      setTimeout(function () {
        if (document.activeElement !== pwBtn) {
          var meta = ROLE_META[currentRole()];
          setMascot("idle", meta.greeting[0], meta.greeting[1]);
        }
      }, 80);
    });

    pwBtn.addEventListener("click", function () {
      var show = pw.type === "password";
      pw.type = show ? "text" : "password";
      pwBtn.setAttribute("aria-pressed", String(show));
      pwBtn.classList.toggle("is-peeking", show);
      pwBtn.setAttribute("aria-label", show ? t("Hide password", "പാസ്‌വേഡ് മറയ്ക്കുക") : t("Show password", "പാസ്‌വേഡ് കാണിക്കുക"));
      syncPwMascot();
    });
    var forgot = $("[data-forgot]"), panel = $("[data-forgot-panel]");
    forgot.addEventListener("click", function (e) { e.preventDefault(); panel.hidden = !panel.hidden; });

    function setErr(input, msg) {
      var box = $("#" + input.id + "-error");
      input.setAttribute("aria-invalid", msg ? "true" : "false");
      box.innerHTML = msg ? '<i data-lucide="circle-alert" aria-hidden="true"></i><span>' + esc(msg) + "</span>" : "";
    }
    function validate(input) {
      if (input.value.trim()) { setErr(input, ""); return null; }
      var msg = input.id === "username"
        ? t("Enter your email or username.", "നിങ്ങളുടെ ഇമെയിൽ അല്ലെങ്കിൽ ഉപയോക്തൃനാമം നൽകുക.")
        : t("Enter your password.", "പാസ്‌വേഡ് നൽകുക.");
      setErr(input, msg); return { id: input.id, msg: msg };
    }
    ["username", "password"].forEach(function (id) {
      var el = $("#" + id);
      el.addEventListener("blur", function () { if (el.getAttribute("aria-invalid") === "true") validate(el); });
      el.addEventListener("input", function () { if (el.getAttribute("aria-invalid") === "true" && el.value.trim()) setErr(el, ""); });
    });

    function showAuthBanner(kind, message, allowDemoFallback, role, identifier) {
      if (!authBanner) return;
      authBanner.className = "auth-banner " + (kind === "invalid" ? "auth-banner--invalid" : "auth-banner--network");
      var iconName = kind === "invalid" ? "circle-alert" : "info";
      var html = '<div class="auth-banner__row"><i data-lucide="' + iconName + '" aria-hidden="true"></i><span>' + esc(message) + "</span></div>";
      if (allowDemoFallback) {
        html += '<button type="button" class="auth-banner__demo" data-demo-continue>' + esc(t("Continue in local demo preview", "ലോക്കൽ ഡെമോ പ്രിവ്യൂവിൽ തുടരുക")) + "</button>";
      }
      authBanner.innerHTML = html;
      icons();
      var demoBtn = $("[data-demo-continue]", authBanner);
      if (demoBtn) {
        demoBtn.addEventListener("click", function () {
          completeLogin(role, identifier);
        });
      }
      authBanner.focus();
    }

    function completeLogin(role, displayName) {
      var meta = ROLE_META[role] || ROLE_META.student;
      setMascot("happy", "Yay! Taking you in…", "കൊള്ളാം! പോർട്ടലിലേക്ക് കടക്കാം…");
      store("user", { name: displayName || "StarGazer_08", role: role });
      setTimeout(function () { window.location.href = meta.dest; }, reduceMotion ? 0 : 420);
    }

    function setLoading(loading) {
      submitBtn.disabled = loading;
      submitBtn.classList.toggle("is-loading", loading);
      submitLabel.textContent = loading
        ? t("Signing in…", "ലോഗിൻ ചെയ്യുന്നു…")
        : t("Sign in", "ലോഗിൻ ചെയ്യുക");
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      clearBanners();
      var errs = [validate($("#username")), validate($("#password"))].filter(Boolean);
      icons();
      if (errs.length) {
        sum.className = "error-summary";
        sum.innerHTML = "<h3>" + esc(t("Fix these to log in", "ലോഗിൻ ചെയ്യാൻ ഇവ ശരിയാക്കുക")) + "</h3><ul>" +
          errs.map(function (x) { return '<li><a href="#' + x.id + '">' + esc(x.msg) + "</a></li>"; }).join("") + "</ul>";
        setMascot("error", "Oops! Check the highlighted fields.", "ക്ഷമിക്കണം! ചുവപ്പ് നിറത്തിലുള്ള ഭാഗങ്ങൾ പരിശോധിക്കുക.");
        shakeCard();
        sum.focus();
        return;
      }

      var role = currentRole();
      var identifier = $("#username").value.trim();
      var password = $("#password").value;
      var endpoint = window.STREAM_AUTH_ENDPOINT || "/api/auth/login";

      setLoading(true);
      fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ role: role, identifier: identifier, email: identifier, username: identifier, password: password })
      })
        .then(function (res) {
          if (res.ok) {
            return res.json().catch(function () { return {}; }).then(function (data) {
              var u = (data && data.user) || {};
              completeLogin(normalizeRole(u.role || role), u.name || identifier);
            });
          }
          setLoading(false);
          if (res.status === 401 || res.status === 403) {
            setMascot("error", "Hmm, that didn't match. Try again!", "വിവരങ്ങൾ ശരിയായില്ല. വീണ്ടും ശ്രമിക്കൂ!");
            shakeCard();
            showAuthBanner("invalid", t(
              "Invalid credentials for this role. Check your email/username, password, and selected role.",
              "നൽകിയ വിവരങ്ങൾ ശരിയല്ല. ഇമെയിൽ/ഉപയോക്തൃനാമം, പാസ്‌വേഡ്, തിരഞ്ഞെടുത്ത റോൾ എന്നിവ പരിശോധിക്കുക."
            ), false, role, identifier);
            return;
          }
          showAuthBanner("network", t(
            "Authentication server is unavailable (" + res.status + "). Check that the backend is running, or preview locally.",
            "ഓതന്റിക്കേഷൻ സെർവറുമായി ബന്ധപ്പെടാൻ കഴിയുന്നില്ല (" + res.status + "). ബാക്കെൻഡ് പ്രവർത്തിക്കുന്നുണ്ടോ എന്ന് പരിശോധിക്കുക അല്ലെങ്കിൽ ഡെമോ പ്രിവ്യൂവിൽ തുടരുക."
          ), true, role, identifier);
        })
        .catch(function () {
          setLoading(false);
          showAuthBanner("network", t(
            "Could not connect to the authentication server. Check your network connection or backend service.",
            "ഓതന്റിക്കേഷൻ സെർവറുമായി ബന്ധപ്പെടാൻ കഴിഞ്ഞില്ല. നെറ്റ്‌വർക്ക് അല്ലെങ്കിൽ സെർവർ പരിശോധിക്കുക."
          ), true, role, identifier);
        });
    });
  }

  /* ================= DASHBOARD ================= */
  function initDashboard() {
    function paint() {
      var done = courseDone(), next = Math.min(done + 1, LESSONS.length);
      var upNext = $("[data-up-next]");
      if (upNext) upNext.textContent = done >= LESSONS.length
        ? t('You\'ve finished "Power from the sun". This week\'s game round closes in 3 days.', '"സൂര്യനിൽ നിന്നുള്ള ഊർജം" പൂർത്തിയാക്കി. ഈ ആഴ്ചയിലെ ഗെയിം റൗണ്ട് 3 ദിവസത്തിൽ അവസാനിക്കും.')
        : t("Up next: lesson " + next + ' of "Power from the sun". This week\'s game round closes in 3 days.', 'അടുത്തത്: "സൂര്യനിൽ നിന്നുള്ള ഊർജം" — പാഠം ' + next + ". ഈ ആഴ്ചയിലെ ഗെയിം റൗണ്ട് 3 ദിവസത്തിൽ അവസാനിക്കും.");
      // Same numbers as the leaderboard's default view (my BRC, this week)
      ["overall", "games", "courses"].forEach(function (b) {
        var el = $('[data-rank="' + b + '"]'); if (el) el.textContent = "#" + boardData(b, "brc", "week").myPos;
      });
      var pts = $("[data-rank-pts]"); if (pts) pts.textContent = num(boardData("overall", "brc", "week").myPts);
      var list = $("[data-closing-soon]");
      if (list) {
        list.innerHTML = upcomingOpps().slice(0, 2).map(function (o) {
          return '<li><a href="olympiads.html">' + esc(t(o.name[0], o.name[1])) + "</a><span>" + deadlineBadge(o) + "</span></li>";
        }).join("");
      }
      icons();
    }
    paint();
    document.addEventListener("stream:lang", paint);
    var played = store("game-46");
    var cta = $("[data-game-cta]");
    if (cta && typeof played === "number") {
      cta.className = "btn btn--secondary";
      cta.innerHTML = '<i data-lucide="circle-check" aria-hidden="true"></i><span>' + esc(t("Played: " + played + " points", "കളിച്ചു: " + played + " പോയിന്റ്")) + "</span>";
      icons();
    }
  }

  /* ================= COURSE ================= */
  var ANSWERS = { q1: "a", q2: "b", q3: "b" };
  var DEMO_LESSON = 4;
  var viewing = null;
  function initCourse() {
    var list = $("[data-lessons]"); if (!list) return;
    viewing = Math.min(courseDone() + 1, LESSONS.length);
    renderLessons(); showLesson(viewing);

    var quiz = $("[data-quiz]");
    quiz.addEventListener("submit", function (e) {
      e.preventDefault();
      var errBox = $("[data-quiz-errors]"), res = $("[data-quiz-result]");
      var missing = Object.keys(ANSWERS).filter(function (q) { return !quiz.querySelector("[name=" + q + "]:checked"); });
      if (missing.length) {
        errBox.className = "error-summary"; errBox.tabIndex = -1;
        errBox.innerHTML = "<h3>" + esc(t("Answer every question first", "ആദ്യം എല്ലാ ചോദ്യങ്ങൾക്കും ഉത്തരം നൽകുക")) + "</h3><ul>" +
          missing.map(function (q) { return '<li><a href="#' + q + '-first">' + esc(t("Question " + q.slice(1) + " has no answer yet", "ചോദ്യം " + q.slice(1) + "-ന് ഉത്തരമില്ല")) + "</a></li>"; }).join("") + "</ul>";
        errBox.focus(); return;
      }
      errBox.className = ""; errBox.innerHTML = "";
      var right = 0;
      Object.keys(ANSWERS).forEach(function (q) {
        $$("[name=" + q + "]", quiz).forEach(function (inp) {
          var opt = inp.closest(".option");
          clearMark(opt);
          if (inp.value === ANSWERS[q]) mark(opt, "is-right", "circle-check", t("Right answer", "ശരിയുത്തരം"));
          else if (inp.checked) mark(opt, "is-wrong", "circle-x", t("Your answer", "നിങ്ങളുടെ ഉത്തരം"));
        });
        if (quiz.querySelector("[name=" + q + "]:checked").value === ANSWERS[q]) right++;
      });
      var pass = right >= 2;
      res.className = "result " + (pass ? "result--pass" : "result--fail");
      res.innerHTML = '<i data-lucide="' + (pass ? "circle-check" : "circle-alert") + '" aria-hidden="true"></i><span>' + esc(pass
        ? t("Passed: " + right + " of 3 right. " + (viewing < LESSONS.length ? "The next lesson is unlocked." : "You've finished the course."), "പാസായി: 3-ൽ " + right + " ശരി. " + (viewing < LESSONS.length ? "അടുത്ത പാഠം തുറന്നു." : "കോഴ്സ് പൂർത്തിയാക്കി."))
        : t(right + " of 3 right. Read the notes again and have another go: you need 2.", "3-ൽ " + right + " ശരി. കുറിപ്പുകൾ വീണ്ടും വായിച്ച് ശ്രമിക്കുക: 2 എണ്ണം ശരിയാകണം.")) + "</span>";
      icons();
      if (pass) {
        if (viewing > courseDone()) store("course-sun", viewing);
        paintCourseProgress(); renderLessons();
        $("[data-next-lesson]").hidden = viewing >= LESSONS.length;
      }
    });
    $("[data-next-lesson]").addEventListener("click", function () { showLesson(viewing + 1); $("#lesson-title").focus(); });
    $("[data-go-lesson4]").addEventListener("click", function () { showLesson(DEMO_LESSON); $("#lesson-title").focus(); });
    document.addEventListener("stream:lang", function () { renderLessons(); showLesson(viewing, true); });
  }
  function clearMark(opt) {
    opt.classList.remove("is-right", "is-wrong");
    var m = opt.querySelector(".option__mark"); if (m) m.remove();
  }
  function mark(opt, cls, icon, text) {
    opt.classList.add(cls);
    var s = document.createElement("span");
    s.className = "option__mark";
    s.innerHTML = '<i data-lucide="' + icon + '" aria-hidden="true"></i><span>' + esc(text) + "</span>";
    opt.appendChild(s);
  }
  function renderLessons() {
    var list = $("[data-lessons]"), done = courseDone();
    list.innerHTML = LESSONS.map(function (l, i) {
      var n = i + 1, isDone = n <= done, locked = n > done + 1, cur = n === viewing;
      var state = isDone ? '<i data-lucide="check" aria-hidden="true"></i>' : locked ? '<i data-lucide="lock" aria-hidden="true"></i>' : n;
      var sr = isDone ? t("completed", "പൂർത്തിയായി") : locked ? t("locked", "പൂട്ടിയിരിക്കുന്നു") : t("ready", "തയ്യാർ");
      return '<li><button type="button" class="lesson-link' + (isDone ? " is-done" : "") + '" data-n="' + n + '"' +
        (cur ? ' aria-current="step"' : "") + (locked ? ' aria-disabled="true"' : "") + '><span class="state">' + state +
        "</span><span>" + esc(t(l[0], l[1])) + '<span class="visually-hidden">, ' + sr + "</span></span></button></li>";
    }).join("");
    icons();
    $$(".lesson-link", list).forEach(function (b) {
      b.addEventListener("click", function () { if (b.getAttribute("aria-disabled") !== "true") showLesson(+b.dataset.n); });
    });
  }
  function showLesson(n, keepQuiz) {
    viewing = n;
    $("[data-lesson-kicker]").textContent = t("Lesson " + n + " of " + LESSONS.length, "പാഠം " + n + " / " + LESSONS.length);
    $("[data-lesson-title]").textContent = t(LESSONS[n - 1][0], LESSONS[n - 1][1]);
    $("#lesson-title").tabIndex = -1;
    // Only lesson 4 has real content in this demo; every other lesson says so plainly.
    var hasContent = n === DEMO_LESSON, stub = $("[data-lesson-stub]");
    $("[data-lesson-body]").hidden = !hasContent;
    stub.hidden = hasContent;
    if (!hasContent) {
      var done = n <= courseDone();
      $("[data-stub-title]").textContent = done ? t("You've passed this lesson", "ഈ പാഠം പാസായി") : t("This lesson isn't in the demo yet", "ഈ പാഠം ഡെമോയിൽ ഇതുവരെ ഇല്ല");
      $("[data-stub-text]").textContent = t("In this demo, only lesson 4 has a video, notes and a quiz. In the real portal every lesson will.", "ഈ ഡെമോയിൽ പാഠം 4-ന് മാത്രമേ വീഡിയോയും കുറിപ്പുകളും ക്വിസും ഉള്ളൂ. യഥാർത്ഥ പോർട്ടലിൽ എല്ലാ പാഠത്തിനും ഉണ്ടാകും.");
    }
    if (!keepQuiz) {
      var quiz = $("[data-quiz]"); quiz.reset();
      $$(".option", quiz).forEach(clearMark);
      $("[data-quiz-result]").className = ""; $("[data-quiz-result]").innerHTML = "";
      $("[data-quiz-errors]").className = ""; $("[data-quiz-errors]").innerHTML = "";
      $("[data-next-lesson]").hidden = true;
    }
    renderLessons();
  }

  /* ================= GAME ================= */
  function initGame() {
    var stage = $("[data-stage]"); if (!stage) return;
    var screens = {}; $$("[data-screen]", stage).forEach(function (s) { screens[s.dataset.screen] = s; });
    function show(name) { Object.keys(screens).forEach(function (k) { screens[k].hidden = k !== name; }); }
    var questions = [], qi = 0, score = 0, left = 60, total = 60, timer = null, locked = false;
    var CIRC = 150.8;

    var prev = store("game-46");
    if (typeof prev === "number") { finish(prev, true); }
    else if (store("game-46-started")) {
      // Started earlier and left mid-round: that was the one try. Keep the points scored so far.
      var partial = store("game-46-partial") || 0;
      store("game-46", partial); finish(partial, true, true);
    }

    $("[data-start]").addEventListener("click", start);
    $("[data-reset]").addEventListener("click", function () {
      ["game-46", "game-46-started", "game-46-partial"].forEach(function (k) { try { localStorage.removeItem("stream-" + k); } catch (e) { /* ignore */ } });
      show("start"); $("[data-start]").focus();
    });

    function makeQuestions() {
      var r = seeded(Date.now() % 100000 + 7), out = [];
      for (var i = 0; i < 10; i++) {
        var kind = i % 3, a, b, ans, text;
        if (kind === 0) { a = 3 + Math.floor(r() * 7); b = 3 + Math.floor(r() * 7); ans = a * b; text = a + " × " + b; }
        else if (kind === 1) { a = 20 + Math.floor(r() * 60); b = 10 + Math.floor(r() * 30); ans = a + b; text = a + " + " + b; }
        else { b = 2 + Math.floor(r() * 8); ans = 2 + Math.floor(r() * 9); a = ans * b; text = a + " ÷ " + b; }
        var opts = [ans];
        while (opts.length < 4) { var d = ans + (Math.floor(r() * 9) - 4) * (kind === 0 ? 2 : 1); if (d > 0 && opts.indexOf(d) < 0) opts.push(d); }
        opts.sort(function () { return r() - .5; });
        out.push({ text: text + " = ?", ans: ans, opts: opts });
      }
      return out;
    }
    function start() {
      total = $("[data-extra-time]") && $("[data-extra-time]").checked ? 90 : 60;
      questions = makeQuestions(); qi = 0; score = 0; left = total; locked = false;
      store("game-46-started", true); store("game-46-partial", 0);
      show("play"); tick(); render();
      timer = setInterval(function () { left--; tick(); if (left <= 0) end(); }, 1000);
    }
    function tick() {
      $("[data-time]").textContent = Math.max(left, 0);
      $("[data-ring]").setAttribute("stroke-dashoffset", String(CIRC * (1 - Math.max(left, 0) / total)));
    }
    function render() {
      var q = questions[qi];
      $("[data-qnum]").textContent = qi + 1;
      $("[data-score]").textContent = score;
      $("[data-puzzle]").textContent = q.text;
      var box = $("[data-answers]");
      box.innerHTML = q.opts.map(function (o) { return '<button type="button" class="answer tabular" data-v="' + o + '">' + o + "</button>"; }).join("");
      $$(".answer", box).forEach(function (b) { b.addEventListener("click", function () { pick(b); }); });
      var first = box.querySelector(".answer"); if (first) first.focus();
    }
    function pick(b) {
      if (locked) return; locked = true;
      var q = questions[qi], ok = +b.dataset.v === q.ans;
      if (ok) score += 10;
      store("game-46-partial", score);
      // icon + word on the button, so right and wrong never rely on colour alone
      function markAnswer(btn, right) {
        btn.classList.add(right ? "is-right" : "is-wrong");
        btn.insertAdjacentHTML("beforeend", '<span class="answer__mark"><i data-lucide="' + (right ? "check" : "x") + '" aria-hidden="true"></i>' +
          esc(right ? t("Right", "ശരി") : t("Wrong", "തെറ്റ്")) + "</span>");
      }
      markAnswer(b, ok);
      if (!ok) { var r = $('.answer[data-v="' + q.ans + '"]'); if (r) markAnswer(r, true); }
      icons();
      $("[data-score]").textContent = score;
      setTimeout(function () { locked = false; qi++; if (qi >= questions.length) end(); else render(); }, reduceMotion ? 200 : 420);
    }
    function end() {
      clearInterval(timer); timer = null;
      store("game-46", score);
      finish(score, false);
    }
    function finish(s, already, leftEarly) {
      show("result");
      $("[data-final]").textContent = s;
      $("[data-result-line]").textContent = leftEarly
        ? t("Your round ended when you left the page, so these points were saved. A new round opens next week.", "പേജ് വിട്ടപ്പോൾ നിങ്ങളുടെ റൗണ്ട് അവസാനിച്ചു, അതുവരെയുള്ള പോയിന്റുകൾ സേവ് ചെയ്തു. അടുത്ത ആഴ്ച പുതിയ റൗണ്ട് തുറക്കും.")
        : already
        ? t("You've already played round 46. A new round opens next week.", "നിങ്ങൾ റൗണ്ട് 46 കളിച്ചുകഴിഞ്ഞു. അടുത്ത ആഴ്ച പുതിയ റൗണ്ട് തുറക്കും.")
        : t("Saved to the leaderboard. A new round opens next week.", "ലീഡർബോർഡിൽ സേവ് ചെയ്തു. അടുത്ത ആഴ്ച പുതിയ റൗണ്ട് തുറക്കും.");
      if (!already) { var h = $("[data-final]"); h.tabIndex = -1; h.focus(); }
    }
    document.addEventListener("stream:lang", function () { var p = store("game-46"); if (!screens.result.hidden && typeof p === "number") finish(p, true); });
  }

  /* ================= LEADERBOARD ================= */
  var NAMES = ["CoconutCoder", "KayalExplorer", "Prism_Pooja", "RoboRahul", "NeemTreeNinja", "SolarSana", "MonsoonMaths", "VembanadVoyager",
    "Pixel_Priya", "TurboTeja", "CircuitChechi", "QuietQuasar", "RiverRiya", "GearHeadGokul", "AstroAmal", "LogicLaila", "KathakaliKid", "OrbitOmana"];
  var SCHOOLS = ["GHSS Ambalappuzha", "GVHSS Punnapra", "GHS Purakkad", "SDV Boys HSS", "GGHSS Alappuzha", "MTHSS Thakazhy"];
  // One source of sample leaderboard data, used by both the dashboard and the leaderboard page.
  // The demo student's place in "my BRC, this week" is fixed so the two pages always agree.
  var MY_BRC_WEEK = { games: 11, courses: 19, overall: 14 };
  function boardData(board, scope, time) {
    var r = seeded(hash(board + scope + time));
    var base = { week: 400, month: 1600, all: 9000 }[time] * ({ school: .8, brc: 1, district: 1.15, state: 1.3 }[scope]) * ({ games: 1, courses: .8, overall: 1.6 }[board]);
    var rows = NAMES.slice().sort(function () { return r() - .5; }).slice(0, 10).map(function (n, i) {
      return { name: n, school: scope === "school" ? SCHOOLS[0] : SCHOOLS[Math.floor(r() * SCHOOLS.length)], pts: Math.round(base * (1 - i * 0.055) - r() * base * .03) };
    }).sort(function (a, b) { return b.pts - a.pts; });
    var myBonus = board !== "courses" && time === "week" ? (store("game-46") || 0) : 0;
    var basePos = scope === "brc" && time === "week" ? MY_BRC_WEEK[board] : 14 + Math.floor(r() * 24);
    var myPos = Math.max(11, basePos - (myBonus ? Math.min(3, Math.round(myBonus / 30)) : 0));
    var myPts = Math.round(rows[9].pts * (1 - (myPos - 10) * 0.012));
    return { rows: rows, myPos: myPos, myPts: myPts };
  }  function initBoard() {
    var body = $("[data-board-body]"); if (!body) return;
    var form = $("[data-board-filters]");
    var board = "games";
    $("[role=tablist]").addEventListener("stream:tab", function (e) { board = $("#" + e.detail.id).dataset.board; draw(true); });
    form.addEventListener("change", function () { draw(true); });
    document.addEventListener("stream:lang", function () { draw(false); });
    draw(false);

    function draw(animate) {
      var scope = form.scope.value, time = form.querySelector("[name=time]:checked").value;
      var d = boardData(board, scope, time), rows = d.rows, myPos = d.myPos, myPts = d.myPts;
      var html = rows.map(function (row, i) {
        return '<tr class="' + (i < 3 ? "top-" + (i + 1) : "") + '"><td class="pos tabular">' + (i + 1) + '</td><td><span class="who"><span class="avatar" aria-hidden="true">' +
          row.name.charAt(0) + '</span><span><strong>' + esc(row.name) + '</strong><br><span class="school">' + esc(row.school) + '</span></span></span></td><td class="tabular"><strong>' + num(row.pts) + "</strong></td></tr>";
      }).join("");
      var labels = {
        games: t("games", "ഗെയിമുകൾ"), courses: t("courses", "കോഴ്സുകൾ"), overall: t("overall", "മൊത്തം"),
        school: t("my school", "എന്റെ സ്കൂൾ"), brc: t("my BRC", "എന്റെ ബി.ആർ.സി."), district: t("district", "ജില്ല"), state: t("state", "സംസ്ഥാനം"),
        week: t("this week", "ഈ ആഴ്ച"), month: t("this month", "ഈ മാസം"), all: t("all time", "എക്കാലവും")
      };
      var caption = t("Top 10", "ആദ്യ 10") + ", " + labels[board] + ", " + labels[scope] + ", " + labels[time];
      function apply() {
        body.innerHTML = html; $("[data-board-caption]").textContent = caption;
        $("[data-my-pos]").textContent = "#" + myPos; $("[data-my-pts]").textContent = num(myPts);
        $("[data-board-status]").textContent = caption + ". " + t("You are number " + myPos + ".", "നിങ്ങൾ " + myPos + "-ാം സ്ഥാനത്ത്.");
        body.classList.remove("is-updating");
      }
      if (animate && !reduceMotion) { body.classList.add("is-updating"); setTimeout(apply, 180); } else apply();
    }
  }

  /* ================= OLYMPIADS ================= */
  // Sample listings. Names and official sites are real programmes; dates and fees are fixed SAMPLE values, not official ones.
  var LAST_CHECKED = "2026-11-20";
  var OPPS = [
    { id: "nso", name: ["Science Olympiad (NSO)", "സയൻസ് ഒളിമ്പ്യാഡ് (NSO)"], by: ["Science Olympiad Foundation (private)", "സയൻസ് ഒളിമ്പ്യാഡ് ഫൗണ്ടേഷൻ (സ്വകാര്യം)"], type: "olympiad", subject: "science", cls: [1, 12], due: "2026-11-25", fee: 125, url: "https://sofworld.org" },
    { id: "imo", name: ["Maths Olympiad (IMO)", "മാത്‌സ് ഒളിമ്പ്യാഡ് (IMO)"], by: ["Science Olympiad Foundation (private)", "സയൻസ് ഒളിമ്പ്യാഡ് ഫൗണ്ടേഷൻ (സ്വകാര്യം)"], type: "olympiad", subject: "maths", cls: [1, 12], due: "2026-12-02", fee: 125, url: "https://sofworld.org" },
    { id: "vvm", name: ["Vidyarthi Vigyan Manthan", "വിദ്യാർത്ഥി വിജ്ഞാൻ മന്ഥൻ"], by: ["Vijnana Bharati", "വിജ്ഞാന ഭാരതി"], type: "competition", subject: "science", cls: [6, 11], due: "2026-12-07", fee: 200, url: "https://vvm.org.in" },
    { id: "manak", name: ["INSPIRE MANAK Awards", "ഇൻസ്പയർ മാനക് അവാർഡ്"], by: ["Dept. of Science & Technology, Govt. of India", "ശാസ്ത്ര സാങ്കേതിക വകുപ്പ്, ഭാരത സർക്കാർ"], type: "scholarship", subject: "innovation", cls: [6, 10], due: "2026-12-14", fee: 0, url: "https://www.inspireawards-dst.gov.in" },
    { id: "hbcse", name: ["Indian National Olympiads", "ഇന്ത്യൻ നാഷണൽ ഒളിമ്പ്യാഡ്"], by: ["HBCSE, TIFR (Govt. of India)", "എച്ച്.ബി.സി.എസ്.ഇ., ടി.ഐ.എഫ്.ആർ."], type: "olympiad", subject: "science", cls: [8, 12], due: "2026-12-23", fee: 0, url: "https://olympiads.hbcse.tifr.res.in" },
    { id: "uss", name: ["USS Scholarship Exam", "യു.എസ്.എസ്. സ്കോളർഷിപ്പ് പരീക്ഷ"], by: ["Kerala Pareeksha Bhavan", "കേരള പരീക്ഷാഭവൻ"], type: "scholarship", subject: "maths", cls: [7, 7], due: "2027-01-07", fee: 0, url: "https://keralapareekshabhavan.in" },
    { id: "kalolsavam", name: ["School Kalolsavam", "സ്കൂൾ കലോത്സവം"], by: ["General Education Dept, Kerala", "പൊതുവിദ്യാഭ്യാസ വകുപ്പ്, കേരളം"], type: "competition", subject: "arts", cls: [5, 12], due: "2027-01-22", fee: 0, url: "https://ulsavam.kite.kerala.gov.in" }
  ];
  function daysLeft(o) {
    var today = new Date(); today.setHours(0, 0, 0, 0);
    return Math.round((new Date(o.due + "T00:00:00") - today) / 864e5);
  }
  function upcomingOpps() { return OPPS.filter(function (o) { return daysLeft(o) >= 0; }).sort(function (a, b) { return daysLeft(a) - daysLeft(b); }); }
  function deadlineBadge(o) {
    var d = daysLeft(o);
    if (d < 0) return '<span class="badge"><i data-lucide="circle-off" aria-hidden="true"></i>' + esc(t("Closed", "അവസാനിച്ചു")) + "</span>";
    if (d === 0) return '<span class="badge badge--danger"><i data-lucide="clock" aria-hidden="true"></i>' + esc(t("Closes today", "ഇന്ന് അവസാനിക്കും")) + "</span>";
    var label = esc(t(d + (d === 1 ? " day left" : " days left"), d + " ദിവസം ബാക്കി"));
    if (d <= 2) return '<span class="badge badge--danger"><i data-lucide="clock" aria-hidden="true"></i>' + label + "</span>";
    if (d <= 10) return '<span class="badge badge--yellow"><i data-lucide="clock" aria-hidden="true"></i>' + label + "</span>";
    return '<span class="badge"><i data-lucide="calendar" aria-hidden="true"></i>' + label + "</span>";
  }
  function initOpps() {
    var listEl = $("[data-opps]"); if (!listEl) return;
    var form = $("[data-opp-filters]");
    var saved = store("saved-opps") || [];
    form.addEventListener("input", draw); form.addEventListener("change", draw);
    document.addEventListener("stream:lang", draw);
    draw();

    function draw() {
      var q = form.q.value.trim().toLowerCase(), cls = +form.cls.value || 0, subj = form.subject.value;
      var types = $$("[name=type]:checked", form).map(function (i) { return i.value; });
      var onlySaved = form.saved.checked;
      var items = OPPS.filter(function (o) {
        return (!q || (o.name[0] + " " + o.name[1] + " " + o.by[0]).toLowerCase().indexOf(q) >= 0) &&
          (!cls || (cls >= o.cls[0] && cls <= o.cls[1])) && (!subj || o.subject === subj) &&
          types.indexOf(o.type) >= 0 && (!onlySaved || saved.indexOf(o.id) >= 0);
      }).sort(function (a, b) {
        var da = daysLeft(a), db = daysLeft(b);
        if ((da < 0) !== (db < 0)) return da < 0 ? 1 : -1; // closed ones go last
        return da - db;
      });

      $("[data-opp-count]").textContent = t(items.length + (items.length === 1 ? " opportunity matches" : " opportunities match"), items.length + " അവസരങ്ങൾ ഫിൽട്ടറുകളുമായി യോജിക്കുന്നു");
      if (!items.length) {
        listEl.innerHTML = '<li class="empty"><i data-lucide="search-x" aria-hidden="true"></i><strong>' + esc(t("Nothing matches these filters", "ഈ ഫിൽട്ടറുകൾക്ക് ഒന്നുമില്ല")) +
          "</strong><span class=\"muted\">" + esc(t("Try 'All classes' or switch on more types.", "'എല്ലാ ക്ലാസുകളും' തിരഞ്ഞെടുക്കുക, അല്ലെങ്കിൽ കൂടുതൽ തരങ്ങൾ ഓണാക്കുക.")) + "</span></li>";
        icons(); return;
      }
      var loc = lang() === "ml" ? "ml-IN" : "en-IN";
      var fmt = new Intl.DateTimeFormat(loc, { day: "numeric", month: "long", year: "numeric" });
      var checked = new Intl.DateTimeFormat(loc, { day: "numeric", month: "short", year: "numeric" }).format(new Date(LAST_CHECKED + "T00:00:00"));
      var TYPE = { olympiad: t("Olympiad", "ഒളിമ്പ്യാഡ്"), scholarship: t("Scholarship", "സ്കോളർഷിപ്പ്"), competition: t("Competition", "മത്സരം") };
      listEl.innerHTML = items.map(function (o) {
        var isSaved = saved.indexOf(o.id) >= 0;
        var who = o.cls[0] === o.cls[1] ? t("Class " + o.cls[0], "ക്ലാസ് " + o.cls[0]) : t("Classes " + o.cls[0] + "–" + o.cls[1], "ക്ലാസ് " + o.cls[0] + "–" + o.cls[1]);
        return '<li class="panel opp"><div class="opp__top"><span class="badge badge--teal">' + esc(TYPE[o.type]) + "</span>" + deadlineBadge(o) + "</div>" +
          "<h3>" + esc(t(o.name[0], o.name[1])) + '</h3><dl class="kv">' +
          "<dt>" + esc(t("Run by", "നടത്തുന്നത്")) + "</dt><dd>" + esc(t(o.by[0], o.by[1])) + "</dd>" +
          "<dt>" + esc(t("Who can apply", "ആർക്കൊക്കെ")) + "</dt><dd>" + esc(who) + "</dd>" +
          "<dt>" + esc(t("Last date", "അവസാന തീയതി")) + "</dt><dd>" + esc(fmt.format(new Date(o.due + "T00:00:00"))) + "</dd>" +
          "<dt>" + esc(t("Fee", "ഫീസ്")) + "</dt><dd>" + esc(o.fee ? "₹" + o.fee : t("Free", "സൗജന്യം")) + "</dd></dl>" +
          '<p class="muted small">' + esc(t("Last checked " + checked, "അവസാനം പരിശോധിച്ചത് " + checked)) + "</p>" +
          '<div class="opp__actions"><a class="btn btn--teal" href="' + o.url + '" target="_blank" rel="noopener"><span>' + esc(t("Apply on official site", "ഔദ്യോഗിക സൈറ്റിൽ അപേക്ഷിക്കുക")) +
          '</span><span class="visually-hidden"> ' + esc(t("(opens in a new tab)", "(പുതിയ ടാബിൽ തുറക്കും)")) + '</span></a>' +
          '<button type="button" class="icon-btn bookmark" data-save="' + o.id + '" aria-pressed="' + isSaved + '" aria-label="' + esc(t("Save " + o.name[0], o.name[1] + " സേവ് ചെയ്യുക")) + '"><i data-lucide="bookmark" aria-hidden="true"></i></button></div></li>';
      }).join("");
      icons();
      $$("[data-save]", listEl).forEach(function (b) {
        b.addEventListener("click", function () {
          var id = b.dataset.save, i = saved.indexOf(id);
          if (i >= 0) saved.splice(i, 1); else saved.push(id);
          store("saved-opps", saved);
          b.setAttribute("aria-pressed", String(i < 0));
          // Saved on this device only: there is no backend to send reminders yet.
          $("[data-opp-saved]").textContent = i < 0 ? t("Saved on this device. Find it again with 'Saved only'.", "ഈ ഉപകരണത്തിൽ സേവ് ചെയ്തു. 'സേവ് ചെയ്തവ മാത്രം' വഴി വീണ്ടും കാണാം.") : t("Removed from saved.", "സേവ് ചെയ്തവയിൽ നിന്ന് നീക്കി.");
          if (form.saved.checked) draw();
        });
      });
    }
  }
  /* ---------- boot ---------- */
  function boot() {
    paintUser(); paintCourseProgress();
    var page = document.body.getAttribute("data-page");
    if (page === "login") initLogin();
    if (page === "dashboard") initDashboard();
    if (page === "course") initCourse();
    if (page === "game") initGame();
    if (page === "leaderboard") initBoard();
    if (page === "olympiads") initOpps();
    document.addEventListener("stream:lang", function () { paintCourseProgress(); paintUser(); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
