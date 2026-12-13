// Portafolio por capítulos, al estilo "scrollytelling":
// cada capítulo tiene un ACTO alto (unos 240vh) con una escena PEGADA (sticky, 100svh): una pintura de dominio público.
// Mientras bajas por el acto, la escena queda fija y el avance del scroll (--p, de 0 a 1) acerca la pintura en dos capas
// (fondo y un recorte del centro de interés que crece más rápido: profundidad) y muestra el título.
// En el último tramo sube una HOJA de papel con borde rasgado que tapa la pintura y trae los proyectos.
// Los datos salen de proyectos.js (PERFIL, HABILIDADES, PROYECTOS, SOBRE_MI, TECNOLOGIAS, ICONOS). Aquí solo van textos de capítulo y pinturas.
(() => {
  const CAPITULOS = [
    { id: "inicio", nombre: "Inicio", num: "I", arte: "arte/inicio-atenas.jpg", foco: [50, 44],
      cedula: "Rafael, <i>La escuela de Atenas</i>, 1509–1511. Palacio Apostólico, Vaticano." },
    { id: "movil", cat: "Móvil", nombre: "Móvil", num: "II", arte: "arte/movil-carta.jpg", foco: [46, 44],
      frase: "Mensajes que caben en una mano.", cedula: "Johannes Vermeer, <i>Mujer de azul leyendo una carta</i>, h. 1663. Rijksmuseum, Ámsterdam." },
    { id: "web", cat: "Web", nombre: "Web", num: "III", arte: "arte/web-babel.jpg", foco: [52, 40],
      frase: "Construir hacia arriba, piso por piso.", cedula: "Pieter Bruegel el Viejo, <i>La torre de Babel</i>, 1563. Kunsthistorisches Museum, Viena." },
    { id: "juegos", cat: "Juegos y 3D", nombre: "Videojuegos", num: "IV", arte: "arte/juegos-ninos.jpg", foco: [50, 52],
      frase: "Todo empieza como un juego.", cedula: "Pieter Bruegel el Viejo, <i>Juegos de niños</i>, 1560. Kunsthistorisches Museum, Viena." },
    { id: "hacking", cat: "Ciberseguridad", nombre: "Hacking", num: "V", arte: "arte/hacking-anatomia.jpg", foco: [58, 60],
      frase: "Abrir el sistema para entender cómo protegerlo.", cedula: "Rembrandt, <i>La lección de anatomía del Dr. Nicolaes Tulp</i>, 1632. Mauritshuis, La Haya." },
    { id: "sobre-mi", nombre: "Sobre mí", num: "VI", arte: "arte/sobre-caminante.jpg", foco: [50, 36], sobre: true,
      cedula: "Caspar David Friedrich, <i>El caminante sobre el mar de nubes</i>, h. 1818. Kunsthalle de Hamburgo." }
  ];
  const root = document.documentElement, main = document.getElementById("capitulos");
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const html = (t, c, h) => { const e = el(t, c); e.innerHTML = h; return e; };

  document.getElementById("marca").textContent = PERFIL.corto;
  const indice = document.getElementById("indice");
  CAPITULOS.forEach(c => { const a = el("a"); a.href = "#" + c.id; a.dataset.id = c.id; a.append(el("span", "n", c.num), c.nombre); indice.append(a); });

  // ---------- piezas ----------
  function sellos(ts) {
    const d = el("ul", "sellos");
    ts.forEach(t => { const li = el("li"); if (typeof ICONOS !== "undefined" && ICONOS[t]) { const im = el("img"); im.src = ICONOS[t]; im.alt = ""; im.loading = "lazy"; li.append(im); } li.append(t); d.append(li); });
    return d;
  }
  function enlaces(pares) {
    pares = pares.filter(([u]) => u); if (!pares.length) return null;
    const d = el("p", "enlaces");
    pares.forEach(([u, t]) => { const a = el("a", null, t + " →"); a.href = u; if (!u.startsWith("mailto:")) { a.target = "_blank"; a.rel = "noopener"; } d.append(a); });
    return d;
  }
  function medio(p) {
    const f = el("figure", "medio" + (p.categoria === "Móvil" ? " vertical" : "")), src = p.video3d || p.video;
    if (src) {
      const v = el("video"); v.muted = true; v.loop = true; v.playsInline = true; v.controls = true; v.preload = "metadata"; v.dataset.src = src;
      v.setAttribute("aria-label", "Video de " + p.titulo);
      v.addEventListener("loadedmetadata", () => f.classList.toggle("vertical", v.videoHeight > v.videoWidth), { once: true });
      f.append(v); videos.push(v);
    } else f.append(el("figcaption", "sin-video", p.modelos ? "Modelos 3D: míralos en el repositorio" : "Video en camino"));
    return f;
  }
  function proyecto(p, i) {
    const art = el("article", "proyecto aparece"), txt = el("div", "p-texto"), vis = el("div", "p-visual");
    txt.append(el("p", "folio", String(i + 1).padStart(2, "0") + " · Proyecto"), el("h3", null, p.titulo), el("p", "lectura", p.descripcion));
    const en = enlaces([[p.repo, "Código"], [p.demo, "Demo"]]); if (en) txt.append(en);
    vis.append(medio(p), el("p", "rotulo", "Construido con"), sellos(p.tecnologias));
    art.append(txt, vis); return art;
  }
  function hojaSeccion(c) {
    const h = el("div", "hoja"), ps = PROYECTOS.filter(p => p.categoria === c.cat);
    const cab = el("header", "hoja-cab aparece");
    cab.append(el("p", "folio", "Capítulo " + c.num), el("h2", null, c.nombre), el("p", "entrada", c.frase));
    const hab = HABILIDADES[c.cat]; if (hab) cab.append(el("p", "rotulo", "Con qué trabajo"), sellos(hab));
    h.append(cab); ps.forEach((p, i) => h.append(proyecto(p, i)));
    return h;
  }
  function hojaInicio(c) {
    const h = el("div", "hoja hoja-inicio"), a = el("div", "aparece"), b = el("div", "aparece");
    a.append(el("p", "folio", "Presentación"), el("p", "entrada grande", PERFIL.bio));
    const en = enlaces(PERFIL.links.map(l => [l.url, l.texto])); if (en) a.append(en);
    b.append(el("p", "rotulo", "Disponibilidad")); const ul = el("ul", "lista"); PERFIL.disponibilidad.forEach(t => ul.append(el("li", null, t))); b.append(ul);
    b.append(el("p", "rotulo", "Índice")); const ol = el("ol", "toc");
    CAPITULOS.slice(1).forEach(k => { const li = el("li"), x = el("a"); x.href = "#" + k.id; x.append(el("span", "n", k.num), k.nombre); li.append(x); ol.append(li); }); b.append(ol);
    const g = el("div", "dos"); g.append(a, b); h.append(g); return h;
  }
  function hojaSobre(c) {
    const h = el("div", "hoja"), cab = el("header", "hoja-cab aparece");
    cab.append(el("p", "folio", "Capítulo " + c.num), el("h2", null, c.nombre), el("p", "entrada", typeof SOBRE_MI !== "undefined" ? SOBRE_MI : PERFIL.bio), html("blockquote", "lema", "“" + PERFIL.lema + "”"));
    const g = el("div", "dos aparece"), a = el("div"), b = el("div");
    const lista = (t, items) => { a.append(el("p", "rotulo", t)); const ul = el("ul", "lista"); items.forEach(x => ul.append(el("li", null, x))); a.append(ul); };
    lista("Formación", PERFIL.educacion.map(e => `${e.titulo} · ${e.lugar}, ${e.periodo}`));
    lista("Certificaciones", PERFIL.certificaciones);
    a.append(el("p", "rotulo", "Habilidades blandas"), sellos(PERFIL.blandas));
    (typeof TECNOLOGIAS !== "undefined" ? TECNOLOGIAS : []).forEach(t => b.append(el("p", "rotulo", t.grupo), sellos(t.items)));
    g.append(a, b); h.append(cab, g);
    const en = enlaces(PERFIL.links.map(l => [l.url, l.texto])); if (en) { en.classList.add("aparece"); h.append(en); }
    return h;
  }

  // ---------- capítulos ----------
  const videos = [];
  CAPITULOS.forEach((c, k) => {
    const s = el("section", "cap"); s.id = c.id; s.setAttribute("aria-labelledby", "t-" + c.id);
    s.style.setProperty("--fx", c.foco[0] + "%"); s.style.setProperty("--fy", c.foco[1] + "%");
    const acto = el("div", "acto"), peg = el("div", "pegado"), esc = el("div", "escena");
    const fondo = el("img", "capa fondo"), frente = el("img", "capa frente");
    fondo.src = frente.src = c.arte; fondo.alt = ""; frente.alt = ""; fondo.decoding = frente.decoding = "async"; if (k) fondo.loading = frente.loading = "lazy";
    esc.append(fondo, frente);
    const tit = el("div", "titular");
    tit.append(el("p", "folio", "Lám. " + c.num + " · " + (k ? "Capítulo " + c.num : "Portafolio")));
    const h = el(k ? "h2" : "h1", null, k ? c.nombre : PERFIL.corto); h.id = "t-" + c.id; tit.append(h);
    tit.append(el("p", "frase", k ? (c.frase || PERFIL.lema) : PERFIL.clase));
    peg.append(esc, el("div", "velo"), tit, html("p", "cedula", c.cedula + " <span>Dominio público, vía Wikimedia Commons.</span>"));
    if (!k) peg.append(el("p", "pista", "Desliza para entrar"));
    acto.append(peg); s.append(acto, c.sobre ? hojaSobre(c) : k ? hojaSeccion(c) : hojaInicio(c));
    main.append(s);
  });
  const pie = document.getElementById("pie");
  pie.append(el("span", null, "© " + new Date().getFullYear() + " " + PERFIL.nombre), html("span", null, "Pinturas: dominio público, vía Wikimedia Commons."), html("a", null, "Volver arriba ↑"));
  pie.lastChild.href = "#inicio";

  // ---------- avance del scroll ----------
  const caps = [...document.querySelectorAll(".cap")], barra = document.getElementById("avance"), links = [...indice.children];
  let pend = false;
  function medir() {
    pend = false;
    const vh = innerHeight, y = scrollY, calma = root.classList.contains("calma");
    let activo = 0;
    caps.forEach((s, i) => {
      const a = s.firstChild, r = a.getBoundingClientRect(), largo = a.offsetHeight - vh;
      const p = calma ? .3 : Math.min(1, Math.max(0, -r.top / Math.max(largo, 1)));
      s.style.setProperty("--p", p.toFixed(4));
      if (s.getBoundingClientRect().top <= vh * .4) activo = i;
    });
    links.forEach((l, i) => l.toggleAttribute("aria-current", i === activo));
    const tot = document.documentElement.scrollHeight - vh; barra.style.transform = `scaleX(${tot > 0 ? y / tot : 0})`;
  }
  const pedir = () => { if (!pend) { pend = true; requestAnimationFrame(medir); } };
  addEventListener("scroll", pedir, { passive: true }); addEventListener("resize", pedir); medir();

  // ---------- pausar movimiento ----------
  const pausa = document.getElementById("pausa");
  const pintarPausa = () => { const on = root.classList.contains("calma"); pausa.setAttribute("aria-pressed", String(on)); pausa.textContent = on ? "Activar movimiento" : "Pausar movimiento"; };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) root.classList.add("calma");
  pausa.onclick = () => { root.classList.toggle("calma"); try { localStorage.setItem("pf-calma", root.classList.contains("calma") ? "1" : "0"); } catch {} pintarPausa(); medir(); };
  pintarPausa();

  // ---------- aparecer al entrar, y videos solo cuando se ven ----------
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" });
    document.querySelectorAll(".aparece").forEach(n => io.observe(n));
    const iv = new IntersectionObserver(es => es.forEach(e => { const v = e.target;
      if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; if (!root.classList.contains("calma")) v.play().catch(() => {}); } else v.pause(); }), { threshold: .35 });
    videos.forEach(v => iv.observe(v));
  } else { document.querySelectorAll(".aparece").forEach(n => n.classList.add("visto")); videos.forEach(v => v.src = v.dataset.src); }
})();