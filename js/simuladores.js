/* ==========================================================================
   Dinámica · Física y Química 1.º de Bachillerato (LOMLOE)
   simuladores.js — simuladores SVG interactivos, sin dependencias.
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

  const setReadout = (id, value, unit = "") => {
    const el = $(id);
    if (!el) return;
    el.innerHTML = value + (unit ? ' <span class="u">' + unit + "</span>" : "");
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

  const onInput = (ids, callback) => {
    ids.forEach((id) => {
      const el = $(id);
      if (el) el.addEventListener("input", callback);
    });
  };

  /* ------------------------------------------------------------------
     1. Suma de vectores
     ------------------------------------------------------------------ */
  function initVectors() {
    const svg = $("vecSvg");
    if (!svg) return;

    const origin = { x: 45, y: 235 };
    const inputs = ["vecF1", "vecF2", "vecAng"];

    function draw() {
      const f1 = Math.max(0, num("vecF1"));
      const f2 = Math.max(0, num("vecF2"));
      const angle = Math.max(0, Math.min(180, num("vecAng")));
      const rad = (angle * Math.PI) / 180;

      const rx = f1 + f2 * Math.cos(rad);
      const ry = f2 * Math.sin(rad);
      const result = Math.hypot(rx, ry);
      const direction = (Math.atan2(ry, rx) * 180) / Math.PI;

      const maxValue = Math.max(f1, f2, result, 1);
      const scale = Math.min(2.5, 205 / maxValue);

      const x1 = origin.x + f1 * scale;
      const y1 = origin.y;
      const x2 = origin.x + f2 * Math.cos(rad) * scale;
      const y2 = origin.y - f2 * Math.sin(rad) * scale;
      const xr = origin.x + rx * scale;
      const yr = origin.y - ry * scale;

      const line1 = $("vecLine1");
      const line2 = $("vecLine2");
      const lineR = $("vecLineR");
      const dash1 = $("vecDash1");
      const dash2 = $("vecDash2");

      if (line1) { line1.setAttribute("x2", x1); line1.setAttribute("y2", y1); }
      if (line2) { line2.setAttribute("x2", x2); line2.setAttribute("y2", y2); }
      if (lineR) {
        lineR.setAttribute("x2", xr);
        lineR.setAttribute("y2", yr);
        lineR.style.opacity = result < 0.5 ? "0.15" : "1";
      }
      if (dash1) { dash1.setAttribute("x1", x1); dash1.setAttribute("y1", y1); dash1.setAttribute("x2", xr); dash1.setAttribute("y2", yr); }
      if (dash2) { dash2.setAttribute("x1", x2); dash2.setAttribute("y1", y2); dash2.setAttribute("x2", xr); dash2.setAttribute("y2", yr); }

      const l1 = $("vecLbl1");
      const l2 = $("vecLbl2");
      const lr = $("vecLblR");
      if (l1) { l1.setAttribute("x", origin.x + (x1 - origin.x) * 0.55 - 5); l1.setAttribute("y", y1 + 20); }
      if (l2) { l2.setAttribute("x", origin.x + (x2 - origin.x) * 0.5 - 10); l2.setAttribute("y", origin.y + (y2 - origin.y) * 0.5 - 8); }
      if (lr) { lr.setAttribute("x", xr + 8); lr.setAttribute("y", yr - 6); }

      const la = $("vecLblA");
      if (la) {
        la.setAttribute("x", origin.x + Math.min(45, Math.max(18, f1 * scale * 0.28)));
        la.setAttribute("y", origin.y - 10);
        la.textContent = angle + "°";
      }

      setRangeLabel("vecF1o", fmt(f1, 0) + " N");
      setRangeLabel("vecF2o", fmt(f2, 0) + " N");
      setRangeLabel("vecAngo", angle + "°");
      setReadout("vecR", result < 0.05 ? "0" : fmt(result, 1), "N");
      if (result < 0.05) setReadout("vecAlpha", "—", "");
      else setReadout("vecAlpha", fmt(direction, 1), "°");
      setReadout("vecComp", "(" + fmt(rx, 1) + "; " + fmt(ry, 1) + ")", "N");
    }

    onInput(inputs, draw);
    draw();
  }

  /* ------------------------------------------------------------------
     2. Plano inclinado
     ------------------------------------------------------------------ */
  function initIncline() {
    const svg = $("incSvg");
    if (!svg) return;

    const A = { x: 45, y: 235 };
    const L = 250;
    const inputs = ["incM", "incAng", "incMus", "incMuk"];

    function draw() {
      const m = Math.max(0.1, num("incM", 10));
      const alpha = Math.max(1, Math.min(60, num("incAng", 30)));
      const mus = Math.max(0, num("incMus", 0.5));
      const muk = Math.max(0, num("incMuk", 0.25));
      const rad = (alpha * Math.PI) / 180;
      const sin = Math.sin(rad);
      const cos = Math.cos(rad);

      const B = { x: A.x + L * cos, y: A.y - L * sin };
      const t = 0.6;
      const P = { x: A.x + t * L * cos, y: A.y - t * L * sin };
      const C = { x: P.x - 14 * sin, y: P.y - 14 * cos };

      const tri = $("incTri");
      const plane = $("incPlane");
      const block = $("incBlockG");
      if (tri) tri.setAttribute("points", A.x + "," + A.y + " " + B.x + "," + A.y + " " + B.x + "," + B.y);
      if (plane) { plane.setAttribute("x2", B.x); plane.setAttribute("y2", B.y); }
      if (block) block.setAttribute("transform", "translate(" + P.x + " " + P.y + ") rotate(" + (-alpha) + ")");

      const px = m * G * sin;
      const py = m * G * cos;
      const n = py;
      const fsMax = mus * n;
      const fk = muk * n;
      const slides = px > fsMax;
      const a = slides ? G * (sin - muk * cos) : 0;
      const friction = slides ? fk : px;

      const normalEnd = { x: C.x - 65 * sin, y: C.y - 65 * cos };
      const weightEnd = { x: C.x, y: C.y + 72 };
      const frictionEnd = { x: C.x + 58 * cos, y: C.y - 58 * sin };
      const pxEnd = { x: C.x - 48 * cos, y: C.y + 48 * sin };
      const pyEnd = { x: C.x + 48 * sin, y: C.y + 48 * cos };

      const setLine = (id, x1, y1, x2, y2) => {
        const el = $(id);
        if (!el) return;
        el.setAttribute("x1", x1); el.setAttribute("y1", y1);
        el.setAttribute("x2", x2); el.setAttribute("y2", y2);
      };

      setLine("incN", C.x, C.y, normalEnd.x, normalEnd.y);
      setLine("incP", C.x, C.y, weightEnd.x, weightEnd.y);
      setLine("incF", C.x, C.y, frictionEnd.x, frictionEnd.y);
      setLine("incPx", C.x, C.y, pxEnd.x, pxEnd.y);
      setLine("incPy", C.x, C.y, pyEnd.x, pyEnd.y);

      const labelPos = (id, x, y, text) => {
        const el = $(id);
        if (!el) return;
        el.setAttribute("x", x); el.setAttribute("y", y);
        if (text !== undefined) el.textContent = text;
      };
      labelPos("incLblN", normalEnd.x - 14, normalEnd.y - 4, "N");
      labelPos("incLblP", weightEnd.x + 8, weightEnd.y - 4, "P");
      labelPos("incLblF", frictionEnd.x + 6, frictionEnd.y - 4, "f");
      labelPos("incLblAng", A.x + 18, A.y - 8, alpha + "°");

      setRangeLabel("incMo", fmt(m, 1) + " kg");
      setRangeLabel("incAngo", alpha + "°");
      setRangeLabel("incMuso", fmt(mus, 2));
      setRangeLabel("incMuko", fmt(muk, 2));

      setReadout("incPxOut", fmt(px, 1), "N");
      setReadout("incNOut", fmt(n, 1), "N");
      setReadout("incFsOut", fmt(fsMax, 1), "N");

      const state = $("incState");
      const stateBox = $("incStateBox");
      if (state) {
        if (!slides) {
          state.innerHTML = "Reposo · f = " + fmt(friction, 1) + ' <span class="u">N</span>';
        } else if (a >= 0) {
          state.innerHTML = "Desliza · a = " + fmt(a, 2) + ' <span class="u">m/s²</span>';
        } else {
          state.innerHTML = "Desliza y frena · a = " + fmt(a, 2) + ' <span class="u">m/s²</span>';
        }
      }
      if (stateBox) {
        stateBox.classList.toggle("good", !slides);
        stateBox.classList.toggle("alert", slides);
      }
    }

    onInput(inputs, draw);
    draw();
  }

  /* ------------------------------------------------------------------
     3. Máquina de Atwood
     ------------------------------------------------------------------ */
  function initAtwood() {
    const svg = $("atwSvg");
    if (!svg) return;

    const inputs = ["atwM1", "atwM2"];

    function draw() {
      const m1 = Math.max(0.1, num("atwM1", 3));
      const m2 = Math.max(0.1, num("atwM2", 5));
      const a = (Math.abs(m2 - m1) * G) / (m1 + m2);
      const tension = (2 * m1 * m2 * G) / (m1 + m2);

      setRangeLabel("atwM1o", fmt(m1, 1) + " kg");
      setRangeLabel("atwM2o", fmt(m2, 1) + " kg");
      setReadout("atwA", fmt(a, 2), "m/s²");
      setReadout("atwT", fmt(tension, 1), "N");

      const leftLabel = $("atwLblL");
      const rightLabel = $("atwLblR");
      if (leftLabel) leftLabel.textContent = fmt(m1, 1) + " kg";
      if (rightLabel) rightLabel.textContent = fmt(m2, 1) + " kg";

      const arrowL = $("atwArrowL");
      const arrowR = $("atwArrowR");
      const direction = $("atwDir");
      const directionSvg = $("atwArrowLbl");

      const upLeft = m2 > m1 + 0.001;
      const upRight = m1 > m2 + 0.001;

      if (arrowL) {
        arrowL.style.opacity = (upLeft || upRight) ? "1" : "0";
        if (upLeft) { arrowL.setAttribute("y1", 165); arrowL.setAttribute("y2", 125); }
        else { arrowL.setAttribute("y1", 165); arrowL.setAttribute("y2", 205); }
      }
      if (arrowR) {
        arrowR.style.opacity = (upLeft || upRight) ? "1" : "0";
        if (upLeft) { arrowR.setAttribute("y1", 230); arrowR.setAttribute("y2", 270); }
        else { arrowR.setAttribute("y1", 230); arrowR.setAttribute("y2", 190); }
      }

      let text = "Equilibrio";
      let svgText = "m₁ = m₂ ⇒ a = 0";
      if (upLeft) { text = "m₂ baja"; svgText = "m₂ > m₁ ⇒ m₂ baja"; }
      if (upRight) { text = "m₁ baja"; svgText = "m₁ > m₂ ⇒ m₁ baja"; }
      if (direction) direction.textContent = text;
      if (directionSvg) directionSvg.textContent = svgText;
    }

    onInput(inputs, draw);
    draw();
  }

  /* ------------------------------------------------------------------
     4. Muelle
     ------------------------------------------------------------------ */
  function springPath(x, y0, y1, coils = 6, amp = 13) {
    const n = coils * 2;
    const step = (y1 - y0) / (n + 1);
    let d = "M" + x + " " + y0;
    for (let i = 1; i <= n; i += 1) {
      const yy = y0 + i * step;
      const xx = x + (i % 2 === 0 ? -amp : amp);
      d += " L" + xx + " " + yy;
    }
    d += " L" + x + " " + y1;
    return d;
  }

  function initSpring() {
    const svg = $("springSvg");
    if (!svg) return;

    const inputs = ["springK", "springM"];

    function draw() {
      const k = Math.max(1, num("springK", 150));
      const m = Math.max(0.01, num("springM", 1));
      const weight = m * G;
      const x = weight / k;
      const energy = 0.5 * k * x * x;

      const extendPx = Math.min(95, x * 320);
      const y1 = 100 + extendPx;
      const massY = y1 + 20;
      const massBottom = massY + 42;
      const maxBottom = 285;
      const shift = massBottom > maxBottom ? massBottom - maxBottom : 0;

      const path = $("springPath");
      if (path) path.setAttribute("d", springPath(150, 30, y1 - shift));
      const rod = $("springRod");
      if (rod) {
        rod.setAttribute("y1", y1 - shift);
        rod.setAttribute("y2", massY - shift);
      }
      const mass = $("springMass");
      if (mass) mass.setAttribute("y", massY - shift);
      const massLabel = $("springMassLbl");
      if (massLabel) {
        massLabel.setAttribute("y", massY - shift + 26);
        massLabel.textContent = fmt(m, 1) + " kg";
      }
      const arrow = $("springXArrow");
      if (arrow) {
        arrow.setAttribute("y1", y1 - shift);
        arrow.setAttribute("y2", massY - shift);
      }
      const xLabel = $("springXLbl");
      if (xLabel) {
        xLabel.setAttribute("y", (y1 + massY) / 2 - shift + 4);
        xLabel.textContent = "x";
      }

      setRangeLabel("springKo", fmt(k, 0) + " N/m");
      setRangeLabel("springMo", fmt(m, 1) + " kg");
      setReadout("springP", fmt(weight, 1), "N");
      setReadout("springX", fmt(x * 100, 1), "cm");
      setReadout("springE", fmt(energy, 3), "J");
    }

    onInput(inputs, draw);
    draw();
  }

  /* ------------------------------------------------------------------
     5. Curva horizontal
     ------------------------------------------------------------------ */
  function initCurve() {
    const svg = $("curSvg");
    if (!svg) return;

    const inputs = ["curM", "curR", "curMu", "curV"];

    function draw() {
      const m = Math.max(1, num("curM", 1600));
      const r = Math.max(1, num("curR", 100));
      const mu = Math.max(0, num("curMu", 0.6));
      const vKmh = Math.max(0, num("curV", 70));
      const v = vKmh / 3.6;

      const force = (m * v * v) / r;
      const forceMax = mu * m * G;
      const vMax = Math.sqrt(mu * G * r) * 3.6;
      const safe = vKmh <= vMax + 0.05;

      setRangeLabel("curMo", fmt(m, 0) + " kg");
      setRangeLabel("curRo", fmt(r, 0) + " m");
      setRangeLabel("curMuo", fmt(mu, 2));
      setRangeLabel("curVo", fmt(vKmh, 0) + " km/h");

      setReadout("curF", fmt(force / 1000, 1), "kN");
      setReadout("curFmax", fmt(forceMax / 1000, 1), "kN");
      setReadout("curVmax", fmt(vMax, 1), "km/h");

      const state = $("curState");
      const stateBox = $("curStateBox");
      const statusSvg = $("curStatusSvg");
      if (state) state.textContent = safe ? "Sin derrapar" : "Derrapa";
      if (stateBox) {
        stateBox.classList.toggle("good", safe);
        stateBox.classList.toggle("alert", !safe);
      }
      if (statusSvg) {
        statusSvg.textContent = safe ? "Sin derrapar" : "Derrapa: falta fuerza centrípeta";
        statusSvg.style.fill = safe ? "#256b45" : "#a33a2b";
      }
    }

    onInput(inputs, draw);
    draw();
  }

  /* ------------------------------------------------------------------
     6. Palanca
     ------------------------------------------------------------------ */
  function initLever() {
    const svg = $("levSvg");
    if (!svg) return;

    const inputs = ["levF1", "levD1", "levD2"];
    const pivotX = 220;
    const beamY = 145;
    const scale = 70;

    function draw() {
      const f1 = Math.max(1, num("levF1", 500));
      const d1 = Math.max(0.01, num("levD1", 0.2));
      const d2 = Math.max(0.01, num("levD2", 1.2));
      const f2 = (f1 * d1) / d2;
      const m1 = f1 * d1;
      const vm = d2 / d1;

      const x1 = Math.max(60, Math.min(380, pivotX - d1 * scale));
      const x2 = Math.max(60, Math.min(385, pivotX + d2 * scale));

      const arrow1 = $("levArrow1");
      const arrow2 = $("levArrow2");
      if (arrow1) { arrow1.setAttribute("x1", x1); arrow1.setAttribute("x2", x1); }
      if (arrow2) { arrow2.setAttribute("x1", x2); arrow2.setAttribute("x2", x2); }

      const lbl1 = $("levLbl1");
      const lbl2 = $("levLbl2");
      if (lbl1) { lbl1.setAttribute("x", x1 - 28); lbl1.setAttribute("y", 228); }
      if (lbl2) { lbl2.setAttribute("x", x2 - 24); lbl2.setAttribute("y", 228); }

      const d1lbl = $("levD1Lbl");
      const d2lbl = $("levD2Lbl");
      if (d1lbl) {
        d1lbl.setAttribute("x", pivotX - (pivotX - x1) / 2 - 8);
        d1lbl.setAttribute("y", 138);
        d1lbl.textContent = "d₁";
      }
      if (d2lbl) {
        d2lbl.setAttribute("x", pivotX + (x2 - pivotX) / 2 - 10);
        d2lbl.setAttribute("y", 138);
        d2lbl.textContent = "d₂";
      }

      setRangeLabel("levF1o", fmt(f1, 0) + " N");
      setRangeLabel("levD1o", fmt(d1, 2) + " m");
      setRangeLabel("levD2o", fmt(d2, 2) + " m");
      setReadout("levF2", fmt(f2, 1), "N");
      setReadout("levM1", fmt(m1, 0), "N·m");
      setReadout("levVM", fmt(vm, 1));
    }

    onInput(inputs, draw);
    draw();
  }

  /* ------------------------------------------------------------------
     7. Choque frontal
     ------------------------------------------------------------------ */
  function initCollision() {
    const svg = $("colSvg");
    if (!svg) return;

    const inputs = ["colM1", "colV1", "colM2", "colV2", "colTipo"];

    function draw() {
      const m1 = Math.max(0.01, num("colM1", 2));
      const v1 = num("colV1", 3);
      const m2 = Math.max(0.01, num("colM2", 1));
      const v2 = num("colV2", 0);
      const type = $("colTipo")?.value || "inelastico";

      const p = m1 * v1 + m2 * v2;
      const ecBefore = 0.5 * m1 * v1 * v1 + 0.5 * m2 * v2 * v2;

      let v1f;
      let v2f;
      let ecAfter;

      if (type === "elastico") {
        v1f = ((m1 - m2) * v1 + 2 * m2 * v2) / (m1 + m2);
        v2f = ((m2 - m1) * v2 + 2 * m1 * v1) / (m1 + m2);
        ecAfter = 0.5 * m1 * v1f * v1f + 0.5 * m2 * v2f * v2f;
      } else {
        const vf = p / (m1 + m2);
        v1f = vf;
        v2f = vf;
        ecAfter = 0.5 * (m1 + m2) * vf * vf;
      }

      let lost = ecBefore - ecAfter;
      if (Math.abs(lost) < 0.02) lost = 0;

      setRangeLabel("colM1o", fmt(m1, 1) + " kg");
      setRangeLabel("colV1o", fmt(v1, 1) + " m/s");
      setRangeLabel("colM2o", fmt(m2, 1) + " kg");
      setRangeLabel("colV2o", fmt(v2, 1) + " m/s");

      setReadout("colV1f", fmt(v1f, 2), "m/s");
      setReadout("colV2f", fmt(v2f, 2), "m/s");
      setReadout("colP", fmt(p, 1), "kg·m/s");
      setReadout("colE", fmt(lost, 2), "J");

      const typeSvg = $("colTipoSvg");
      if (typeSvg) typeSvg.textContent = type === "elastico" ? "choque elástico" : "choque inelástico";

      const setVelocityArrow = (lineId, labelId, startX, y, velocity, labelY) => {
        const line = $(lineId);
        const label = $(labelId);
        if (!line || !label) return;
        if (Math.abs(velocity) < 0.05) {
          line.style.opacity = "0";
          label.style.opacity = "0";
          return;
        }
        line.style.opacity = "1";
        label.style.opacity = "1";
        line.setAttribute("x1", startX);
        line.setAttribute("y1", y);
        line.setAttribute("x2", velocity > 0 ? startX + 58 : startX - 58);
        line.setAttribute("y2", y);
        label.setAttribute("x", velocity > 0 ? startX + 18 : startX - 30);
        label.setAttribute("y", labelY);
      };

      setVelocityArrow("colA1", "colV1Lbl", 152, 120, v1, 112);
      setVelocityArrow("colA2", "colV2Lbl", 318, 135, v2, 127);
    }

    onInput(inputs, draw);
    const select = $("colTipo");
    if (select) select.addEventListener("change", draw);
    draw();
  }

  /* ------------------------------------------------------------------
     8. Arranque
     ------------------------------------------------------------------ */
  initVectors();
  initIncline();
  initAtwood();
  initSpring();
  initCurve();
  initLever();
  initCollision();
})();
