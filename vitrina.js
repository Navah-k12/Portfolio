// Portafolio vitrina: letras de cubos en 3D, teléfono y pantalla 3D con los videos.
// Dos lienzos: uno pixeleado para las letras y uno nítido para los teléfonos y monitores.
// Los textos y proyectos se editan en proyectos.js.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

/* ===== Ajustes ===== */
const PIXEL = 2;                 // pixeleado de las letras de cubos (1 = nítido, 3 = muy pixeleado). Los videos siempre se ven nítidos.
const CUBO = .98, FONDO = 3.2;   // grosor de los cubos de las letras: tamaño (1 = sin separación) y profundidad
const LETRA = 0xeceae3, ACENTO = 0xff5a1f;   // color de las letras de cubos y del brillo
const SECCIONES = [
  { id: "movil", nombre: "MÓVIL", categoria: "Móvil", frase: "Apps que caben en una mano." },
  { id: "web", nombre: "WEB", categoria: "Web", frase: "Construir hacia arriba, piso por piso." },
  { id: "juegos", nombre: "JUEGOS", categoria: "Juegos y 3D", frase: "Todo empieza como un juego." },
  { id: "hacking", nombre: "HACKING", categoria: "Ciberseguridad", frase: "Bloqueado, aprendiendo.",
    // bloqueado: la sección muestra un nivel bloqueado en vez de los proyectos. Bórralo para volver a mostrar CRUD Blindado.
    bloqueado: { titulo: "Bloqueado", descripcion: "Aprendiendo. Esta parte se desbloquea cuando suba mis proyectos de ciberseguridad." } }
];
const MONSTRUOS = ["modelos/monster_1.glb", "modelos/monster_2.glb", "modelos/monster_3.glb", "modelos/monster_4.glb"];
const TERMINAL = [
  "$ npm run start:dev",
  "[Nest] API lista en http://localhost:3000",
  "",
  "$ curl -X POST /productos \\",
  "   -d '{\"nombre\":\"x'); DROP TABLE--\"}'",
  "",
  "> consulta parametrizada",
  "  INSERT INTO productos (nombre) VALUES ($1)",
  "  ok: se guarda como texto, la tabla sigue ahi",
  "",
  "$ curl -X POST /productos -d '{\"admin\":true}'",
  "  400: property admin should not exist",
  "",
  "$ _"
];

