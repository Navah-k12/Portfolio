// Grimorio 3D: modelos/grimorio.glb (hecho con Tripo, aligerado con gltf-transform) para la intro, fases f1-f4.
// grimorio.js pone las clases f1..f5 en <body>; este archivo las escucha y anima el libro 3D.
// Si el modelo no carga (o el usuario pide menos movimiento), no pasa nada: queda la versión CSS.
// Al cargar dispara el evento "grimorio3d" para que grimorio.js empiece la intro.
// Ajustes rápidos (si el libro sale de lado o el trébol no cae sobre el relieve):
const ROT_MODELO = [Math.PI / 2, 0, 0];   // giro del modelo: el .glb trae la tapa mirando arriba (+Y); así mira a la cámara
const VERTICAL = -Math.PI / 2;              // giro extra en Z para dejar el libro de pie (vertical). 0 = apaisado como viene de Tripo
const TREBOL = { x: 0, y: 0, z: 0.31, tam: 0.42 };  // centro y tamaño del brillo del trébol sobre la tapa
const HOJAS_INICIO = 3, HOJAS = 5;        // el trébol empieza con 3 hojas y brotan 2 más
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const body = document.body, avisar = ok => dispatchEvent(new CustomEvent("grimorio3d", { detail: { ok } }));
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
let visto = false; try { visto = sessionStorage.getItem("grimorio-visto") === "1"; } catch {}
if (quieto || visto || body.classList.contains("f5")) avisar(false); else iniciar().catch(e => { console.warn("grimorio3d:", e); avisar(false); });

