/* ==========================================================================
   Dinámica · Física y Química 1.º de Bachillerato (LOMLOE)
   app.js — navegación, problemas paso a paso, registro de errores,
   checklist y autoevaluación. Sin dependencias externas.
   ========================================================================== */

(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ------------------------------------------------------------------
     1. Almacenamiento seguro (puede fallar en modo privado)
     ------------------------------------------------------------------ */
  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (err) {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (err) {
        /* sin persistencia: la página sigue funcionando */
      }
    },
    remove(key) {
      try {
        localStorage.removeItem(key);
      } catch (err) {
        /* ignorar */
      }
    }
  };

  /* ------------------------------------------------------------------
     2. Tema claro / oscuro
     ------------------------------------------------------------------ */
  const THEME_KEY = "fq1bto-tema-v1";
  const themeButtons = $$("[data-theme-toggle]");
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    themeButtons.forEach((btn) => {
      btn.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
      btn.title = theme === "dark" ? "Cambiar a tema claro" : "Cambiar a tema oscuro";
    });
    store.set(THEME_KEY, theme);
  }

  applyTheme(store.get(THEME_KEY, prefersDark ? "dark" : "light"));

  themeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(next);
    });
  });

  /* ------------------------------------------------------------------
     3. Menú móvil
     ------------------------------------------------------------------ */
  const sidebar = $("#sidebar");
  const overlay = $("#overlay");
  const menuBtn = $("#menuBtn");
  const mobileQuery = window.matchMedia("(max-width: 880px)");

  function openMenu() {
    if (!sidebar || !overlay) return;
    sidebar.classList.add("open");
    overlay.hidden = false;
    overlay.classList.add("open");
    menuBtn?.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  }

  function closeMenu() {
    if (!sidebar || !overlay) return;
    sidebar.classList.remove("open");
    overlay.classList.remove("open");
    overlay.hidden = true;
    menuBtn?.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  menuBtn?.addEventListener("click", () => {
    if (sidebar.classList.contains("open")) closeMenu();
    else openMenu();
  });
  overlay?.addEventListener("click", closeMenu);
  $$(".nav a").forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });
  mobileQuery.addEventListener?.("change", (event) => {
    if (!event.matches) closeMenu();
  });

  /* ------------------------------------------------------------------
     4. Progreso de lectura, botón superior y navegación activa
     ------------------------------------------------------------------ */
  const progressBar = $("#progressBar");
  const miniBar = $("#miniBar");
  const pctRead = $("#pctRead");
  const backTop = $("#backTop");
  const navLinks = $$(".nav a[href^='#']");
  const navTargets = navLinks
    .map((link) => ({ link, target: document.getElementById(link.getAttribute("href").slice(1)) }))
    .filter((item) => item.target);

  let ticking = false;

  function updateScrollUI() {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const y = window.scrollY || doc.scrollTop || 0;
    const pct = max > 0 ? Math.min(100, Math.max(0, (y / max) * 100)) : 0;

    if (progressBar) progressBar.style.width = pct + "%";
    if (miniBar) miniBar.style.width = pct + "%";
    if (pctRead) pctRead.textContent = Math.round(pct) + " %";
    if (backTop) backTop.classList.toggle("show", y > 700);

    let active = null;
    if (y < 80) {
      active = navTargets[0] || null;
    } else {
      for (const item of navTargets) {
        const top = item.target.getBoundingClientRect().top + y;
        if (top <= y + 140) active = item;
      }
    }
    if (y + window.innerHeight >= doc.scrollHeight - 6) {
      active = navTargets[navTargets.length - 1] || active;
    }
    navTargets.forEach((item) => {
      const isActive = item === active;
      item.link.classList.toggle("active", isActive);
      if (isActive) item.link.setAttribute("aria-current", "location");
      else item.link.removeAttribute("aria-current");
    });

    ticking = false;
  }

  function requestScrollUI() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(updateScrollUI);
  }

  window.addEventListener("scroll", requestScrollUI, { passive: true });
  window.addEventListener("resize", requestScrollUI);
  updateScrollUI();

  /* ------------------------------------------------------------------
     5. Problemas resueltos interactivos
     ------------------------------------------------------------------ */
  function parseNumber(raw) {
    if (raw === null || raw === undefined) return NaN;
    let text = String(raw).trim().toLowerCase().replace(/\s+/g, "").replace(/,/g, ".");
    // Acepta notación tipo 1.2e3 y elimina unidades o símbolos.
    const match = text.match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/);
    if (!match) return NaN;
    const value = Number(match[0]);
    return Number.isFinite(value) ? value : NaN;
  }

  function formatNumber(value, decimals = 2) {
    if (!Number.isFinite(value)) return "—";
    return value.toLocaleString("es-ES", {
      minimumFractionDigits: 0,
      maximumFractionDigits: decimals
    });
  }

  function initProblem(problem) {
    const steps = $$(".step", problem);
    if (!steps.length) return;

    steps.forEach((step) => { step.hidden = true; });

    const controls = document.createElement("div");
    controls.className = "problem-controls";

    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "btn btn-primary btn-small";

    const allBtn = document.createElement("button");
    allBtn.type = "button";
    allBtn.className = "btn btn-small";
    allBtn.textContent = "Ver todo el desarrollo";

    const resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "btn btn-ghost btn-small";
    resetBtn.textContent = "Reiniciar";
    resetBtn.hidden = true;

    controls.append(nextBtn, allBtn, resetBtn);

    const statement = $(".statement", problem);
    if (statement) statement.insertAdjacentElement("afterend", controls);
    else problem.prepend(controls);

    let hint = null;
    let hintBtn = null;
    if (problem.dataset.hint) {
      hint = document.createElement("div");
      hint.className = "solution-reveal";
      hint.hidden = true;
      hint.textContent = "Pista: " + problem.dataset.hint;
      controls.insertAdjacentElement("afterend", hint);

      hintBtn = document.createElement("button");
      hintBtn.type = "button";
      hintBtn.className = "btn btn-ghost btn-small";
      hintBtn.textContent = "Ver pista";
      hintBtn.addEventListener("click", () => {
        hint.hidden = !hint.hidden;
        hintBtn.textContent = hint.hidden ? "Ver pista" : "Ocultar pista";
      });
      controls.append(hintBtn);
    }

    let current = 0;
    let answerBox = null;
    let input = null;
    let feedback = null;

    if (problem.dataset.answer !== undefined) {
      const expected = parseNumber(problem.dataset.answer);
      const tolerance = parseNumber(problem.dataset.tol || "0.01");
      const unit = problem.dataset.unit || "";
      const label = problem.dataset.answerLabel || "resultado";

      answerBox = document.createElement("div");
      answerBox.className = "answer-box";

      const title = document.createElement("div");
      title.className = "answer-title";
      title.textContent = "Comprueba tu " + label.toLowerCase() + (unit ? " (" + unit + ")" : "");

      const row = document.createElement("div");
      row.className = "answer-row";

      input = document.createElement("input");
      input.type = "text";
      input.inputMode = "decimal";
      input.autocomplete = "off";
      input.setAttribute("aria-label", "Tu resultado para " + label);
      input.placeholder = "Tu resultado";

      const unitSpan = document.createElement("span");
      unitSpan.className = "unit";
      unitSpan.textContent = unit;

      const checkBtn = document.createElement("button");
      checkBtn.type = "button";
      checkBtn.className = "btn btn-primary btn-small";
      checkBtn.textContent = "Comprobar";

      feedback = document.createElement("p");
      feedback.className = "answer-feedback";
      feedback.setAttribute("role", "status");
      feedback.setAttribute("aria-live", "polite");

      row.append(input, unitSpan, checkBtn);
      answerBox.append(title, row, feedback);
      const answerAnchor = hint || controls;
      answerAnchor.insertAdjacentElement("afterend", answerBox);

      const checkAnswer = () => {
        const value = parseNumber(input.value);
        if (!Number.isFinite(value)) {
          feedback.className = "answer-feedback info";
          feedback.textContent = "Escribe un número. Puedes usar coma o punto decimal.";
          return;
        }
        const diff = Math.abs(value - expected);
        if (Number.isFinite(expected) && diff <= Math.max(tolerance, 0.0001)) {
          feedback.className = "answer-feedback ok";
          feedback.textContent = "¡Correcto! " + label + " = " + problem.dataset.answer + (unit ? " " + unit : "") + ".";
        } else {
          feedback.className = "answer-feedback bad";
          const hintText = diff < Math.max(tolerance * 8, 0.5)
            ? "Estás cerca. Revisa el redondeo o las unidades."
            : "No es correcto. Revisa los pasos y vuelve a intentarlo.";
          feedback.textContent = hintText;
        }
      };

      checkBtn.addEventListener("click", checkAnswer);
      input.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          checkAnswer();
        }
      });
    }

    function updateNextLabel() {
      if (current >= steps.length) {
        nextBtn.hidden = true;
        allBtn.hidden = true;
        resetBtn.hidden = false;
      } else {
        nextBtn.hidden = false;
        allBtn.hidden = false;
        resetBtn.hidden = current === 0;
        nextBtn.textContent = current === 0
          ? "Mostrar paso 1"
          : "Siguiente paso (" + (current + 1) + "/" + steps.length + ")";
      }
    }

    function revealNext() {
      if (current >= steps.length) return;
      steps[current].hidden = false;
      window.FQMathML?.convertAll(steps[current]);
      current += 1;
      updateNextLabel();
      const last = steps[current - 1];
      if (last && last.getBoundingClientRect().top < 70) {
        last.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }

    function revealAll() {
      steps.forEach((step) => { step.hidden = false; });
      if (typeof window.FQMathML?.convertAll === "function") {
        window.FQMathML.convertAll(problem);
      }
      current = steps.length;
      updateNextLabel();
    }

    function resetProblem() {
      steps.forEach((step) => { step.hidden = true; });
      current = 0;
      if (answerBox) {
        if (input) input.value = "";
        if (feedback) {
          feedback.textContent = "";
          feedback.className = "answer-feedback";
        }
      }
      if (hint) {
        hint.hidden = true;
        if (hintBtn && hintBtn.textContent === "Ocultar pista") hintBtn.textContent = "Ver pista";
      }
      updateNextLabel();
    }

    nextBtn.addEventListener("click", revealNext);
    allBtn.addEventListener("click", revealAll);
    resetBtn.addEventListener("click", resetProblem);
    updateNextLabel();
  }

  $$(".problem").forEach(initProblem);

  /* ------------------------------------------------------------------
     6. Registro de errores
     ------------------------------------------------------------------ */
  const LOG_KEY = "fq1bto-errores-v1";
  const errorForm = $("#errorForm");
  const errTopic = $("#errTopic");
  const errType = $("#errType");
  const errDesc = $("#errDesc");
  const errFix = $("#errFix");
  const logList = $("#logList");
  const errorFeedback = $("#errorFeedback");

  let errorLog = store.get(LOG_KEY, []);
  if (!Array.isArray(errorLog)) errorLog = [];

  function saveErrorLog() {
    store.set(LOG_KEY, errorLog);
  }

  function showErrorFeedback(message, kind) {
    if (!errorFeedback) return;
    errorFeedback.textContent = message;
    errorFeedback.className = "answer-feedback " + (kind || "info");
  }

  function formatDate(iso) {
    try {
      return new Date(iso).toLocaleDateString("es-ES", {
        day: "2-digit", month: "short", year: "numeric"
      });
    } catch (err) {
      return "";
    }
  }

  function renderErrorLog() {
    if (!logList) return;
    logList.innerHTML = "";

    if (!errorLog.length) {
      const empty = document.createElement("p");
      empty.className = "log-empty";
      empty.textContent = "Todavía no hay entradas. Añade la primera cuando detectes un fallo que quieras corregir.";
      logList.append(empty);
      return;
    }

    const sorted = errorLog.slice().sort((a, b) => String(b.id).localeCompare(String(a.id)));
    sorted.forEach((entry) => {
      const article = document.createElement("article");
      article.className = "log-entry";

      const content = document.createElement("div");
      const top = document.createElement("div");
      top.className = "le-top";

      const topic = document.createElement("span");
      topic.className = "le-topic";
      topic.textContent = entry.topic || "Sin tema";

      const type = document.createElement("span");
      type.className = "le-type";
      type.textContent = entry.type || "Error";

      const date = document.createElement("span");
      date.className = "le-date";
      date.textContent = formatDate(entry.date);

      top.append(topic, type, date);
      content.append(top);

      const description = document.createElement("p");
      description.textContent = entry.desc || "";
      content.append(description);

      if (entry.fix) {
        const fix = document.createElement("p");
        fix.className = "le-fix";
        fix.textContent = entry.fix;
        content.append(fix);
      }

      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "btn btn-ghost btn-small";
      remove.textContent = "Borrar";
      remove.setAttribute("aria-label", "Borrar esta entrada del registro");
      remove.addEventListener("click", () => {
        errorLog = errorLog.filter((item) => item.id !== entry.id);
        saveErrorLog();
        renderErrorLog();
        showErrorFeedback("Entrada borrada.", "info");
      });

      article.append(content, remove);
      logList.append(article);
    });
  }

  errorForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const desc = errDesc?.value.trim() || "";
    if (!desc) {
      showErrorFeedback("Escribe al menos qué hiciste mal.", "bad");
      errDesc?.focus();
      return;
    }
    const entry = {
      id: Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7),
      topic: errTopic?.value || "Sin tema",
      type: errType?.value || "Error",
      desc,
      fix: errFix?.value.trim() || "",
      date: new Date().toISOString()
    };
    errorLog.push(entry);
    saveErrorLog();
    renderErrorLog();
    errorForm.reset();
    showErrorFeedback("Entrada guardada. Se conserva en este navegador.", "ok");
    errDesc?.focus();
  });

  $("#clearLog")?.addEventListener("click", () => {
    if (!errorLog.length) {
      showErrorFeedback("El registro ya está vacío.", "info");
      return;
    }
    if (window.confirm("¿Borrar todas las entradas del registro de errores?")) {
      errorLog = [];
      saveErrorLog();
      renderErrorLog();
      showErrorFeedback("Registro vacío.", "info");
    }
  });

  $("#exportLog")?.addEventListener("click", () => {
    if (!errorLog.length) {
      showErrorFeedback("No hay entradas para exportar.", "info");
      return;
    }
    const lines = [
      "Registro de errores · Dinámica · 1.º de Bachillerato",
      "Generado el " + new Date().toLocaleString("es-ES"),
      ""
    ];
    errorLog.slice().reverse().forEach((entry) => {
      lines.push("[" + (entry.topic || "Sin tema") + " · " + (entry.type || "Error") + "] " + formatDate(entry.date));
      lines.push("Error: " + (entry.desc || ""));
      if (entry.fix) lines.push("Corrección: " + entry.fix);
      lines.push("");
    });
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "registro-errores-dinamica-fq1bto.txt";
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    showErrorFeedback("Archivo de texto generado.", "ok");
  });

  renderErrorLog();

  /* ------------------------------------------------------------------
     7. Checklist de destrezas
     ------------------------------------------------------------------ */
  const CHECK_KEY = "fq1bto-checklist-v1";
  const checks = $$("[data-check]");
  const checkProgress = $("#checkProgress");
  const checkReset = $("#checkReset");

  let checkState = store.get(CHECK_KEY, {});
  if (typeof checkState !== "object" || checkState === null) checkState = {};

  function updateChecklist(save = true) {
    let count = 0;
    checks.forEach((check) => {
      if (check.checked) count += 1;
    });
    if (checkProgress) {
      checkProgress.textContent = count + " de " + checks.length + " · " + Math.round((count / Math.max(1, checks.length)) * 100) + " %";
    }
    if (save) {
      const state = {};
      checks.forEach((check) => { state[check.dataset.check] = check.checked; });
      checkState = state;
      store.set(CHECK_KEY, state);
    }
  }

  checks.forEach((check) => {
    check.checked = Boolean(checkState[check.dataset.check]);
    check.addEventListener("change", () => updateChecklist());
  });
  updateChecklist(false);

  checkReset?.addEventListener("click", () => {
    checks.forEach((check) => {
      check.checked = false;
      check.dispatchEvent(new Event("change", { bubbles: true }));
    });
    updateChecklist();
  });

  /* ------------------------------------------------------------------
     8. Autoevaluación tipo test
     ------------------------------------------------------------------ */
  const quizForm = $("#quizForm");
  const quizResult = $("#quizResult");
  const quizReset = $("#quizReset");

  function resetQuiz() {
    if (!quizForm) return;
    quizForm.reset();
    $$(".q", quizForm).forEach((q) => {
      q.classList.remove("correct", "incorrect");
      const feedback = $(".q-feedback", q);
      if (feedback) {
        feedback.classList.remove("show", "ok", "bad");
        feedback.textContent = "";
      }
    });
    if (quizResult) {
      quizResult.classList.remove("show");
      quizResult.textContent = "";
    }
  }

  quizForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const questions = $$(".q", quizForm);
    let correct = 0;
    let unanswered = 0;

    questions.forEach((q) => {
      const selected = q.querySelector("input[type='radio']:checked");
      const correctValue = q.dataset.correct;
      const feedback = $(".q-feedback", q);
      q.classList.remove("correct", "incorrect");

      if (!selected) {
        unanswered += 1;
        q.classList.add("incorrect");
        if (feedback) {
          feedback.textContent = "Sin responder. " + (feedback.dataset.bad || "");
          feedback.className = "q-feedback show bad";
        }
        return;
      }

      if (selected.value === correctValue) {
        correct += 1;
        q.classList.add("correct");
        if (feedback) {
          feedback.textContent = feedback.dataset.ok || "Correcto.";
          feedback.className = "q-feedback show ok";
        }
      } else {
        q.classList.add("incorrect");
        if (feedback) {
          feedback.textContent = feedback.dataset.bad || "Revisa este concepto.";
          feedback.className = "q-feedback show bad";
        }
      }
    });

    if (quizResult) {
      let message = "Resultado: " + correct + " de " + questions.length + " correctas.";
      if (correct === questions.length) message += " Dominio completo de la lógica del temario.";
      else if (correct >= 7) message += " Buen nivel; repasa los fallos y el bloque correspondiente.";
      else message += " Vuelve a los bloques de los fallos antes de seguir con problemas.";
      if (unanswered) message += " Te quedaron " + unanswered + " preguntas sin responder.";
      quizResult.textContent = message;
      quizResult.classList.add("show");
    }
  });

  quizReset?.addEventListener("click", resetQuiz);

  /* ------------------------------------------------------------------
     9. Impresión: mostrar todos los pasos
     ------------------------------------------------------------------ */
  window.addEventListener("beforeprint", () => {
    $$(".problem .step").forEach((step) => { step.hidden = false; });
    $$(".answer-box").forEach((box) => { box.hidden = false; });
  });

  /* ------------------------------------------------------------------
     10. Pequeños detalles de arranque
     ------------------------------------------------------------------ */
  // Evita que un enlace a un problema concreto quede oculto.
  if (location.hash) {
    const target = document.querySelector(location.hash);
    if (target) {
      setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
    }
  }

  // Exponer utilidades mínimas para depuración (sin efectos en la página).
  window.FQ1BTO = { parseNumber, formatNumber };
})();