const raiz = document.documentElement;
const quieto = () => raiz.classList.contains("calma") || matchMedia("(prefers-reduced-motion: reduce)").matches;
const pad = n => String(n).padStart(2, "0");
function el(tag, cls, txt) { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
function enlace(txt, url, cls = "btn") { const a = el("a", cls, txt); a.href = url; if (!url.startsWith("mailto:")) { a.target = "_blank"; a.rel = "noopener"; } return a; }
function boton(txt, fn) { const b = el("button", "btn", txt); b.type = "button"; b.addEventListener("click", fn); return b; }
function chips(lista) {
  const ul = el("ul", "tecs");
  lista.forEach(t => { const li = el("li"); if (ICONOS[t]) { const i = el("img"); i.src = ICONOS[t]; i.alt = ""; i.loading = "lazy"; li.append(i); } li.append(t); ul.append(li); });
  return ul;
}
function titulo3d(tag, texto, voxel) {
  const d = el("div", "titulo3d"); d.dataset.voxel = voxel; d.append(el(tag, null, texto)); return d;
}

/* ===== Contenido (funciona aunque no haya 3D) ===== */
const visor = document.getElementById("visor"), visorVideo = document.getElementById("visor-video");
function abrirVisor(src, titulo) { visorVideo.src = src; visor.setAttribute("aria-label", "Video de " + titulo); visor.showModal(); visorVideo.play().catch(() => {}); }
visor.addEventListener("close", () => { visorVideo.pause(); visorVideo.removeAttribute("src"); visorVideo.load(); });
document.getElementById("visor-cerrar").addEventListener("click", () => visor.close());

function tipoDe(p) {
  if (p.bloqueado) return "bloqueado";
  if (p.modelos) return "monstruo";
  if (p.categoria === "Móvil") return "telefono";
  if (!p.video && p.categoria === "Ciberseguridad") return "terminal";
  return "pantalla";
}

function cargar(v) { if (v.tagName === "VIDEO" && !v.src && v.dataset.src) { v.preload = "auto"; v.src = v.dataset.src; v.load(); } }

// Una sola parte por sección: los botones cambian el proyecto que se ve en el mismo modelo 3D.
function bloqueProyectos(sec, lista) {
  const art = el("article", "proyecto"), lado = el("div", "lado"), info = el("div", "info");
  info.setAttribute("aria-live", "polite");
  const selector = el("div", "selector");
  selector.setAttribute("role", "group"); selector.setAttribute("aria-label", "Elegir proyecto de " + sec.nombre.toLowerCase());
  const fig = el("figure", "vista"), lienzo = el("div", "lienzo"), ctr = el("div", "controles"), tecs = el("div", "tecs-caja");

  const medios = lista.map(p => {
    const tipo = tipoDe(p); let m;
    if (p.video) {
      m = document.createElement("video");
      m.muted = true; m.loop = true; m.playsInline = true; m.preload = "none"; m.dataset.src = p.video3d || p.video;
      m.setAttribute("aria-label", "Video de " + p.titulo);
    } else if (tipo === "terminal") m = el("pre", "terminal-texto", TERMINAL.join("\n"));
    else m = el("p", "aviso", tipo === "monstruo" ? "Modelos 3D" : tipo === "bloqueado" ? "Bloqueado · aprendiendo" : "Sin video");
    m.classList.add("medio"); lienzo.append(m); return m;
  });

  const bPausa = boton("Pausa", () => { fig.dataset.pausado = fig.dataset.pausado === "1" ? "0" : "1"; reproducir(); });
  const bGrande = boton("Ver en grande", () => { const p = lista[+fig.dataset.activo]; abrirVisor(p.video, p.titulo); });
  const bOtro = boton("Otro monstruo", () => fig.dispatchEvent(new Event("siguiente")));
  ctr.append(bPausa, bGrande, bOtro);
  if (quieto()) fig.dataset.pausado = "1";
  fig.append(lienzo, ctr, tecs);

  const botones = lista.map((p, i) => {
    const b = boton("", () => activar(i)); b.classList.add("opcion");
    b.append(el("b", null, pad(i + 1)), p.titulo); selector.append(b); return b;
  });

  function reproducir() {
    const i = +fig.dataset.activo, pausado = fig.dataset.pausado === "1", visible = fig.dataset.visible === "1";
    bPausa.textContent = pausado ? "Play" : "Pausa";
    if (visible) medios.forEach(cargar);   // precarga los videos de la sección para que el cambio sea inmediato
    medios.forEach((m, k) => {
      if (m.tagName !== "VIDEO") return;
      if (k === i && visible && !pausado) m.play().catch(() => {});
      else m.pause();
    });
  }
  function pintar(i) {
    const p = lista[i], tipo = tipoDe(p);
    const enl = el("div", "enlaces");
    if (p.repo) enl.append(enlace("Código ↗", p.repo));
    if (p.demo) enl.append(enlace("Jugar ↗", p.demo, "btn lleno"));
    info.replaceChildren(el("p", "etiqueta", p.bloqueado ? `${sec.nombre} · nivel bloqueado` : `${sec.nombre} · ${pad(i + 1)}/${pad(lista.length)}`), el("h3", null, p.titulo), el("p", "desc", p.descripcion), ...(enl.children.length ? [enl] : []));
    bPausa.hidden = bGrande.hidden = !p.video; bOtro.hidden = tipo !== "monstruo";
    tecs.replaceChildren(...(p.tecnologias?.length ? [chips(p.tecnologias)] : []));
  }
  let turno = 0;
  function activar(i, primera) {
    if (!primera && i === +fig.dataset.activo) return;
    fig.dataset.activo = i; fig.dataset.tipo = tipoDe(lista[i]);
    botones.forEach((b, k) => b.setAttribute("aria-pressed", k === i));
    medios.forEach((m, k) => m.classList.toggle("activo", k === i));
    reproducir();
    fig.dispatchEvent(new CustomEvent("cambio", { detail: i }));
    const mio = ++turno;
    if (primera || quieto()) return pintar(i);
    art.classList.add("cambiando");   // el texto se desvanece, cambia y vuelve a aparecer
    setTimeout(() => { if (mio !== turno) return; pintar(i); art.classList.remove("cambiando"); }, 260);
  }
  fig.lista = lista; fig.medios = medios; fig.reproducir = reproducir;
  activar(0, true);

  if (lista.length > 1) lado.append(selector);
  lado.append(info);
  art.append(lado, fig);
  return art;
}

function cabecera(num, nombre, frase, voxel, tag = "h2") {
  const h = el("header", "seccion-cab");
  h.append(el("p", "num", `${pad(num)} / 06`), titulo3d(tag, nombre, voxel || nombre), el("p", "frase", frase));
  return h;
}

function construir() {
  const main = document.getElementById("contenido");
  const portada = el("section", "portada"); portada.id = "inicio";
  const lema = el("p", "lema"), lemaTxt = el("span"); lemaTxt.setAttribute("aria-hidden", "true");
  lema.append(el("span", "sr", PERFIL.lema), lemaTxt, el("i", "cursor"));
  const bajar = el("a", "bajar", "Baja"); bajar.href = "#movil";
  portada.append(el("p", "saludo", "Hola, soy"), titulo3d("h1", PERFIL.nombre, "BRYAN\nNAVARRETE"), lema, el("p", "clase", PERFIL.clase), bajar);
  main.append(portada);

  const ORDEN = ["movil", "web", "juegos", "sobre", "hacking"];   // orden de las partes (después de Inicio)
  const partes = {};
  SECCIONES.forEach(s => {
    const sec = el("section", "seccion"); sec.id = s.id;
    sec.append(cabecera(ORDEN.indexOf(s.id) + 2, s.nombre, s.frase));
    const lista = s.bloqueado ? [{ ...s.bloqueado, categoria: s.categoria, bloqueado: true, tecnologias: HABILIDADES[s.categoria] || [] }] : PROYECTOS.filter(p => p.categoria === s.categoria);
    if (lista.length) sec.append(bloqueProyectos(s, lista));
    partes[s.id] = sec;
  });

  // Sobre mí
  const sobre = el("section", "seccion"); sobre.id = "sobre";
  sobre.append(cabecera(ORDEN.indexOf("sobre") + 2, "Sobre mí", "Quién está detrás.", "SOBRE MÍ"));
  const grid = el("div", "sobre"), foto = el("figure", "foto");
  if (PERFIL.foto) { const im = el("img"); im.src = PERFIL.foto; im.alt = "Foto de " + PERFIL.corto; foto.append(im); }
  else { foto.setAttribute("aria-label", "Foto pendiente"); foto.innerHTML = "<div><b>:)</b>Foto<br>pendiente</div>"; }
  const tx = el("div", "sobre-texto");
  tx.append(el("p", null, typeof SOBRE_MI !== "undefined" ? SOBRE_MI : PERFIL.bio), el("blockquote", "lema-cita", "“" + PERFIL.lema + "”"));
  const datos = el("div", "datos");
  const bloque = (t, items) => { const d = el("div"); d.append(el("h3", null, t)); const ul = el("ul"); items.forEach(x => ul.append(x)); d.append(ul); return d; };
  datos.append(
    bloque("Educación", PERFIL.educacion.map(e => { const li = el("li", null, e.titulo); li.append(el("small", null, `${e.lugar} · ${e.periodo}`)); return li; })),
    bloque("Disponibilidad", PERFIL.disponibilidad.map(x => el("li", null, x)))
  );
  const redes = el("div", "redes");
  PERFIL.links.forEach(l => { const a = enlace(l.texto, l.url); if (l.icono) { const i = el("img"); i.src = l.icono; i.alt = ""; a.prepend(i); } redes.append(a); });
  tx.append(datos, redes);
  grid.append(foto, tx); sobre.append(grid);
  // Habilidades y tecnologías: sección propia, antes de Sobre mí; tarjetas numeradas, una por grupo
  const hab = el("div", "habilidades"), grupos = el("div", "grupos");
  hab.append(titulo3d("h2", "Habilidades y tecnologías", "HABILIDADES\nY TECNOLOGÍAS"), grupos);
  hab.classList.add("hab-cab");
  const tarjeta = (n, nombre, nodo, cuenta) => {
    const d = el("div", "grupo"), h = el("h3"), num = el("b", null, pad(n));
    h.append(num, nombre, el("span", "cuenta", String(cuenta)));
    d.append(h, nodo); grupos.append(d);
  };
  TECNOLOGIAS.forEach((g, i) => tarjeta(i + 1, g.grupo, chips(g.items), g.items.length));
  tarjeta(TECNOLOGIAS.length + 1, "Habilidades blandas", chips(PERFIL.blandas), PERFIL.blandas.length);
  partes.sobre = sobre;
  const habSec = el("section", "seccion"); habSec.id = "habilidades"; habSec.append(hab);
  ORDEN.forEach(id => { if (id === "sobre") main.append(habSec); partes[id] && main.append(partes[id]); });

  // índice y pie
  const nav = document.getElementById("indice");
  [["inicio", "Inicio"], ...ORDEN.map(id => { const s = SECCIONES.find(x => x.id === id); return [id, s ? s.nombre.charAt(0) + s.nombre.slice(1).toLowerCase() : "Sobre mí"]; })]
    .forEach(([id, t], i) => { const a = el("a"); a.href = "#" + id; a.append(el("b", null, pad(i + 1)), t); nav.append(a); });
  const pie = document.getElementById("pie");
  pie.append(el("span", null, "© " + new Date().getFullYear() + " " + PERFIL.corto));

  escribirLema(lemaTxt);
}

function escribirLema(span) {
  const t = PERFIL.lema;
  if (quieto()) { span.textContent = t; return; }
  let i = 0; const paso = () => { span.textContent = t.slice(0, ++i); if (i < t.length) setTimeout(paso, 42); };
  setTimeout(paso, 900);
}

function videosAlVerse() {
  const io = new IntersectionObserver(es => es.forEach(e => {
    e.target.dataset.visible = e.isIntersecting ? "1" : "0";
    e.target.reproducir?.();
  }), { rootMargin: "200px 0px" });
  document.querySelectorAll(".vista").forEach(f => io.observe(f));
}

function interfaz() {
  // menú en pantallas chicas
  const cab = document.querySelector(".cab"), menu = document.getElementById("menu");
  const abrirMenu = si => { cab.classList.toggle("abierto", si); menu.setAttribute("aria-expanded", si); menu.textContent = si ? "Cerrar" : "Menú"; };
  menu.addEventListener("click", () => abrirMenu(!cab.classList.contains("abierto")));
  document.getElementById("indice").addEventListener("click", e => { if (e.target.closest("a")) abrirMenu(false); });
  addEventListener("keydown", e => { if (e.key === "Escape" && cab.classList.contains("abierto")) { abrirMenu(false); menu.focus(); } });
  addEventListener("click", e => { if (!cab.contains(e.target)) abrirMenu(false); });  const enlaces = [...document.querySelectorAll("#indice a")];
  const secciones = enlaces.map(a => document.querySelector(a.hash));
  const alMover = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    let activa = 0; secciones.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * .4) activa = i; });
    enlaces.forEach((a, i) => a.setAttribute("aria-current", i === activa));
  };
  addEventListener("scroll", alMover, { passive: true }); alMover();
}
/* ===== Letras de cubos (fuente pixel 5x7; las tildes van encima) ===== */
const G = {
  A: ".###.|#...#|#...#|#####|#...#|#...#|#...#", B: "####.|#...#|#...#|####.|#...#|#...#|####.",
  C: ".###.|#...#|#....|#....|#....|#...#|.###.", D: "####.|#...#|#...#|#...#|#...#|#...#|####.",
  E: "#####|#....|#....|####.|#....|#....|#####", F: "#####|#....|#....|####.|#....|#....|#....",
  G: ".###.|#...#|#....|#.###|#...#|#...#|.###.", H: "#...#|#...#|#...#|#####|#...#|#...#|#...#",
  I: "###|.#.|.#.|.#.|.#.|.#.|###", J: "..###|...#.|...#.|...#.|#..#.|#..#.|.##..",
  K: "#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#", L: "#....|#....|#....|#....|#....|#....|#####",
  M: "#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#", N: "#...#|##..#|##..#|#.#.#|#..##|#..##|#...#",
  O: ".###.|#...#|#...#|#...#|#...#|#...#|.###.", P: "####.|#...#|#...#|####.|#....|#....|#....",
  Q: ".###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#", R: "####.|#...#|#...#|####.|#.#..|#..#.|#...#",
  S: ".####|#....|#....|.###.|....#|....#|####.", T: "#####|..#..|..#..|..#..|..#..|..#..|..#..",
  U: "#...#|#...#|#...#|#...#|#...#|#...#|.###.", V: "#...#|#...#|#...#|#...#|#...#|.#.#.|..#..",
  W: "#...#|#...#|#...#|#.#.#|#.#.#|##.##|#...#", X: "#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#",
  Y: "#...#|#...#|.#.#.|..#..|..#..|..#..|..#..", Z: "#####|....#|...#.|..#..|.#...|#....|#####",
  "0": ".###.|#...#|#..##|#.#.#|##..#|#...#|.###.", "1": ".#.|##.|.#.|.#.|.#.|.#.|###",
  ".": ".|.|.|.|.|.|#", "-": "...|...|...|###|...|...|...", " ": "..|..|..|..|..|..|.."
};
const TILDE = { "Á": ["A", "...#."], "É": ["E", "...#."], "Í": ["I", "..#"], "Ó": ["O", "...#."], "Ú": ["U", "...#."], "Ñ": ["N", ".##.#|#..#."] };
function glifo(ch) {
  if (TILDE[ch]) { const [b, t] = TILDE[ch]; const base = G[b].split("|"); return [...t.split("|"), ".".repeat(base[0].length), ...base]; }
  return (G[ch] || G[" "]).split("|");
}
function voxelizar(texto) {
  const lineas = texto.split("\n"), celdas = [];
  let ancho = 0;
  lineas.forEach((ln, li) => {
    const fila = []; let x = 0;
    for (const ch of ln) {
      const g = glifo(ch), h = g.length;
      g.forEach((row, r) => [...row].forEach((c, k) => { if (c === "#") fila.push([x + k, h - 1 - r]); }));
      x += g[0].length + 1;
    }
    const w = x - 1; ancho = Math.max(ancho, w);
    fila.forEach(([cx, cy]) => celdas.push([cx - w / 2 + .5, cy - li * 11]));
  });
  const centro = -(lineas.length - 1) * 11 / 2 + 3.5;
  celdas.forEach(c => c[1] -= centro);
  return { celdas, ancho, alto: lineas.length * 11 - 2 };
}

