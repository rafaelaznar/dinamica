/* Configuración de MathJax local (entrada MathML, salida SVG).
   Se ejecuta antes de vendor/mathjax/mml-svg.js. */
window.MathJax = {
  options: {
    enableMenu: false
  },
  svg: {
    fontCache: "global"
  },
  startup: {
    pageReady: function () {
      return MathJax.startup.defaultPageReady().then(function () {
        // Evita cientos de paradas de tabulación: el MathML asistivo sigue disponible.
        document.querySelectorAll("mjx-container[tabindex]").forEach(function (node) {
          node.removeAttribute("tabindex");
        });
      });
    }
  }
};