async function iniciar() {
  const cv = document.createElement("canvas"); cv.className = "lienzo3d"; cv.setAttribute("aria-hidden", "true");
  document.querySelector(".escena").before(cv);
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .1, 50);
  cam.position.set(0, .05, 3.1);
  const pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .35;
  scene.add(new THREE.HemisphereLight(0x8a7a70, 0x150505, .5));
  const clave = new THREE.DirectionalLight(0xffe2c8, 2.2); clave.position.set(-2, 2.5, 3); scene.add(clave);
  const rojaA = new THREE.PointLight(0xff2a14, 0, 6), rojaB = new THREE.PointLight(0xff4a1a, 0, 6);
  rojaA.position.set(-1.1, -.6, 1.2); rojaB.position.set(1.2, .7, .9); scene.add(rojaA, rojaB);

  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.loadAsync("modelos/grimorio.glb");
  const modelo = gltf.scene; modelo.rotation.set(...ROT_MODELO); const pie = new THREE.Group(); pie.rotation.z = VERTICAL; pie.add(modelo);
  // centrar y escalar a 1.3 unidades de alto
  const caja = new THREE.Box3().setFromObject(pie), tam = caja.getSize(new THREE.Vector3()), cen = caja.getCenter(new THREE.Vector3());
  const esc = 1.3 / Math.max(tam.x, tam.y); pie.scale.setScalar(esc); pie.position.copy(cen.multiplyScalar(-esc));
  const libro = new THREE.Group(), flota = new THREE.Group(); libro.add(pie); flota.add(libro); scene.add(flota);
  const frente = tam.z * esc / 2;

  // Aura: halo detrás del libro (sprite aditivo)
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial("rgba(255,60,25,1)", "rgba(160,10,5,0)"), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 }));
  halo.scale.set(2.6, 2.9, 1); halo.position.z = -.2; libro.add(halo);
  // Trébol: lienzo 2D que se redibuja hoja por hoja; plano aditivo pegado a la tapa
  const tc = document.createElement("canvas"); tc.width = tc.height = 512; const tx = tc.getContext("2d"), ttex = new THREE.CanvasTexture(tc);
  const trebol = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: ttex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  trebol.scale.setScalar(TREBOL.tam * 1.3 / 1); trebol.position.set(TREBOL.x, TREBOL.y, Math.max(TREBOL.z, frente + .004)); trebol.rotation.z = VERTICAL; libro.add(trebol);

  // Sin postproceso (bloom): el lienzo queda transparente para ver el humo CSS detrás. El brillo lo dan el halo y las luces rojas.
  const ajustar = () => { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h;
    cam.position.z = w / h < .8 ? 4.6 : 3.1; cam.updateProjectionMatrix(); };
  ajustar(); addEventListener("resize", ajustar);
  body.classList.add("con3d");

  // Tiempos: t0 de cada fase cuando aparece su clase en <body>
  const t0 = {}, ahora = () => performance.now() / 1000;
  const mirar = () => ["f1", "f2", "f3", "f4", "f5"].forEach(f => { if (body.classList.contains(f) && !(f in t0)) t0[f] = ahora(); });
  new MutationObserver(mirar).observe(body, { attributes: true, attributeFilter: ["class"] });
  const desde = f => f in t0 ? ahora() - t0[f] : -1, salida = x => 1 - Math.pow(1 - Math.min(Math.max(x, 0), 1), 3);
  let fin = false;
  // Tocar el libro: grimorio.js pregunta con window.tocaGrimorio(x, y) si el clic cayó sobre él.
  const ray = new THREE.Raycaster(), punto = new THREE.Vector2();
  const golpe = (x, y) => { punto.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1); ray.setFromCamera(punto, cam); return ray.intersectObject(pie, true).length > 0; };
  window.tocaGrimorio = (x, y) => { try { return golpe(x, y); } catch { return false; } };
  addEventListener("pointermove", e => { if (body.classList.contains("espera") && !body.classList.contains("f3")) body.style.cursor = golpe(e.clientX, e.clientY) ? "pointer" : ""; else if (body.style.cursor) body.style.cursor = ""; });
  avisar(true); mirar();

  function frame() {
    if (fin) return;
    const T = ahora(), a = desde("f1"), b = desde("f2"), c = desde("f3"), d = desde("f4");
    if (body.classList.contains("sin-intro") || desde("f5") > .4) { fin = true; cv.remove(); renderer.dispose(); window.tocaGrimorio = null; body.style.cursor = ""; return; }
    // f1: sube desde abajo y flota
    const sube = a < 0 ? 0 : salida(a / 1.4);
    flota.position.y = -2.6 * (1 - sube) + (a > 1.4 ? Math.sin((a - 1.4) * 2) * .03 : 0);
    flota.rotation.y = (1 - sube) * .5 + Math.sin(T * .7) * .06; flota.rotation.x = -.12 + Math.sin(T * .5) * .03;
    // f2: brotan las hojas; f3: aura y temblor
    const hojas = b < 0 ? [0, 0] : [.25, .95].map(t0h => salida((b - t0h) / .45));
    dibujarTrebol(hojas, c >= 0 ? .75 + .25 * Math.sin(T * 12) : .35 + (b >= 0 ? .4 * Math.max(0, ...[.25, .95].map(t => 1 - Math.abs(b - t - .2) * 3)) : 0));
    const aura = c < 0 ? 0 : Math.min(c / .4, 1) * (.75 + .25 * Math.sin(T * 12));
    halo.material.opacity = aura * .9; rojaA.intensity = rojaB.intensity = aura * 9 + (b >= 0 && c < 0 ? 2 : 0);
    const tiembla = c >= 0 && d < 0 ? .012 : 0; libro.position.set((Math.random() - .5) * tiembla, (Math.random() - .5) * tiembla, 0);
    // f4: se lanza hacia la cámara y se desvanece; el libro CSS abierto toma su lugar
    if (d >= 0) { const k = salida(d / .35); libro.scale.setScalar(1 + k * .5); libro.rotation.y = -k * 1.1; cv.style.opacity = String(1 - k); halo.material.opacity = Math.max(halo.material.opacity, 1 - k); }
    renderer.render(scene, cam); requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // ---- ayudas ----
  function radial(c1, c2) { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"), g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g; x.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
  let ultimo = "";
  function dibujarTrebol(nuevas, brillo) {
    const clave = nuevas.map(n => n.toFixed(2)).join() + brillo.toFixed(2); if (clave === ultimo) return; ultimo = clave;
    tx.clearRect(0, 0, 512, 512); tx.save(); tx.translate(256, 256);
    for (let i = 0; i < HOJAS; i++) {
      const s = i < HOJAS_INICIO ? 1 : (nuevas[i - HOJAS_INICIO] ?? 0); if (s <= 0) continue;
      tx.save(); tx.rotate(-Math.PI / 2 + i * Math.PI * 2 / HOJAS); tx.scale(s, s); hoja(brillo * (i < HOJAS_INICIO ? 1 : .6 + .4 * s)); tx.restore();
    }
    tx.restore(); ttex.needsUpdate = true;
  }
  function hoja(al) {   // hoja de punta: corazón alargado con borde dentado, mirando a +x
    tx.beginPath(); tx.moveTo(14, 0);
    tx.bezierCurveTo(60, -10, 120, -95, 205, -52); tx.lineTo(188, -30); tx.lineTo(226, -12); tx.lineTo(196, 0);
    tx.lineTo(226, 12); tx.lineTo(188, 30); tx.lineTo(205, 52); tx.bezierCurveTo(120, 95, 60, 10, 14, 0); tx.closePath();
    tx.shadowColor = `rgba(255,50,20,${al})`; tx.shadowBlur = 24; tx.lineWidth = 5; tx.strokeStyle = `rgba(255,70,35,${al})`; tx.stroke();
    tx.shadowBlur = 0; tx.fillStyle = `rgba(150,15,8,${al * .35})`; tx.fill();
    tx.beginPath(); tx.moveTo(20, 0); tx.lineTo(170, 0); tx.lineWidth = 2; tx.strokeStyle = `rgba(255,110,60,${al * .7})`; tx.stroke();
  }
}