/* ===== 3D ===== */
const puntero = { x: 0, y: 0, cx: -1e4, cy: -1e4 };
addEventListener("pointermove", e => { puntero.cx = e.clientX; puntero.cy = e.clientY; puntero.x = e.clientX / innerWidth * 2 - 1; puntero.y = e.clientY / innerHeight * 2 - 1; }, { passive: true });
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
let ANISO = 1;

function luces(scene) {
  scene.add(new THREE.HemisphereLight(0xffffff, 0x1a1a1c, 1.1));
  const d = new THREE.DirectionalLight(0xffffff, 2.6); d.position.set(-3, 4, 6); scene.add(d);
  const r = new THREE.DirectionalLight(0xffffff, .7); r.position.set(5, -2, 3); scene.add(r);
  const borde = new THREE.DirectionalLight(0xffd9c8, 2.2); borde.position.set(3, 2, -5); scene.add(borde);  // contorno para que se vean sobre el fondo oscuro
}

function vistaTexto(elem) {
  const { celdas, ancho, alto } = voxelizar(elem.dataset.voxel);
  const esPortada = !!elem.closest(".portada");
  const scene = new THREE.Scene(); luces(scene);
  const cam = new THREE.PerspectiveCamera(22, 1, 1, 2000);
  const grupo = new THREE.Group(); scene.add(grupo);
  const malla = new THREE.InstancedMesh(new THREE.BoxGeometry(CUBO, CUBO, FONDO), new THREE.MeshLambertMaterial({ color: 0xffffff }), celdas.length);
  malla.frustumCulled = false; grupo.add(malla);
  const cT = new THREE.Color(LETRA), cA = new THREE.Color(ACENTO), c = new THREE.Color();
  const datos = celdas.map(([x, y]) => {
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6));
    return { x, y, sx: x + (Math.random() - .5) * ancho * .9, sy: y + (Math.random() - .5) * 40, sz: lerp(-45, 12, Math.random()), q, d: (x + ancho / 2) / ancho, e: 0 };
  });
  datos.forEach((_, i) => malla.setColorAt(i, cT));
  const t0 = performance.now(), m = new THREE.Matrix4(), pos = new THREE.Vector3(), qq = new THREE.Quaternion(), q0 = new THREE.Quaternion(), esc = new THREE.Vector3();
  const ray = new THREE.Raycaster(), plano = new THREE.Plane(), base = new THREE.Plane(new THREE.Vector3(0, 0, 1), -FONDO / 2), punto = new THREE.Vector3(), ndc = new THREE.Vector2();
  let rx = 0, ry = 0;
  return {
    el: elem, scene, camera: cam,
    update(t, r, H) {
      const q = quieto();
      // tamaño fijo de cubo en pantalla para que todos los títulos se vean parejos
      const unidad = Math.min(r.height / (alto + 3), r.width / (ancho + 4), esPortada ? 999 : r.height / 12);
      const tan = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
      cam.position.set(0, 0, (r.height / unidad / 2) / tan); cam.lookAt(0, 0, 0);
      const p = q ? 1 : esPortada ? clamp((performance.now() - t0 - 250) / 1700) : clamp((H * .95 - r.top) / (H * .5));
      ry = lerp(ry, q ? 0 : puntero.x * .25, .07); rx = lerp(rx, q ? 0 : puntero.y * .16, .07);
      grupo.rotation.set(rx, ry, 0); grupo.updateMatrixWorld();
      let hay = false;
      if (!q && puntero.cx >= r.left && puntero.cx <= r.right && puntero.cy >= r.top && puntero.cy <= r.bottom) {
        ndc.set((puntero.cx - r.left) / r.width * 2 - 1, -(puntero.cy - r.top) / r.height * 2 + 1);
        cam.updateMatrixWorld(); ray.setFromCamera(ndc, cam);
        plano.copy(base).applyMatrix4(grupo.matrixWorld);
        if (ray.ray.intersectPlane(plano, punto)) { grupo.worldToLocal(punto); hay = true; }
      }
      for (let i = 0; i < datos.length; i++) {
        const d = datos[i];
        let e = clamp(p * 1.6 - d.d * .6); e = 1 - Math.pow(1 - e, 3);
        let obj = 0;
        if (hay) { const dx = d.x - punto.x, dy = d.y - punto.y; obj = Math.exp(-(dx * dx + dy * dy) / 7) * 2.4; }
        d.e = lerp(d.e, obj, .16);
        const ola = q ? 0 : Math.sin(t * .0018 + d.x * .35 + d.y * .2) * .18;
        pos.set(lerp(d.sx, d.x, e), lerp(d.sy, d.y, e), lerp(d.sz, 0, e) + d.e + ola);
        qq.slerpQuaternions(d.q, q0, e);
        const s = .15 + .85 * e; esc.set(s, s, s);
        malla.setMatrixAt(i, m.compose(pos, qq, esc));
        malla.setColorAt(i, c.copy(cT).lerp(cA, clamp(d.e / 1.4)));
      }
      malla.instanceMatrix.needsUpdate = true; malla.instanceColor.needsUpdate = true;
    }
  };
}

