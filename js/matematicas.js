/* ==========================================================================
   Bases matemáticas · Dinámica 1.º de Bachillerato
   Calculadoras de apoyo: unidades, sistemas 2×2, componentes y gráfica v–t.
   ========================================================================== */

(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const G = 9.8;

  const fmt = (value, decimals = 2) => {
    if (!Number.isFinite(value)) return "—";
    return value.toLocaleString("es-ES", {
      minimumFractionDigits: 0,
      maximumFractionDigits: decimals
    });
  };

  const num = (id, fallback = 0) => {
    const el = $(id);
    if (!el) return fallback;
    const value = Number(String(el.value).replace(",", "."));
    return Number.isFinite(value) ? value : fallback;
  };

  const setRangeLabel = (id, text) => {
    const el = $(id);
    if (el) el.textContent = text;
  };

  const setReadout = (id, value, unit = "") => {
    const el = $(id);
    if (!el) return;
    el.innerHTML = value + (unit ? ' <span class="u">' + unit + "</span>" : "");
  };

  const onInput = (ids, callback) => {
    ids.forEach((id) => {
      const el = $(id);
      if (el) {
        el.addEventListener("input", callback);
        el.addEventListener("change", callback);
      }
    });
  };

  /* ------------------------------------------------------------------
     1. Conversor de unidades
     ------------------------------------------------------------------ */
  const UNITS = {
    kmh: { label: "km/h", dim: "velocidad", toBase: (v) => v / 3.6, fromBase: (v) => v * 3.6, factorText: "÷ 3,6" },
    ms: { label: "m/s", dim: "velocidad", toBase: (v) => v, fromBase: (v) => v, factorText: "× 1" },
    cm: { label: "cm", dim: "longitud", toBase: (v) => v / 100, fromBase: (v) => v * 100, factorText: "÷ 100" },
    m: { label: "m", dim: "longitud", toBase: (v) => v, fromBase: (v) => v, factorText: "× 1" },
    g: { label: "g", dim: "masa", toBase: (v) => v / 1000, fromBase: (v) => v * 1000, factorText: "÷ 1000" },
    kg: { label: "kg", dim: "masa", toBase: (v) => v, fromBase: (v) => v, factorText: "× 1" },
    t: { label: "t", dim: "masa", toBase: (v) => v * 1000, fromBase: (v) => v / 1000, factorText: "× 1000" },
    kp: { label: "kp", dim: "fuerza", toBase: (v) => v * G, fromBase: (v) => v / G, factorText: "× 9,8" },
    N: { label: "N", dim: "fuerza", toBase: (v) => v, fromBase: (v) => v, factorText: "× 1" },
    deg: { label: "°", dim: "ángulo", toBase: (v) => (v * Math.PI) / 180, fromBase: (v) => (v * 180) / Math.PI, factorText: "× π/180" },
    rad: { label: "rad", dim: "ángulo", toBase: (v) => v, fromBase: (v) => v, factorText: "× 1" }
  };

  function initUnits() {
    if (!$("ucValue")) return;
    const ids = ["ucValue", "ucFrom", "ucTo"];

    function draw() {
      const value = num("ucValue", 0);
      const from = UNITS[$("ucFrom")?.value] || UNITS.kmh;
      const to = UNITS[$("ucTo")?.value] || UNITS.ms;
      const resultEl = $("ucResult");
      const unitEl = $("ucUnit");
      const formulaEl = $("ucFormula");
      const factorEl = $("ucFactor");
      const checkEl = $("ucCheck");

      if (from.dim !== to.dim) {
        if (resultEl) resultEl.textContent = "—";
        if (unitEl) unitEl.textContent = "unidades incompatibles";
        if (formulaEl) formulaEl.textContent = "Elige dos unidades de la misma magnitud.";
        if (factorEl) factorEl.textContent = "—";
        if (checkEl) checkEl.textContent = "No se puede convertir velocidad en masa.";
        return;
      }

      const result = to.fromBase(from.toBase(value));
      const factor = value !== 0 ? result / value : to.fromBase(from.toBase(1));

      if (resultEl) resultEl.textContent = fmt(result, 5);
      if (unitEl) unitEl.textContent = to.label;
      if (formulaEl) {
        formulaEl.textContent = fmt(value, 4) + " " + from.label + " × " + fmt(factor, 5) + " = " + fmt(result, 4) + " " + to.label;
      }
      if (factorEl) factorEl.textContent = fmt(factor, 5);
      if (checkEl) checkEl.textContent = fmt(result, 4) + " " + to.label + " × " + fmt(1 / factor, 4) + " = " + fmt(value, 4) + " " + from.label;
    }

    onInput(ids, draw);
    draw();
  }

  /* ------------------------------------------------------------------
     2. Sistema de dos ecuaciones
     ------------------------------------------------------------------ */
  function initSystem() {
    if (!$("sysA")) return;
    const ids = ["sysA", "sysB", "sysC", "sysD", "sysE", "sysF"];

    function draw() {
      const a = num("sysA"), b = num("sysB"), c = num("sysC");
      const d = num("sysD"), e = num("sysE"), f = num("sysF");
      const det = a * e - b * d;
      const xEl = $("sysX"), yEl = $("sysY"), detEl = $("sysDet"), solEl = $("sysSol");
      const stateEl = $("sysState"), stepsEl = $("sysSteps");

      if (Math.abs(det) < 1e-10) {
        if (xEl) xEl.textContent = "—";
        if (yEl) yEl.textContent = "—";
        if (detEl) detEl.textContent = "D = " + fmt(det, 4);
        if (solEl) solEl.textContent = "Sin solución única";
        if (stateEl) stateEl.textContent = "D = 0: rectas paralelas o coincidentes";
        if (stepsEl) stepsEl.innerHTML = "<p style='margin:0'>El determinante es cero. El sistema no tiene una solución única; puede no tener solución o tener infinitas.</p>";
        return;
      }

      const x = (c * e - b * f) / det;
      const y = (a * f - c * d) / det;

      if (xEl) xEl.textContent = fmt(x, 4);
      if (yEl) yEl.textContent = fmt(y, 4);
      if (detEl) detEl.textContent = "D = " + fmt(a, 2) + "·" + fmt(e, 2) + " − " + fmt(b, 2) + "·" + fmt(d, 2) + " = " + fmt(det, 4);
      if (solEl) solEl.textContent = "x = " + fmt(x, 4) + " · y = " + fmt(y, 4);
      if (stateEl) stateEl.textContent = "Solución única";
      if (stepsEl) {
        stepsEl.innerHTML =
          "<p class='eq'>D = ae − bd = " + fmt(det, 4) + "</p>" +
          "<p class='eq'>x = (ce − bf)/D = (" + fmt(c * e, 3) + " − " + fmt(b * f, 3) + ")/" + fmt(det, 3) + " = " + fmt(x, 4) + "</p>" +
          "<p class='eq' style='margin:0'>y = (af − cd)/D = (" + fmt(a * f, 3) + " − " + fmt(c * d, 3) + ")/" + fmt(det, 3) + " = " + fmt(y, 4) + "</p>";
        if (stepsEl.closest("details")?.open && window.FQMathML) {
          window.FQMathML.convertAll(stepsEl);
        }
      }
    }

    onInput(ids, draw);
    draw();
  }

  /* ------------------------------------------------------------------
     3. Componentes de una fuerza
     ------------------------------------------------------------------ */
  function initTriangle() {
    if (!$("triAngle")) return;
    const ids = ["triAngle", "triHyp"];

    function draw() {
      const alpha = Math.max(1, Math.min(89, num("triAngle", 30)));
      const force = Math.max(0.1, num("triHyp", 50));
      const rad = (alpha * Math.PI) / 180;
      const sin = Math.sin(rad);
      const cos = Math.cos(rad);
      const fx = force * cos;
      const fy = force * sin;

      const ox = 40, oy = 200, len = 160;
      const x1 = ox + len * cos;
      const y1 = oy - len * sin;

      const setLine = (id, x1v, y1v, x2v, y2v) => {
        const el = $(id);
        if (!el) return;
        el.setAttribute("x1", x1v); el.setAttribute("y1", y1v);
        el.setAttribute("x2", x2v); el.setAttribute("y2", y2v);
      };

      setLine("triVector", ox, oy, x1, y1);
      setLine("triCompX", ox, oy, x1, oy);
      setLine("triCompY", x1, oy, x1, y1);

      const arc = $("triArc");
      if (arc) {
        const ax = ox + 40 * cos;
        const ay = oy - 40 * sin;
        arc.setAttribute("d", "M" + (ox + 40) + " " + oy + " A40 40 0 0 0 " + ax + " " + ay);
      }

      const setText = (id, x, y, text) => {
        const el = $(id);
        if (!el) return;
        el.setAttribute("x", x); el.setAttribute("y", y);
        if (text !== undefined) el.textContent = text;
      };
      setText("triLblF", x1 + 8, y1 - 6, "F");
      setText("triLblFx", ox + (x1 - ox) / 2 - 16, oy + 20, "Fx");
      setText("triLblFy", x1 + 8, oy - (oy - y1) / 2, "Fy");
      setText("triLblAng", ox + 34, oy - 8, "α");

      setRangeLabel("triAngleo", fmt(alpha, 0) + "°");
      setRangeLabel("triHypo", fmt(force, 0) + " N");
      setReadout("triFx", fmt(fx, 1), "N");
      setReadout("triFy", fmt(fy, 1), "N");
      const tanEl = $("triTan");
      if (tanEl) tanEl.textContent = "Fy/Fx = " + fmt(fy / Math.max(fx, 1e-9), 3);
    }

    onInput(ids, draw);
    draw();
  }

  /* ------------------------------------------------------------------
     4. Gráfica v–t: pendiente y área
     ------------------------------------------------------------------ */
  function initGraph() {
    if (!$("vtV0")) return;
    const ids = ["vtV0", "vtA", "vtT"];

    function draw() {
      const v0 = Math.max(0, num("vtV0", 5));
      const a = Math.max(0, num("vtA", 2));
      const t = Math.max(0.1, num("vtT", 4));
      const v = v0 + a * t;
      const x = ((v0 + v) / 2) * t;

      const ox = 50, oy = 220;
      const xMax = 10;
      const yMax = Math.max(40, Math.ceil(Math.max(v0, v) / 10) * 10);
      const xs = 330 / xMax;
      const ys = 180 / yMax;
      const x1 = ox + t * xs;
      const y0 = oy - v0 * ys;
      const y1 = oy - v * ys;

      const line = $("vtLine");
      if (line) { line.setAttribute("x1", ox); line.setAttribute("y1", y0); line.setAttribute("x2", x1); line.setAttribute("y2", y1); }
      const area = $("vtArea");
      if (area) area.setAttribute("points", ox + "," + oy + " " + ox + "," + y0 + " " + x1 + "," + y1 + " " + x1 + "," + oy);
      const guide = $("vtGuide");
      if (guide) { guide.setAttribute("x1", x1); guide.setAttribute("y1", y1); guide.setAttribute("x2", x1); guide.setAttribute("y2", oy); }

      const setText = (id, x, y, text) => {
        const el = $(id);
        if (!el) return;
        el.setAttribute("x", x); el.setAttribute("y", y);
        if (text !== undefined) el.textContent = text;
      };
      setText("vtLblV0", ox - 24, y0 + 4, "v₀");
      setText("vtLblV", x1 + 8, y1 + 4, "v");
      setText("vtLblT", x1 - 4, 240, "t");
      setText("vtLblArea", ox + (x1 - ox) / 2 - 34, (y0 + oy) / 2, "área = Δx");

      setRangeLabel("vtV0o", fmt(v0, 1) + " m/s");
      setRangeLabel("vtAo", fmt(a, 1) + " m/s²");
      setRangeLabel("vtTo", fmt(t, 1) + " s");
      setReadout("vtV", fmt(v, 1), "m/s");
      setReadout("vtSlope", fmt(a, 1), "m/s²");
      setReadout("vtX", fmt(x, 1), "m");
    }

    onInput(ids, draw);
    draw();
  }

  initUnits();
  initSystem();
  initTriangle();
  initGraph();
})();
