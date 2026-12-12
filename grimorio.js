// Grimorio: el portafolio es un libro. Reemplaza a la escalera (la versión anterior sigue en escalera.html).
// Intro, por fases (clases en <body>):
//   f1 el grimorio sube · f2 el trébol pasa de 2 a 4 hojas · f3 el borde se enciende con aura roja
//   f4 la tapa se abre de golpe y pasan las hojas · f5 se escribe la página (izquierda: sección, derecha: proyecto).
// Los textos salen de proyectos.js (PERFIL, HABILIDADES, PROYECTOS, SOBRE_MI, ICONOS). Aquí solo cambias orden, velocidad y tiempos.
// Teclado: ← → proyecto (al final pasa al capítulo siguiente) · 1-5 capítulo · Esc salta la intro. Móvil: desliza a los lados.
(() => {
  const CAPITULOS = [
    { cat: "Móvil", nombre: "Móvil", num: "I" },
    { cat: "Web", nombre: "Web", num: "II" },
    { cat: "Juegos y 3D", nombre: "Videojuegos", num: "III" },
    { cat: "Ciberseguridad", nombre: "Hacking", num: "IV" },
    { sobre: true, nombre: "Sobre mí", num: "V" }
  ];
  const LETRAS_SEG = 170;                                            // letras por segundo al escribir
  const FASES = { f1: 60, f2: 1500, espera: 3000 };                // ms desde que carga: sube, brota el trébol y espera el toque
  const ABRIR = { f3: 0, f4: 800, f5: 2150 };                       // ms desde que tocas el grimorio: aura, se abre, página
  const HOJAS_INTRO = 7, HOJAS_PASO = 3;                             // hojas que pasan al abrir / al cambiar de página
  const CLAVE = "grimorio-visto";
  const ESPERA_3D = 4000;                                            // ms máximos esperando el modelo 3D                                    // la intro sale una vez por visita (sessionStorage)

  const $ = s => document.querySelector(s);
  const body = document.body, izq = $("#izq"), der = $("#der"), paginas = $("#paginas"), vuelo = $("#vuelo"), nav = $("#marcadores");
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const timers = [];
  let cap = 0, idx = 0, abierto = false, trabajo = null, cambio = 0;

  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const tinta = (tag, cls, txt) => { const e = el(tag, cls, txt); e.dataset.escribe = ""; return e; };  // este texto se escribe letra por letra
  const lista = c => c.sobre ? [null] : PROYECTOS.filter(p => p.categoria === c.cat);

  $("#tapa-nombre").textContent = PERFIL.corto;
  $("#marca").textContent = PERFIL.corto + " · Grimorio";
  for (let i = 0; i < HOJAS_INTRO; i++) { const h = el("div", "hv"); h.style.setProperty("--i", i); vuelo.append(h); }
  const chispas = $("#chispas");
  for (let i = 0; i < 40; i++) {
    const s = el("i", "chispa"), a = Math.random() * Math.PI * 2;
    s.style.left = 50 + Math.cos(a) * Math.random() * 18 + "%";
    s.style.top = 52 + Math.sin(a) * Math.random() * 30 + "%";
    s.style.setProperty("--dx", Math.cos(a) * (80 + Math.random() * 220) + "px");
    s.style.setProperty("--dy", Math.sin(a) * (80 + Math.random() * 200) - 120 + "px");
    s.style.setProperty("--t", .8 + Math.random() * 1.2 + "s");
    s.style.setProperty("--dl", -Math.random() * 2 + "s");
    chispas.append(s);
  }
  CAPITULOS.forEach((c, k) => {
    const b = el("button"); b.type = "button"; b.append(el("b", null, c.num), c.nombre);
    b.onclick = () => irCapitulo(k); nav.append(b);
  });

  // ---------- Piezas de las páginas ----------
  function sellos(ts) {
    const d = el("div", "sellos");
    ts.forEach((t, k) => {
      const s = el("span", "sello"); s.style.setProperty("--i", k); s.style.setProperty("--r", (k * 37 % 7) - 3 + "deg");
      if (typeof ICONOS !== "undefined" && ICONOS[t]) { const im = el("img"); im.src = ICONOS[t]; im.alt = ""; s.append(im); }
      s.append(t); d.append(s);
    });
    return d;
  }
  function enlaces(pares) {
    pares = pares.filter(([u]) => u); if (!pares.length) return null;
    const d = el("div", "enlaces");
    pares.forEach(([u, t]) => { const a = el("a", null, t + " ↗"); a.href = u; if (!u.startsWith("mailto:")) { a.target = "_blank"; a.rel = "noopener"; } d.append(a); });
    return d;
  }
  function medio(p) {
    const m = el("div", "medio"), src = p.video3d || p.video;
    if (src) {
      const v = el("video"); v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true; v.controls = true; v.preload = "metadata";
      v.src = src; v.setAttribute("aria-label", "Video de " + p.titulo); m.append(v);
    } else m.append(el("span", "sin-video", p.modelos ? "Modelos 3D · mira el repositorio" : "Pronto habrá video"));
    return m;
  }
  function flechas(i, n) {
    const d = el("div", "flechas"), a = el("button", null, "‹"), b = el("button", null, "›");
    a.type = b.type = "button"; a.disabled = i === 0; b.disabled = i === n - 1;
    a.setAttribute("aria-label", "Proyecto anterior"); b.setAttribute("aria-label", "Proyecto siguiente");
    a.onclick = () => irProyecto(i - 1); b.onclick = () => irProyecto(i + 1);
    d.append(a, el("span", null, `${i + 1} / ${n}`), b);
    return d;
  }
  function izqSeccion(c, ps) {
    const f = document.createDocumentFragment(), ul = el("ul", "hechizos"), ol = el("ol", "misiones");
    (HABILIDADES[c.cat] || []).forEach(h => ul.append(tinta("li", null, h)));
    ps.forEach((p, i) => { const li = el("li"), b = el("button", i === idx ? "activa" : null, p.titulo); b.type = "button"; b.onclick = () => irProyecto(i); li.append(b); ol.append(li); });
    f.append(el("p", "cap", "Capítulo " + c.num), tinta("h2", "titulo", c.nombre), el("h4", "sub", "Hechizos"), ul, el("h4", "sub", "Misiones"), ol);
    return f;
  }
  function derProyecto(p, i, n) {
    const f = document.createDocumentFragment();
    f.append(el("p", "cap", n > 1 ? `Misión ${i + 1} de ${n}` : "Misión"), tinta("h3", "titulo-p", p.titulo), medio(p),
      tinta("p", "texto", p.descripcion), el("h4", "sub", "Forjado con"), sellos(p.tecnologias));
    const en = enlaces([[p.repo, "Ver código"], [p.demo, "Ver demo"]]); if (en) f.append(en);
    if (n > 1) f.append(flechas(i, n));
    return f;
  }
  function izqSobre(c) {
    const f = document.createDocumentFragment();
    f.append(el("p", "cap", "Capítulo " + c.num), tinta("h2", "titulo", c.nombre), tinta("h3", "nombre-p", PERFIL.nombre), el("p", "clase", PERFIL.clase),
      tinta("p", "texto", typeof SOBRE_MI !== "undefined" ? SOBRE_MI : PERFIL.bio), tinta("p", "lema", `“${PERFIL.lema}”`));
    const en = enlaces(PERFIL.links.map(l => [l.url, l.texto])); if (en) f.append(en);
    return f;
  }
  function derSobre() {
    const f = document.createDocumentFragment(), bloque = (titulo, items) => { const ul = el("ul", "lineas"); items.forEach(t => ul.append(tinta("li", null, t))); f.append(el("h4", "sub", titulo), ul); };
    bloque("Formación", PERFIL.educacion.map(e => `${e.titulo} · ${e.lugar}, ${e.periodo}`));
    bloque("Disponibilidad", PERFIL.disponibilidad);
    bloque("Certificaciones", PERFIL.certificaciones);
    f.append(el("h4", "sub", "Habilidades blandas"), sellos(PERFIL.blandas), el("h4", "sub", "Herramientas"), sellos(PERFIL.herramientas));
    f.firstChild.style.marginTop = "0";
    return f;
  }

  // ---------- Pintar y escribir ----------
  function pintar(soloDer) {
    const c = CAPITULOS[cap], ps = lista(c);
    der.querySelectorAll("video").forEach(v => v.pause());
    if (soloDer) izq.querySelectorAll(".misiones button").forEach((b, i) => b.classList.toggle("activa", i === idx));
    else izq.replaceChildren(c.sobre ? izqSobre(c) : izqSeccion(c, ps));
    der.replaceChildren(c.sobre ? derSobre() : derProyecto(ps[idx], idx, ps.length));
    [...nav.children].forEach((b, k) => k === cap ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
    der.parentNode.scrollTop = 0;
    if (soloDer) { if (paginas.scrollTop > der.parentNode.offsetTop) paginas.scrollTop = der.parentNode.offsetTop; }
    else { izq.parentNode.scrollTop = 0; paginas.scrollTop = 0; }
    escribir(soloDer ? [der] : [izq, der]);
  }
  function escribir(raices) {
    if (trabajo) trabajo.parar = true;
    raices.forEach(r => r.classList.remove("listo"));
    const fin = () => { raices.forEach(r => r.classList.add("listo")); trabajo = null; };
    const nodos = raices.flatMap(r => [...r.querySelectorAll("[data-escribe]")]);
    if (quieto || !nodos.length) return fin();
    const items = nodos.map(n => { const txt = n.textContent, a = el("span"), b = el("span", "oculta", txt); n.replaceChildren(a, b); return { a, b, txt, k: 0 }; });
    const t = trabajo = { parar: false, forzar: false }, t0 = performance.now();
    const paso = ahora => {
      if (t.parar) return;
      let resto = t.forzar ? Infinity : Math.floor((ahora - t0) * LETRAS_SEG / 1000), activo = null;
      for (const it of items) {
        const k = Math.min(it.txt.length, Math.max(0, resto)); resto -= it.txt.length;
        if (k !== it.k) { it.k = k; it.a.textContent = it.txt.slice(0, k); it.b.textContent = it.txt.slice(k); }
        if (!activo && k < it.txt.length) activo = it;
      }
      items.forEach(it => it.a.classList.toggle("pluma", it === activo));
      if (activo) requestAnimationFrame(paso); else fin();
    };
    requestAnimationFrame(paso);
  }
  // Clic en una página: termina de escribir de golpe.
  paginas.addEventListener("click", e => { if (trabajo && !e.target.closest("a,button,video")) trabajo.forzar = true; });

  // ---------- Navegación ----------
  function hojear(dir, n, retraso = 0) {
    vuelo.className = "vuelo " + (dir > 0 ? "adelante" : "atras");
    vuelo.style.setProperty("--d", retraso + "s");
    [...vuelo.children].forEach((h, k) => h.hidden = k >= n);
    void vuelo.offsetWidth; vuelo.classList.add("go");
  }
  function mostrar(c, i, dir) {
    if (!abierto || (c === cap && i === idx)) return;
    const soloDer = c === cap, id = ++cambio, ir = () => { if (id !== cambio) return; cap = c; idx = i; pintar(soloDer); };
    if (quieto) return ir();
    hojear(dir, HOJAS_PASO); setTimeout(ir, 230);
  }
  const irCapitulo = k => mostrar(k, 0, k > cap ? 1 : -1);
  const irProyecto = i => mostrar(cap, i, i > idx ? 1 : -1);
  function paso(dir) {
    const ni = idx + dir;
    if (ni >= 0 && ni < lista(CAPITULOS[cap]).length) return irProyecto(ni);
    const nc = cap + dir; if (nc < 0 || nc >= CAPITULOS.length) return;
    mostrar(nc, dir > 0 ? 0 : lista(CAPITULOS[nc]).length - 1, dir);
  }
  addEventListener("keydown", e => {
    if (!abierto) { if (e.key === "Escape") { e.preventDefault(); saltar(); } else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); body.classList.contains("espera") ? tocar() : saltar(); } return; }
    if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest("input,textarea,video")) return;
    if (e.key === "ArrowRight") paso(1);
    else if (e.key === "ArrowLeft") paso(-1);
    else if (/^[1-9]$/.test(e.key) && +e.key <= CAPITULOS.length) irCapitulo(+e.key - 1);
  });
  let x0 = null, y0 = 0;
  paginas.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  paginas.addEventListener("touchend", e => {
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) paso(dx < 0 ? 1 : -1);
  }, { passive: true });

  // ---------- Intro ----------
  const visto = () => { try { return sessionStorage.getItem(CLAVE) === "1"; } catch { return false; } };
  function abrir() {
    body.classList.add("f5"); abierto = true; pintar();
    try { sessionStorage.setItem(CLAVE, "1"); } catch {}
  }
  function saltar() {
    timers.forEach(clearTimeout);
    body.classList.add("sin-intro", "f1", "f2", "espera", "f3", "f4");
    vuelo.className = "vuelo";
    if (!abierto) abrir();
  }
  $("#saltar").onclick = saltar;
  // Tocar el grimorio (después de que brota el trébol) lanza el aura y la apertura.
  let abriendo = false;
  function tocar() {
    if (abriendo || abierto || !body.classList.contains("espera")) return;
    abriendo = true;
    timers.push(setTimeout(() => body.classList.add("f3"), ABRIR.f3));
    timers.push(setTimeout(() => { body.classList.add("f4"); hojear(1, HOJAS_INTRO, .26); }, ABRIR.f4));
    timers.push(setTimeout(abrir, ABRIR.f5));
  }
  const sobreLibro = (x, y) => {
    if (typeof window.tocaGrimorio === "function") return window.tocaGrimorio(x, y);
    const r = $("#libro").getBoundingClientRect(); return x >= r.left + r.width / 2 && x <= r.right && y >= r.top && y <= r.bottom;   // libro CSS: la tapa es la mitad derecha
  };
  addEventListener("click", e => { if (!abierto && !e.target.closest("button,a") && sobreLibro(e.clientX, e.clientY)) tocar(); });
  if (quieto || visto()) saltar();
  else {
    // Espera al libro 3D (grimorio3d.js avisa con el evento "grimorio3d"); si tarda más de ESPERA_3D ms, empieza con el libro CSS.
    let empezo = false;
    const empezar = () => {
      if (empezo || abierto) return; empezo = true;
      ["f1", "f2", "espera"].forEach(f => timers.push(setTimeout(() => body.classList.add(f), FASES[f])));
    };
    addEventListener("grimorio3d", empezar, { once: true });
    timers.push(setTimeout(empezar, ESPERA_3D));
  }
})();