function rectRedondeado(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ShapeGeometry(s, 8), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - x) / w, (p.getY(i) - y) / h);
  return g;
}
const CUERPO = () => new THREE.MeshStandardMaterial({ color: 0x2b2b2e, roughness: .38, metalness: .45 });
const ALUMINIO = () => new THREE.MeshStandardMaterial({ color: 0xc9c7c0, roughness: .5, metalness: .4 });

function reposo(aspecto, texto) {
  const cv = document.createElement("canvas"); cv.width = 512; cv.height = Math.round(512 / aspecto);
  const x = cv.getContext("2d"); x.fillStyle = "#0f0f0f"; x.fillRect(0, 0, cv.width, cv.height);
  x.fillStyle = "#ff5a1f"; x.fillRect(cv.width / 2 - 28, cv.height / 2 - 60, 56, 12);
  x.fillStyle = "#8a8880"; x.font = "bold 32px monospace"; x.textAlign = "center"; x.fillText(texto, cv.width / 2, cv.height / 2 + 8);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function telefono() {
  const g = new THREE.Group(), W = 1, H = 2.1, D = .11, sw = W - .08, sh = H - .08;
  g.add(new THREE.Mesh(new RoundedBoxGeometry(W, H, D, 4, .13), CUERPO()));
  const pantalla = new THREE.Mesh(rectRedondeado(sw, sh, .1), new THREE.MeshBasicMaterial({ toneMapped: false }));
  pantalla.position.z = D / 2 + .002; g.add(pantalla);
  const isla = new THREE.Mesh(new RoundedBoxGeometry(.26, .07, .01, 2, .03), new THREE.MeshBasicMaterial({ color: 0x050505 }));
  isla.position.set(0, sh / 2 - .08, D / 2 + .006); g.add(isla);
  [[.42, .2, 1], [.15, .12, -1], [-.02, .12, -1]].forEach(([y, h, lado]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(.02, h, .05), CUERPO()); b.position.set(lado * (W / 2 + .005), y, 0); g.add(b); });
  const cam = new THREE.Mesh(new RoundedBoxGeometry(.4, .4, .04, 3, .09), CUERPO()); cam.position.set(-.22, .74, -D / 2 - .015); g.add(cam);
  return { grupo: g, pantalla, aspecto: sw / sh, dims: { w: 1.15, h: 2.25 }, base: -.28 };
}

