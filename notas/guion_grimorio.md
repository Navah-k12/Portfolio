# Guion: intro del grimorio

Sustituye la intro actual. Se basa en `notas/idea_black_clover.md`.
Los datos salen de `proyectos.js` (PERFIL, HABILIDADES, PROYECTOS). No hay textos fijos en el código.

## Escena 1: aparece el grimorio (0 s – 1.5 s)
- La pantalla está en negro y hay humo de anti-magia en el suelo.
- Un grimorio cerrado sube desde abajo, despacio, y flota un poco.
- Diseño propio: tapa negra gastada, bordes y esquinas de metal rojo oscuro y un trébol tallado en el centro.
- El trébol empieza con 2 hojas que brillan muy poco.

## Escena 2: el trébol crece (1.5 s – 3 s)
- Sale la hoja 3 y después la hoja 4. Cada una se dibuja desde el centro hacia afuera.
- Con cada hoja hay un destello rojo y el libro vibra un poco.

## Escena 3: el aura (3 s – 3.8 s)
- Con las 4 hojas, el borde del grimorio se enciende con un aura roja que late.
- Chispas y humo negro salen del borde. La cámara tiembla.

## Escena 4: el libro se abre de golpe (3.8 s – 5 s)
- La tapa se abre de golpe (ease-out muy corto) y sale una onda de choque roja.
- Las hojas pasan rápido, una por una, unas 6 u 8 hojas.
- Se frena en la página de la primera sección.

## Escena 5: la página (de 5 s en adelante)
Libro abierto que llena la pantalla.

| Página izquierda | Página derecha |
|---|---|
| Nombre de la sección (Web, Móvil, Ciberseguridad, Juegos y 3D) | Proyecto: título, video o captura |
| Habilidades de esa sección ("hechizos"), que se escriben letra por letra | Descripción, que se escribe letra por letra |
| Índice: las 4 secciones como marcadores | Tecnologías usadas, como sellos o insignias |
|  | Flechas ‹ › si la sección tiene más de un proyecto |

- Texto escrito: aparece letra por letra con un cursor de tinta. Primero el título y después el cuerpo.
- Al cambiar de sección se pasan las hojas con el mismo efecto, pero más corto.
- Proyectos por sección hoy: Web 2, Móvil 2, Juegos y 3D 2, Ciberseguridad 1.

## Reglas de uso
- Botón "Saltar intro" visible desde el segundo 0. Va directo a la escena 5.
- Si el usuario pide menos movimiento (`prefers-reduced-motion`), no hay temblor ni hojas que pasan: el libro aparece abierto y el texto sale completo.
- La intro se ve una sola vez por visita (`sessionStorage`).
- Móvil: una página a la vez. Primero la izquierda y después la derecha, deslizando.
- Teclado: ← → cambia de proyecto, 1-4 cambia de sección y Esc salta la intro.

## Cómo construirlo
| Parte | Opción A: Three.js (ya está en el repo) | Opción B: HTML + CSS 3D |
|---|---|---|
| Libro | Modelo .glb de Blender con tapa y hojas animadas | `div` con `transform: rotateY` |
| Aura y humo | Partículas y bloom | `box-shadow`, filtros y canvas 2D |
| Texto | Capa HTML encima del canvas | HTML directo |
| Coste | Alto: modelo, rig y animación | Medio |
| Se ve | Más real | Más plano, pero ligero y rápido |

Recomendado: el libro en 3D (A) solo para las escenas 1-4. Las páginas de la escena 5 en HTML encima del libro. Así el texto se lee bien, se puede copiar y Google lo indexa.

## Archivos
- `grimorio.js`: intro (escenas 1-4) y paso de hojas.
- `grimorio.css`: colores, aura, letra y diseño de las páginas.
- `modelos/grimorio.glb`: tapa, lomo, 8 hojas y trébol con 4 hojas separadas (para animarlas).
- `index.html`: sube `?v=` de cada archivo.

## Decidir antes de empezar
1. ¿El grimorio reemplaza la escalera de piedra o va antes de ella?
2. ¿Opción A (3D) u opción B (CSS)?
3. ¿Qué sección abre primero?
4. ¿Va la sección "Sobre mí" en el libro (por ejemplo, en la última página)?