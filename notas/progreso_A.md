# Progreso A (cuerpo) - v2

## Hecho (v2)
1. Cambio de método: no hay malla alta ni bake. Un script calcula las texturas directo en un atlas de 2048 px.
2. Objeto `EP2_C_Cuerpo` (colección `EP2_Cuerpo`): un solo bloque, remesh 21.5 mm, 59 012 tris. Sin ladrillos ni losas.
3. Material `EP2_C_Piedra`. Imágenes 2048 empaquetadas: `EP2_C_Piedra_Color`, `_Normal`, `_Rugosidad`, `_Emision`.
4. Dibujos: arriba rosa + 4 constelaciones; frente X, `45 2' 36'`, `rum 25' 60`, `3° 8°`, constelaciones;
   derecha timón y ancla; atrás ola en relieve con 3 espirales y 12 runas (trazos, no fuente); izquierda pulpo en relieve,
   arcos con marcas, `rumbos`, `grados`, `3°45'00`, `8°45'30`.
5. Piedra gris cálido claro (#a89e8f con ruido). Solo las tallas brillan: rojo #ff3a1a y naranja #ff8a1f, fuerza 4.
6. GLB `modelos/escalon_cuerpo.glb`: 59 012 tris, 2 MB, JPEG, trae `KHR_materials_emissive_strength`.
7. Copia: `trabajo/escalon_A.blend`. Motor: EEVEE (sin cambio).

## Problemas
- En la escena, la vista de atrás queda tapada por otros objetos; el atlas de emisión sí muestra la ola y las runas.
- Falta revisar el encaje con el marco de B.

## Cómo repetirlo (tú)
Script: scratchpad `ep3_c.py` (usa `ep_lib.py` y `ep_carve.py`). En Blender:
`G={}; exec(open(ruta_ep3_c,encoding="utf8").read(),G); G['run']()`
1. `designs()`: cada dibujo son formas 2D (segmentos, arcos, círculos) en metros, por cara. Cambia aquí los dibujos.
2. `build_textures()`: por cada cara calcula una altura (ruido - surcos + relieve), y de ella el normal, el color, la rugosidad y la emisión. Cada cara tiene su sitio en el atlas (`FACES`).
3. `build_mesh()`: caja con bisel -> Remesh (el tamaño de voxel fija los triángulos) -> ruido y relieve -> UV de cada cara al atlas.
4. Exporta: selecciona solo `EP2_C_Cuerpo`, glTF GLB, "Selected Only", imágenes JPEG. Cuenta los tris en el JSON del GLB.

## LOD
- `modelos/escalon_lod.glb`: 3 858 triángulos, 3.16 MB, trae KHR_materials_emissive_strength (fuerza 4).
- Objeto `EP2_L_Escalon` (oculto en la escena): copia de EP2_C_Cuerpo + EP2_M_* visibles (sin EP2_M_Alta_*), unidos, Decimate collapse ratio ~0.033, aplicado.
- Material piedra: copia `EP2_L_Piedra` con imágenes reducidas a 1024 px y empaquetadas. El marco usa EP2_M_* (ya de 1024).
- Origen y ejes iguales a los completos (centro de la cara de arriba, matrices de mundo copiadas).
- Repetir: copiar mallas evaluadas con prefijo EP2_L_, join, Decimate hasta <=4000, cambiar texturas >1024, exportar Selected Only, contar con accessors[indices].count/3.