function monitor() {
  const g = new THREE.Group(), W = 3.2, H = 1.98, D = .1, sw = 3.04, sh = 1.71;
  g.add(new THREE.Mesh(new RoundedBoxGeometry(W, H, D, 3, .05), CUERPO()));
  const pantalla = new THREE.Mesh(rectRedondeado(sw, sh, .02), new THREE.MeshBasicMaterial({ toneMapped: false }));
  pantalla.position.set(0, .05, D / 2 + .002); g.add(pantalla);
  const cuello = new THREE.Mesh(new THREE.BoxGeometry(.32, .75, .07), ALUMINIO()); cuello.position.set(0, -1.25, -.12); g.add(cuello);
  const base = new THREE.Mesh(new RoundedBoxGeometry(1.25, .06, .6, 3, .025), ALUMINIO()); base.position.set(0, -1.62, 0); g.add(base);
  g.position.y = .32;
  return { grupo: g, pantalla, aspecto: sw / sh, dims: { w: 3.35, h: 2.75 }, base: -.22 };
}

// textura nítida del video, recortada para llenar la pantalla sin deformarse
function texturaVideo(video, aspecto, alListo) {
  const tex = new THREE.VideoTexture(video);
  tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter; tex.magFilter = THREE.LinearFilter; tex.anisotropy = ANISO;
  const listo = () => {
    const va = video.videoWidth / video.videoHeight; if (!va) return;
    tex.repeat.set(1, 1); tex.offset.set(0, 0);
    if (va > aspecto) { tex.repeat.x = aspecto / va; tex.offset.x = (1 - tex.repeat.x) / 2; }
    else { tex.repeat.y = va / aspecto; tex.offset.y = (1 - tex.repeat.y) / 2; }
    alListo(tex);
  };
  video.addEventListener("loadeddata", listo);
  if (video.readyState >= 2) queueMicrotask(listo);
  return tex;
}

