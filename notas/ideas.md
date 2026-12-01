# Ideas: escalones de piedra más reales

Archivos leídos: rocas.js, rocas.css, escenas3d.js, index.html.
Los escalones viven solo en rocas.js. rocas.css y escenas3d.js no los tocan.

## Por qué se ven falsos hoy

### Luz
- rocas.js:50 La luz de cielo (Hemisphere, 1.3) es fuerte y azul. Aplana todo. No deja ver el relieve.
- rocas.js:51-52 Solo dos luces direccionales, azules. Sin luz cálida. La piedra se ve fría y plana.
- rocas.js:18-21 No hay sombras. No existe `shadowMap`. Los escalones no se dan sombra entre sí.
- rocas.js:50-52 No hay `scene.environment` para la piedra. No hay reflejo suave ni oclusión.
- rocas.js:23 La niebla azul (0.014) tiñe todo del mismo color. Se pierde la profundidad.

### Material
- rocas.js:74 `roughness .93` y `metalness .02` son iguales en todas las zonas. La piedra real tiene zonas lisas y zonas ásperas.
- rocas.js:74 El mismo mapa sirve de color y de relieve (`bumpMap: rocaTex`). El relieve sale redondo, como plástico. No hay mapa de normales.
- rocas.js:104 Todos los escalones pequeños usan un solo material. Mismo color, mismo brillo.
- rocas.js:110 Cada descanso suma un brillo (`emissive`) de color. Parece que la piedra emite luz. No la recibe.

### Textura
- rocas.js:62-73 La textura mide 256 px y es gris. Se estira sobre bloques de 3 a 4.4 unidades. Se ve borrosa de cerca.
- rocas.js:69-70 Solo grises. No hay vetas, manchas de color, óxido ni musgo.
- rocas.js:72 `repeat.set(2, 1)` en todas las caras. Se nota el patrón repetido.
- rocas.js:62-73 No hay grietas marcadas ni poros. Solo ruido suave.

### Forma
- rocas.js:77 Es una caja con aristas rectas. No hay bisel ni borde gastado.
- rocas.js:82-83 El desplazamiento es mínimo (`.032 * min(w,d)` y `.05` en y). La cara de arriba casi no tiene golpes.
- rocas.js:105 y 108 Solo 3 formas para los escalones pequeños (`i % 3`). Se repiten.
- rocas.js:45 Todos los escalones están en x = 0, sin giro y con la misma subida (`SUBE .5`, línea 36). La fila es perfecta. Piedra real no es perfecta.
- rocas.js:45 Cada escalón toca al siguiente sin hueco ni solape. Se ve una costura recta.
- rocas.js:81 La punta de abajo es un cono suave igual en todos.

## Ideas

### Idea 1: luz con sombras y luz cálida
- Qué cambia: luz principal cálida con sombras. Baja el hemisferio. Una luz de relleno fría.
- Se añade `renderer.shadowMap`, `castShadow` y `receiveShadow` en los bloques.
- Tinte de niebla menos azul. Los escalones se dan sombra entre sí.
- Coste: bajo.
- Agente: codigo.

### Idea 2: materiales PBR con texturas reales
- Qué cambia: cambiar la textura de canvas por 2 o 3 juegos PBR (color, normal, roughness).
- Fuente: Poly Haven, con CC0. Piedra gris, arenisca y piedra con musgo.
- Cada escalón elige un material y un tono distinto. Se quita el `emissive` de piedra.
- Se añade un `envMap` suave (`RoomEnvironment`, ya se importa en la línea 10).
- Coste: medio.
- Agente: 3d prepara las texturas. codigo las conecta.

### Idea 3: forma rota y fila imperfecta
- Qué cambia: bisel en las aristas y más ruido grande en la cara de arriba.
- 6 a 8 formas distintas. Bordes con golpes y grietas.
- Pequeño giro en y (±3°), desplazamiento en x (±0.1) y subida variable.
- Un modelo de escalón hecho en Blender, exportado a .glb, con malla baja y normal map de la malla alta.
- Coste: alto.
- Agente: 3d crea el modelo. codigo lo coloca en rocas.js.

## Orden recomendado
1. Idea 1 (rápida, gran efecto).
2. Idea 2.
3. Idea 3, solo si 1 y 2 no bastan.

## Cómo hacerlo tú (para no depender)
1. Idea 1: en `iniciar()` escribe `renderer.shadowMap.enabled = true`. Pon `sol.castShadow = true`. En cada `Mesh` de piedra pon `castShadow` y `receiveShadow` en true. Ajusta `sol.shadow.camera` hasta cubrir la escalera.
2. Idea 2: baja 2 o 3 piedras de polyhaven.com (1k, jpg). Ponlas en una carpeta `texturas/`. Cárgalas con `THREE.TextureLoader`. Pásalas a `map`, `normalMap` y `roughnessMap` en `roca()` (línea 74).
3. Idea 3: en Blender, modela un bloque con bisel, esculpe golpes, exporta .glb. Cárgalo con `GLTFLoader` (ya importado, línea 8).
4. Después de cada cambio, sube el número de versión en index.html (`rocas.js?v=24`) para evitar caché.
5. Prueba: abre index.html, mira 3 escalones de cerca y de lejos. Pasa si se ven sombras entre escalones y no se ve el patrón repetido.
