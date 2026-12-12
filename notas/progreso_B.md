# Progreso B (Marco)

Estado: v2. `modelos/escalon_marco.glb` = 58 660 triángulos (lo conté en el GLB). Copia: `trabajo/escalon_B.blend`.

## Objetos (colección EP2_Marco)
- `EP2_M_Piedras`: una malla con 24 piedras (12 del anillo, 4 pilares, 8 de base) y la cuerda trenzada gruesa (R 0.038, rectángulo 1.51 x 1.31, z 0.025). Las piedras son cubos redondeados, con ruido y esquinas rotas.
- Adornos: `EP2_M_Concha_0..7`, `EP2_M_Coral_0..1` (Subsurf 1), `EP2_M_Algas` y 2 copias (Blender les puso `.001`/`.002`), `EP2_M_Percebes`, `EP2_M_Arena_0..2`, `EP2_M_Musgo_3..5`.
- Losas viejas borradas. Mallas altas `EP2_M_Alta_*.001` ocultas (no van al GLB).

## Material EP2_M_Piedra
- Color `EP2_M_Piedra_Color` 1024 (ruido, 0.55 a 0.80, gris cálido). Rugosidad `EP2_M_Piedra_Rugosidad` (0.80 a 0.97). Hice las dos con numpy, porque el bake en Cycles falló con "No valid selected objects".
- Relieve: nodo Bump con ruido (no va al GLB). Ya no hay normal map.

## Cómo repetirlo
1. Hago las piedras con bmesh (cubo subdividido, forma de superelipse, ruido). Hago la cuerda con anillos de 12 vértices a lo largo de un rectángulo con las esquinas redondas.
2. Smart UV Project. Hago las texturas con numpy y uso `image.pack()`.
3. Exporto con Selected Only, solo las mallas visibles, en JPEG.

## Problemas / falta
- En `look` la piedra aún se ve oscura. La luz roja de la escena puede ser la causa. Revisar con luz blanca.
- Falta el normal map horneado (detalle fino) y separar piedras sueltas de forma natural.
- Revisar el encaje con el cuerpo nuevo de escalon-3d.