function texturaTerminal() {
  const cv = document.createElement("canvas"); cv.width = 1280; cv.height = 720;
  const x = cv.getContext("2d"), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = ANISO;
  const total = TERMINAL.join("\n").length; let ultimo = -1, inicio = null;
  function dibujar(n) {
    x.setTransform(2, 0, 0, 2, 0, 0);
    x.fillStyle = "#101010"; x.fillRect(0, 0, 640, 360);
    x.fillStyle = "#2a2a2a"; x.fillRect(0, 0, 640, 26);
    ["#ff5a1f", "#5a5a5a", "#5a5a5a"].forEach((c, i) => { x.fillStyle = c; x.fillRect(14 + i * 18, 8, 10, 10); });
    x.font = "bold 17px monospace"; let resto = n;
    TERMINAL.forEach((ln, i) => {
      if (resto < 0) return; const vis = ln.slice(0, resto); resto -= ln.length + 1;
      x.fillStyle = ln.startsWith("$") ? "#f2f0ea" : ln.includes("400") ? "#ff5a1f" : ln.includes("ok:") ? "#9fd39a" : "#b9b7ae";
      x.fillText(vis, 16, 48 + i * 22.5);
    });
    tex.needsUpdate = true;
  }
  dibujar(0);
  return { tex, update(t, q) {
    if (inicio === null) inicio = t;
    const n = q ? total : Math.floor(((t - inicio) / 28) % (total + 120));
    if (n !== ultimo) { ultimo = n; dibujar(n); }
  } };
}

// pantalla de nivel bloqueado: candado pixel, "BLOQUEADO" y una barra de "aprendiendo" que se llena
function texturaBloqueo() {
  const cv = document.createElement("canvas"); cv.width = 1280; cv.height = 720;
  const x = cv.getContext("2d"), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = ANISO;
  const CANDADO = "..#####..|.##...##.|.#.....#.|.#.....#.|#########|####.####|###...###|####.####|####.####|#########";
  let ultimo = -1;
  function dibujar(n) {
    x.setTransform(2, 0, 0, 2, 0, 0);
    x.fillStyle = "#0f0f10"; x.fillRect(0, 0, 640, 360);
    x.fillStyle = "#ff5a1f";
    CANDADO.split("|").forEach((fila, y) => [...fila].forEach((c, k) => { if (c === "#") x.fillRect(284 + k * 8, 52 + y * 8, 8, 8); }));
    x.textAlign = "center"; x.fillStyle = "#eceae3"; x.font = "bold 40px Silkscreen, monospace"; x.fillText("BLOQUEADO", 320, 200);
    x.fillStyle = "#b9b7ae"; x.font = "18px Silkscreen, monospace"; x.fillText("aprendiendo" + ".".repeat(n % 4), 320, 236);
    const llenos = n % 13;
    for (let k = 0; k < 12; k++) { x.fillStyle = k < llenos ? "#ff5a1f" : "#2a2a2c"; x.fillRect(320 - 156 + k * 26, 262, 20, 12); }
    tex.needsUpdate = true;
  }
  dibujar(12);
  return { tex, update(t, q) { const n = q ? 12 : Math.floor(t / 260); if (n !== ultimo) { ultimo = n; dibujar(n); } } };
}

const cargador = new GLTFLoader(), cacheGLB = {};
const PLATO_R = .8, MONS_ALTO = 2, MONS_BASE = -1;   // radio del plato, alto del monstruo y altura de sus pies (el plato está en y = -1.05)
function cargarMonstruo(i) {
  return cacheGLB[i] ||= new Promise((ok, mal) => cargador.load(MONSTRUOS[i], g => {
    // Normaliza cualquier modelo: mide su caja (precisa: tienen esqueleto), lo escala para que mida MONS_ALTO de alto y
    // su giro quepa en el plato, y lo centra en X/Z con los pies en MONS_BASE. Se escala el envoltorio, no el modelo.
    const o = g.scene; o.updateMatrixWorld(true);
    const caja = new THREE.Box3().setFromObject(o, true), t = caja.getSize(new THREE.Vector3()), c = caja.getCenter(new THREE.Vector3());
    const radio = Math.hypot(t.x, t.z) / 2 || 1;   // radio de giro alrededor del centro
    const s = Math.min(MONS_ALTO / (t.y || 1), (PLATO_R * .95) / radio);
    const envol = new THREE.Group(); envol.add(o);
    envol.scale.setScalar(s);
    envol.position.set(-c.x * s, MONS_BASE - caja.min.y * s, -c.z * s);
    const raiz = new THREE.Group(); raiz.add(envol); ok(raiz);
  }, undefined, mal));
}

