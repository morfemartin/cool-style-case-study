(() => {
  const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
  const escenario = $("#escenario"), marco = $("#marco"), indice = $("#indice"), nota = $("#nota");
  const laminas = $$(".lamina");
  const pasos = laminas.map(l => Math.max(0, ...$$("[data-in],[data-out]", l).flatMap(e => [+e.dataset.in || 0, +e.dataset.out || 0])));
  const total = pasos.reduce((a, p) => a + p + 1, 0);
  // el logo de MORFE toma un color de la marca según el fondo
  const LOGO = { "#FFF": "#6B1BE3", "#FFFFFF": "#6B1BE3", "#FCF521": "#6B1BE3", "#6B1BE3": "#F137FC", "#000": "#F137FC", "#000000": "#F137FC", blanco: "#fff", rosa: "#F137FC", violeta: "#6B1BE3", amarillo: "#FCF521" };
  // caption ink: violet on light backgrounds, white on the rest
  const TINTA = { "#FFF": "#6B1BE3", "#FCF521": "#6B1BE3" };
  let n = 0, paso = 0;

  // valor vigente en un paso: "0:#fff,3:#000"
  const vigente = (txt, def) => (txt || "").split(",").filter(Boolean).reduce((v, par) => {
    const i = par.indexOf(":"); return +par.slice(0, i) <= paso ? par.slice(i + 1) : v; }, def);

  function pintar() {
    laminas.forEach((l, i) => {
      const activa = i === n;
      l.classList.toggle("activa", activa);
      l.inert = !activa;
      if (activa) $$("[data-in],[data-out]", l).forEach(e => e.classList.toggle("oculto",
        paso < (+e.dataset.in || 0) || (e.dataset.out !== undefined && paso >= +e.dataset.out)));
      $$("video", l).forEach(v => {
        const visible = activa && !v.closest(".oculto");
        if (!visible) { if (!v.paused || v.currentTime) { v.pause(); v.currentTime = 0; } }
        else if (v.dataset.auto !== undefined && v.paused && !v.ended) v.play().catch(() => {});
      });
    });
    const l = laminas[n];
    const fondo = vigente(l.dataset.fondo, "#fff");
    document.body.style.background = fondo;
    const modo = vigente(l.dataset.logo, "").split(" ");  // "esquina", "nada" o un color cuando el fondo no es liso
    marco.className = modo.join(" ").trim();
    marco.style.color = LOGO[modo.find(m => LOGO[m])] || LOGO[fondo.toUpperCase()] || "#fff";
    nota.style.color = TINTA[fondo.toUpperCase()] || "#fff";
    nota.textContent = $$("[data-note]", l).filter(p => +p.dataset.note <= paso).pop()?.textContent || "";
    document.title = l.dataset.nombre + " · Cool Style case study";
    $("#atras").disabled = !n && !paso;
    $("#adelante").disabled = n === laminas.length - 1 && paso === pasos[n];
    const hechos = pasos.slice(0, n).reduce((a, p) => a + p + 1, 0) + paso + 1;
    $("#avance i").style.width = 100 * hechos / total + "%";
    try { history.replaceState(null, "", "#" + (n + 1) + (paso ? "." + paso : "")); } catch {}  // Safari falla con muchos cambios seguidos
  }
  const ir = (i, p = 0) => { n = Math.min(laminas.length - 1, Math.max(0, i)); paso = Math.min(pasos[n], Math.max(0, p)); pintar(); };
  const sigue = () => paso < pasos[n] ? ir(n, paso + 1) : n < laminas.length - 1 && ir(n + 1);
  const vuelve = () => paso > 0 ? ir(n, paso - 1) : n > 0 && ir(n - 1, pasos[n - 1]);

  function verIndice(si) {
    if (si) {
      const actos = new Map();
      laminas.forEach((l, i) => { const a = l.dataset.acto; actos.has(a) || actos.set(a, []); actos.get(a).push(i); });
      indice.replaceChildren(...[...actos].map(([acto, is]) => {
        const s = document.createElement("section"), h = document.createElement("h3");
        h.textContent = acto; s.append(h, ...is.map(i => {
          const b = document.createElement("button");
          b.textContent = laminas[i].dataset.nombre; if (i === n) b.className = "aqui";
          b.onclick = () => { verIndice(false); ir(i); }; return b; }));
        return s; }));
      const s = document.createElement("section"), h = document.createElement("h3");
      h.textContent = "Links"; s.append(h, $("#enlaces").content.cloneNode(true)); indice.append(s);
    }
    indice.hidden = !si;
    if (si) ($(".aqui", indice) || indice).focus();
  }

  // the stage keeps 16:9; the caption gets its own strip below it, on any screen shape
  const ajustar = () => {
    const W = innerWidth, H = innerHeight, parado = H > W * .8;
    const franja = parado ? 190 : Math.min(104, Math.max(50, H * .115));
    const e = Math.min(W / 1920, (H - franja) / 1080), f = e * devicePixelRatio;
    const x = (W - 1920 * e) / 2, y = parado ? Math.max(0, (H - franja - 1080 * e) / 2) : (H - franja - 1080 * e) / 2;
    escenario.style.transform = `translate(${x}px,${y}px) scale(${e})`;
    marco.style.setProperty("--px", Math.max(1, Math.round(2 * f)) / f + "px");
    const boton = parado ? 60 : franja - 16;
    document.body.style.setProperty("--boton", boton + "px");
    document.body.style.setProperty("--abajo", (parado ? 24 : 8) + "px");
    Object.assign(nota.style, parado
      ? { left: "20px", right: "20px", top: y + 1080 * e + 14 + "px", height: "100px", fontSize: Math.max(17, Math.min(24, W * .034)) + "px" }
      : { left: boton + 34 + "px", right: boton + 34 + "px", top: H - franja + "px", height: franja + "px", fontSize: Math.max(13, Math.min(27, franja * .28, W * .0205)) + "px" });
  };
  const deHash = () => { const [a, b] = location.hash.slice(1).split("."); ir((+a || 1) - 1, +b || 0); };
  addEventListener("resize", ajustar);
  addEventListener("hashchange", deHash);

  let x0 = null, deslizo = false;
  addEventListener("pointerdown", e => { x0 = e.clientX; deslizo = false; });
  addEventListener("pointerup", e => {
    if (e.pointerType === "mouse" || x0 === null || !indice.hidden) return;
    const d = e.clientX - x0;
    if (Math.abs(d) > 45) { deslizo = true; d < 0 ? sigue() : vuelve(); }
  });
  addEventListener("click", e => {
    if (deslizo) { deslizo = false; return; }
    if (e.target.closest("#abrir")) return verIndice(true);
    if (e.target.closest("#atras")) return vuelve();
    if (e.target.closest("#adelante")) return sigue();
    if (!indice.hidden || e.target.closest("a,button,video[controls]")) return;
    sigue();
  });
  // the opening video starts muted (browsers require it); this button restarts it with sound
  $$(".sonido").forEach(b => {
    const v = $("video", b.closest(".lamina"));
    b.onclick = () => { v.muted = !v.muted; if (!v.muted) { v.currentTime = 0; v.play().catch(() => {}); } };
    v.onvolumechange = () => { b.textContent = v.muted ? "SOUND ON" : "SOUND OFF"; };
  });
  // ---------- live editor: the same tracing idea as pixelvector/vector.py, in the browser
  // Every pixel has four clockwise edges; shared edges cancel, and what is left is the outline.
  function trace(cells) {
    const next = new Map(), key = (x, y) => x + "," + y;
    const add = (a, b) => { const k = key(...a); next.has(k) || next.set(k, []); next.get(k).push(b); };
    for (const c of cells) {
      const [x, y] = c.split(",").map(Number);
      if (!cells.has(key(x, y - 1))) add([x, y], [x + 1, y]);
      if (!cells.has(key(x + 1, y))) add([x + 1, y], [x + 1, y + 1]);
      if (!cells.has(key(x, y + 1))) add([x + 1, y + 1], [x, y + 1]);
      if (!cells.has(key(x - 1, y))) add([x, y + 1], [x, y]);
    }
    const loops = [];
    while (next.size) {
      const start = [...next.keys()].sort((a, b) => { const [p, q] = [a.split(","), b.split(",")]; return p[0] - q[0] || p[1] - q[1]; })[0];
      next.get(start).sort((a, b) => a[0] - b[0] || a[1] - b[1]); let at = start.split(",").map(Number), dir = null; const loop = [];
      do {
        const k = key(...at), outs = next.get(k);
        // where two pixels touch by a corner, turn right so they stay separate shapes
        let i = 0;
        if (outs.length > 1 && dir) i = Math.max(0, outs.findIndex(b => b[0] - at[0] === -dir[1] && b[1] - at[1] === dir[0]));
        const b = outs.splice(i, 1)[0]; if (!outs.length) next.delete(k);
        const d = [b[0] - at[0], b[1] - at[1]];
        if (!dir || d[0] !== dir[0] || d[1] !== dir[1]) loop.push(at);
        dir = d; at = b;
      } while (key(...at) !== start);
      const [p, q] = [loop[0], loop[1]], z = loop[loop.length - 1];
      if (loop.length > 2 && ((p[0] === q[0] && p[0] === z[0]) || (p[1] === q[1] && p[1] === z[1]))) loop.shift();
      loops.push(loop);
    }
    return loops;
  }
  $$(".editor").forEach(ed => {
    const base = ed.dataset.cells.split("/").flatMap((r, y) => [...r].flatMap((c, x) => c === "X" ? [x + "," + y] : []));
    const canvas = $(".lienzo", ed), INICIO = { star: "#FCF521", back: "#6B1BE3" };
    let cells = new Set(base), color = { ...INICIO }, brush = null, last = null;
    const draw = () => {
      const loops = trace(cells), points = loops.reduce((a, l) => a + l.length, 0);
      const d = loops.map(l => "M" + l.map(p => p.join(" ")).join("L") + "Z").join("");
      $$(".e", ed).forEach(p => { p.setAttribute("d", d); p.setAttribute("fill", color.star); });
      $$(".f", ed).forEach(p => p.setAttribute("fill", color.back));
      $$("[data-star]", ed).forEach(b => b.classList.toggle("puesta", b.dataset.star === color.star));
      $$("[data-back]", ed).forEach(b => b.classList.toggle("puesta", b.dataset.back === color.back));
      $(".cuenta", ed).textContent = cells.size + " PIXELS\n" + loops.length + (loops.length === 1 ? " OUTLINE\n" : " OUTLINES\n") + points + " POINTS";
    };
    const cellAt = e => { const r = canvas.getBoundingClientRect(); return [Math.floor((e.clientX - r.left) / r.width * 40), Math.floor((e.clientY - r.top) / r.height * 40)]; };
    const paint = e => {
      const to = cellAt(e), from = last || to, n = Math.max(1, Math.abs(to[0] - from[0]), Math.abs(to[1] - from[1]));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(from[0] + (to[0] - from[0]) * i / n), y = Math.round(from[1] + (to[1] - from[1]) * i / n);
        if (x >= 0 && y >= 0 && x < 40 && y < 40) brush ? cells.add(x + "," + y) : cells.delete(x + "," + y);
      }
      last = to; draw();
    };
    canvas.addEventListener("pointerdown", e => { canvas.setPointerCapture(e.pointerId); brush = !cells.has(cellAt(e).join(",")); last = null; paint(e); });
    canvas.addEventListener("pointermove", e => { if (brush !== null) paint(e); });
    for (const t of ["pointerup", "pointercancel"]) canvas.addEventListener(t, () => { brush = null; });
    ed.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      const which = b.dataset.star ? "star" : "back", other = which === "star" ? "back" : "star", c = b.dataset[which];
      if (b.matches(".reinicia")) { cells = new Set(base); color = { ...INICIO }; }
      else { if (c === color[other]) color[other] = color[which]; color[which] = c; }
      draw();
    });
    // drawing must not turn the page
    for (const t of ["pointerdown", "pointerup", "click"]) ed.addEventListener(t, e => e.stopPropagation());
    draw();
  });
  addEventListener("keydown", e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === "m") return verIndice(indice.hidden);
    if (!indice.hidden) { if (k === "escape") verIndice(false); return; }
    if (k === "f") return document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    if (["arrowright", "arrowdown", "pagedown", " ", "enter"].includes(k)) {
      if ((k === " " || k === "enter") && e.target.closest("a,button,video[controls]")) return;
      e.preventDefault(); sigue();
    } else if (["arrowleft", "arrowup", "pageup", "backspace"].includes(k)) { e.preventDefault(); vuelve(); }
    else if (k === "home") ir(0);
    else if (k === "end") ir(laminas.length - 1);
  });
  ajustar(); deHash();
})();
