/* ==========================================================================
   Dinámica · Física y Química 1.º de Bachillerato (LOMLOE)
   mathml.js — convierte las fórmulas HTML del temario a MathML semántico.
   MathJax (local) se encarga después del renderizado SVG.
   Si MathJax no estuviera disponible, el MathML nativo sigue siendo legible.
   ========================================================================== */

(function () {
  "use strict";

  const NS = "http://www.w3.org/1998/Math/MathML";

  const mathEl = (tag, attrs) => {
    const el = document.createElementNS(NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach((key) => el.setAttribute(key, attrs[key]));
    }
    return el;
  };

  const mrow = (fragment) => {
    if (fragment.childNodes.length === 1) return fragment.firstChild;
    const row = mathEl("mrow");
    row.append(fragment);
    return row;
  };

  const TOKEN_RE = /([A-Za-zÁÉÍÓÚÜÑáéíóúüñΑ-Ωα-ω]+|\d+(?:[.,]\d+)?|[=+\-−·×/()\[\],;:→⇔≈≥≤±<>|%°²³]|\s+|.)/gu;
  const OPERATORS = new Set([
    "=", "+", "−", "-", "·", "×", "/", "(", ")", "[", "]",
    ",", ";", ":", "→", "⇔", "≈", "≥", "≤", "±", "<", ">", "|"
  ]);

  function tokenNode(token) {
    if (/^\d/.test(token)) {
      const node = mathEl("mn");
      node.textContent = token;
      return node;
    }

    if (/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñΑ-Ωα-ω]+$/u.test(token)) {
      if (Array.from(token).length === 1) {
        const node = mathEl("mi", { mathvariant: "normal" });
        node.textContent = token;
        return node;
      }
      const node = mathEl("mtext");
      node.textContent = token;
      return node;
    }

    if (/^[²³°%]$/u.test(token)) {
      const node = mathEl("mtext");
      node.textContent = token;
      return node;
    }

    if (OPERATORS.has(token)) {
      const node = mathEl("mo");
      node.textContent = token === "-" ? "−" : token;
      return node;
    }

    const node = mathEl("mtext");
    node.textContent = token;
    return node;
  }

  function appendText(fragment, rawText) {
    const text = String(rawText).replace(/\u00a0/g, " ");
    const tokens = text.match(TOKEN_RE) || [];
    let pendingSpace = 0;
    let previousType = null;

    tokens.forEach((token) => {
      if (/^\s+$/u.test(token)) {
        pendingSpace += token.length;
        return;
      }

      const isOperand = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñΑ-Ωα-ω0-9]/u.test(token);
      if (pendingSpace && previousType === "operand" && isOperand) {
        const width = pendingSpace > 1
          ? Math.min(1.6, 0.28 * pendingSpace)
          : 0.22;
        fragment.append(mathEl("mspace", { width: width.toFixed(2) + "em" }));
      }

      fragment.append(tokenNode(token));
      previousType = isOperand ? "operand" : "operator";
      pendingSpace = 0;
    });
  }

  function takeLastBase(fragment) {
    while (fragment.lastChild && fragment.lastChild.nodeType === 1 &&
           fragment.lastChild.tagName.toLowerCase() === "mspace") {
      fragment.removeChild(fragment.lastChild);
    }
    if (!fragment.lastChild) return null;
    return fragment.removeChild(fragment.lastChild);
  }

  function convertChildren(parent) {
    const fragment = document.createDocumentFragment();

    Array.from(parent.childNodes).forEach((node) => {
      if (node.nodeType === 3) {
        appendText(fragment, node.nodeValue);
        return;
      }
      if (node.nodeType !== 1) return;

      const tag = node.tagName.toLowerCase();

      if (node.classList.contains("frac")) {
        fragment.append(convertFraction(node));
        return;
      }
      if (node.classList.contains("sqrt")) {
        fragment.append(convertRoot(node));
        return;
      }
      if (node.classList.contains("vec")) {
        fragment.append(convertVector(node));
        return;
      }
      if (tag === "sub" || tag === "sup") {
        const base = takeLastBase(fragment);
        const script = mrow(convertChildren(node));
        if (base) {
          const scripted = mathEl(tag === "sub" ? "msub" : "msup");
          scripted.append(base, script);
          fragment.append(scripted);
        } else {
          fragment.append(script);
        }
        return;
      }

      fragment.append(convertChildren(node));
    });

    return fragment;
  }

  function convertFraction(node) {
    const numerator = node.querySelector(".num");
    const denominator = node.querySelector(".den");
    const frac = mathEl("mfrac");
    frac.append(
      numerator ? mrow(convertChildren(numerator)) : mathEl("mrow"),
      denominator ? mrow(convertChildren(denominator)) : mathEl("mrow")
    );
    return frac;
  }

  function convertRoot(node) {
    const radicand = node.querySelector(".rad");
    const root = mathEl("msqrt");
    root.append(convertChildren(radicand || node));
    return root;
  }

  function convertVector(node) {
    const base = mrow(convertChildren(node));
    const arrow = mathEl("mo");
    arrow.textContent = "→";
    const mover = mathEl("mover", { accent: "true" });
    mover.append(base, arrow);
    return mover;
  }

  function convertEquation(eq) {
    if (eq.dataset.mathml === "done") return;
    const math = mathEl("math", { display: "inline", xmlns: NS });
    math.append(convertChildren(eq));
    eq.replaceChildren(math);
    eq.dataset.mathml = "done";
    eq.classList.add("mathml-ready");
  }

  function isFormula(eq) {
    if (eq.closest(".formula, .mline")) return true;
    return Boolean(eq.querySelector(".sqrt, .frac, .vec, sub, sup"));
  }

  function typeset(root) {
    if (!window.MathJax || typeof window.MathJax.typesetPromise !== "function") {
      return Promise.resolve();
    }
    const run = () => window.MathJax.typesetPromise([root]);
    if (window.MathJax.startup && window.MathJax.startup.promise) {
      return window.MathJax.startup.promise.then(run);
    }
    return run();
  }

  function convertAll(root) {
    let changed = false;
    Array.from(root.querySelectorAll(".eq")).forEach((eq) => {
      if (!isFormula(eq)) return;
      if (eq.dataset.mathml === "done") return;
      convertEquation(eq);
      changed = true;
    });
    if (changed) return typeset(root);
    return Promise.resolve();
  }

  function init() {
    Array.from(document.querySelectorAll(".eq")).forEach((eq) => {
      // Los pasos y los desplegables están ocultos al cargar: se convierten al abrirse.
      if (eq.closest(".step")) return;
      const details = eq.closest("details");
      if (details && !details.open) return;
      if (isFormula(eq)) convertEquation(eq);
    });

    document.querySelectorAll("details").forEach((details) => {
      details.addEventListener("toggle", () => {
        if (details.open) convertAll(details);
      });
    });
  }

  // Este script se carga con defer: el DOM ya está parseado.
  init();

  window.FQMathML = { convertAll };
})();
