// AD.DESIGNS — protección básica contra DevTools.
// Es disuasoria: frena al visitante común, no a alguien con conocimientos técnicos.
(() => {
  const ACTIVAR = true; // poné false mientras editás la web
  if (!ACTIVAR) return;
  const root = document.documentElement;

  // Sin menú contextual (salvo en los campos del formulario) ni arrastrar imágenes
  document.addEventListener("contextmenu", e => {
    if (!(e.target.closest && e.target.closest("input, textarea"))) e.preventDefault();
  });
  document.addEventListener("dragstart", e => { if (e.target.tagName === "IMG") e.preventDefault(); });

  // Atajos: F12, Ctrl/Cmd+Shift+I/J/C/K, Cmd+Alt+I/J/C/U, Ctrl/Cmd+U y Ctrl/Cmd+S
  document.addEventListener("keydown", e => {
    const mod = e.ctrlKey || e.metaKey;
    const blocked = e.key === "F12"
      || (mod && e.shiftKey && ["KeyI", "KeyJ", "KeyC", "KeyK"].includes(e.code))
      || (e.metaKey && e.altKey && ["KeyI", "KeyJ", "KeyC", "KeyU"].includes(e.code))
      || (mod && ["KeyU", "KeyS"].includes(e.code));
    if (blocked) { e.preventDefault(); e.stopPropagation(); }
  }, true);

  // Detección: con DevTools abierto, "debugger" pausa la página y el tiempo se dispara.
  const trap = new Function("debugger");
  setInterval(() => {
    const t = performance.now();
    trap();
    root.classList.toggle("devtools-open", performance.now() - t > 120);
  }, 800);
})();