// Una vista por sección: tiene todos los modelos que usan sus proyectos y muestra el del proyecto elegido.
function vistaObjeto(fig) {
  const lienzo = fig.querySelector(".lienzo"), lista = fig.lista, medios = fig.medios, tipos = lista.map(tipoDe);
  const scene = new THREE.Scene(); luces(scene);
  const cam = new THREE.PerspectiveCamera(24, 1, .1, 100);
  const pivote = new THREE.Group(); scene.add(pivote);
  const tel = tipos.includes("telefono") ? telefono() : null;
  const mon = tipos.some(t => t === "pantalla" || t === "terminal" || t === "bloqueado") ? monitor() : null;
  const bloqueo = tipos.includes("bloqueado") ? texturaBloqueo() : null;
  const terminal = tipos.includes("terminal") ? texturaTerminal() : null;
  [tel, mon].forEach(d => { if (d) { pivote.add(d.grupo); d.espera = reposo(d.aspecto, "CARGANDO"); } });
  let plato = null, giro = null;
  if (tipos.includes("monstruo")) {
    plato = new THREE.Group(); pivote.add(plato);
    const disco = new THREE.Mesh(new THREE.CylinderGeometry(.8, .84, .08, 10), CUERPO()); disco.position.y = -1.05; plato.add(disco);
    giro = new THREE.Group(); plato.add(giro);
  }
  const dispositivo = i => tipos[i] === "telefono" ? tel : tipos[i] === "monstruo" ? null : mon;
  let activo = -1;
  const texs = lista.map((p, i) => p.video ? texturaVideo(medios[i], dispositivo(i).aspecto, tex => {
    if (activo === i) { const d = dispositivo(i); d.pantalla.material.map = tex; d.pantalla.material.needsUpdate = true; }
  }) : null);

  // monstruos: se cargan solo cuando se ven
  let monstruo = 0, pedido = false;
  const poner = k => cargarMonstruo(k).then(m => { giro.clear(); giro.add(m); }).catch(() => {});
  fig.addEventListener("siguiente", () => { monstruo = (monstruo + 1) % MONSTRUOS.length; poner(monstruo); });

  let dims = { w: 1, h: 1, p: 0 }, meta = dims, base = 0, rx = 0, ry = 0;
  function activar(i) {
    const primera = activo < 0, t = tipos[i], d = dispositivo(i); activo = i;
    if (tel) tel.grupo.visible = t === "telefono";
    if (mon) mon.grupo.visible = t === "pantalla" || t === "terminal" || t === "bloqueado";
    if (plato) plato.visible = t === "monstruo";
    if (d) {
      d.pantalla.material.map = t === "terminal" ? terminal.tex : t === "bloqueado" ? bloqueo.tex : (texs[i] && medios[i].readyState >= 2 ? texs[i] : d.espera);
      d.pantalla.material.needsUpdate = true;
    }
    meta = d ? d.dims : { w: 1.7, h: 2.4, p: PLATO_R }; base = d ? d.base : 0;
    if (primera) { dims = { ...meta }; ry = base; }
  }
  activar(+fig.dataset.activo || 0);
  // Cambio suave: la pantalla se oscurece y el modelo baja un poco; a la mitad cambia el contenido y vuelve.
  // Si cambia el tipo de modelo (monitor y monstruos), el modelo se encoge hasta desaparecer y crece el nuevo.
  const DURACION = 720;
  let trans = null;
  fig.addEventListener("cambio", e => {
    const i = e.detail;
    if (i === activo && !trans) return;
    if (quieto()) { trans = null; return activar(i); }
    if (trans && trans.cambiado) { activar(i); return; }
    if (trans) { trans.destino = i; trans.salto = dispositivo(i) !== dispositivo(activo); return; }
    trans = { t0: performance.now(), destino: i, cambiado: false, salto: dispositivo(i) !== dispositivo(activo) };
  });
  const suave = k => k * k * (3 - 2 * k);

  // arrastrar para girar
  let arrastre = 0, extra = 0, desde = null;
  lienzo.addEventListener("pointerdown", e => { desde = e.clientX; lienzo.setPointerCapture(e.pointerId); lienzo.style.cursor = "grabbing"; });
  lienzo.addEventListener("pointermove", e => { if (desde !== null) { arrastre += (e.clientX - desde) / 140; desde = e.clientX; } });
  const soltar = () => { desde = null; lienzo.style.cursor = ""; };
  lienzo.addEventListener("pointerup", soltar); lienzo.addEventListener("pointercancel", soltar);
  lienzo.setAttribute("role", "img");
  lienzo.setAttribute("aria-label", "Vista 3D del proyecto elegido. Arrastra para girar.");

  return {
    el: lienzo, scene, camera: cam,
    update(t, r, H) {
      const q = quieto(), aspecto = r.width / r.height, tan = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
      if (tipos[activo] === "monstruo" && !pedido) { pedido = true; poner(0); }
      dims.w = lerp(dims.w, meta.w, .1); dims.h = lerp(dims.h, meta.h, .1); dims.p = lerp(dims.p || 0, meta.p || 0, .1);
      // distancia para que quepa entero (alto y ancho, según el aspecto del recuadro) con ~15 % de margen; + profundidad del modelo que gira
      cam.position.set(0, 0, Math.max((dims.h / 2) / tan, (dims.w / 2) / (tan * aspecto)) * 1.15 + dims.p);
      const c = clamp(((r.top + r.height / 2) - H / 2) / H, -1, 1);
      if (desde === null) arrastre *= .94;
      extra = lerp(extra, arrastre, .2);
      const objY = base + extra + (q ? 0 : c * .6 + puntero.x * .16), objX = q ? 0 : c * -.14 + puntero.y * .08;
      ry = q ? objY : lerp(ry, objY, .09); rx = lerp(rx, objX, .09);
      let escala = 1, luz = 1, baja = 0;
      if (trans) {
        const k = clamp((performance.now() - trans.t0) / DURACION);
        if (k >= .5 && !trans.cambiado) { trans.cambiado = true; activar(trans.destino); if (trans.salto) dims = { ...meta }; }
        const f = suave(Math.sin(k * Math.PI));
        escala = 1 - f * (trans.salto ? .999 : .06); luz = 1 - f; baja = trans.salto ? 0 : f * .06 * dims.h;
        if (k >= 1) trans = null;
      }
      [tel, mon].forEach(d => d && d.pantalla.material.color.setScalar(luz));
      pivote.scale.setScalar(escala);
      pivote.rotation.set(rx, ry, 0);
      pivote.position.y = (q ? 0 : Math.sin(t * .0011) * .035 * dims.h) - baja;
      if (giro && !q) giro.rotation.y = t * .0005;
      if (terminal && tipos[activo] === "terminal") terminal.update(t, q);
      if (bloqueo && tipos[activo] === "bloqueado") bloqueo.update(t, q);
    }
  };
}

