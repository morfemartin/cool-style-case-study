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