function crearRender(canvas, ratio, aa) {
  if (!canvas) return null;
  let r;
  try { r = new THREE.WebGLRenderer({ canvas, antialias: aa, alpha: true, powerPreference: "high-performance" }); }
  catch (e) { canvas.remove(); return null; }
  r.outputColorSpace = THREE.SRGBColorSpace; r.setClearColor(0x000000, 0); r.autoClear = false;
  r.setPixelRatio(ratio); r.setSize(innerWidth, innerHeight);
  return r;
}

function iniciar3D() {
  const cNitido = document.getElementById("escena-nitida");
  const rp = crearRender(document.getElementById("escena"), 1 / PIXEL, false);   // letras: pixeleado a propósito
  if (!rp) { raiz.classList.add("sin3d"); cNitido?.remove(); return; }
  const rn = crearRender(cNitido, Math.min(devicePixelRatio || 1, 2), true) || rp;  // teléfonos y monitores: nítido
  ANISO = rn.capabilities.getMaxAnisotropy();
  raiz.classList.add("con3d");
  addEventListener("resize", () => { rp.setSize(innerWidth, innerHeight); if (rn !== rp) rn.setSize(innerWidth, innerHeight); });
  const letras = [...document.querySelectorAll("[data-voxel]")].map(vistaTexto);
  const objetos = [...document.querySelectorAll(".vista")].map(vistaObjeto);
  const snap = v => Math.round(v / PIXEL) * PIXEL;
  function pintar(r, vistas, t, H, ajustar, limpiar) {
    r.setScissorTest(false); if (limpiar) r.clear(); r.setScissorTest(true);
    for (const v of vistas) {
      const b = v.el.getBoundingClientRect();
      if (b.bottom < -40 || b.top > H + 40 || b.width < 4 || b.height < 4) continue;
      v.update(t, b, H);
      v.camera.aspect = b.width / b.height; v.camera.updateProjectionMatrix();
      const f = ajustar ? snap : (n => n);
      const x = f(b.left), y = f(H - b.bottom), w = f(b.width), h = f(b.height);
      r.setViewport(x, y, w, h); r.setScissor(x, y, w, h);
      r.render(v.scene, v.camera);
    }
  }
  rp.setAnimationLoop(t => {
    const H = innerHeight;
    pintar(rp, letras, t, H, true, true);
    pintar(rn, objetos, t, H, false, rn !== rp);
  });
}

construir();
// el contenido se arma con JS: si la URL trae #seccion, ir ahí ya construido
if (location.hash.length > 1) { try { document.querySelector(location.hash)?.scrollIntoView({ behavior: "instant" }); } catch (e) {} }
interfaz();
videosAlVerse();
iniciar3D();
/* ===== Comecocos: avance del scroll arriba (diseño provisional) ===== */
function comecocos() {
  const caja = document.getElementById("comecocos"), puntos = document.getElementById("puntos"), coco = document.getElementById("coco");
  if (!caja) return;
  // la orca (pixel art de Bryan): dos cuadros, boca abierta y cerrada, mirando a la derecha; con scaleX(-1) mira hacia atrás
  coco.innerHTML = ["abierta", "cerrada"].map(c => `<img class="${c}" src="icons/orca-${c}.png" alt="" width="58" height="26" draggable="false">`).join("");
  const TAM = 58, PASO = 20;
  let lista = [], ancho = 0, ultimo = scrollY, atras = false, parar = 0;
  function armar() {
    ancho = caja.clientWidth;
    const max = document.documentElement.scrollHeight - innerHeight;
    // puntos grandes donde empieza cada sección
    const grandes = [...document.querySelectorAll(".seccion")].map(s => clamp((s.getBoundingClientRect().top + scrollY) / max) * (ancho - TAM) + TAM / 2);
    puntos.replaceChildren(); lista = [];
    for (let x = TAM + PASO / 2; x < ancho; x += PASO) {
      if (grandes.some(g => Math.abs(g - x) < PASO * .75)) continue;
      const i = el("i"); i.style.left = x + "px"; puntos.append(i); lista.push({ i, x });
    }
    grandes.forEach(x => { const i = el("i", "grande"); i.style.left = x + "px"; puntos.append(i); lista.push({ i, x }); });
    mover();
  }
  function mover() {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? clamp(scrollY / max) : 0, x = p * (ancho - TAM);
    if (scrollY !== ultimo) atras = scrollY < ultimo;   // mira hacia donde vas
    ultimo = scrollY;
    coco.style.transform = `translateX(${x}px)` + (atras ? " scaleX(-1)" : "");
    lista.forEach(d => d.i.classList.toggle("comido", d.x < x + TAM / 2));
    coco.classList.add("comiendo"); clearTimeout(parar); parar = setTimeout(() => coco.classList.remove("comiendo"), 180);
  }
  addEventListener("scroll", mover, { passive: true });
  addEventListener("resize", armar);
  addEventListener("load", armar);
  armar();
}
comecocos();