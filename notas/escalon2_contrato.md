# Escalón 2: contrato entre los dos agentes

Referencias (léelas con Read):
- `C:\Users\Bryan\Downloads\Diseño_Escalon.jpg` (5 vistas: superior, frontal, derecha, trasera, izquierda)
- `C:\Users\Bryan\Downloads\Roca_Pirata.jpg` (vista 3/4, estilo de piedra)

Cambio de color: en las referencias el brillo es turquesa. En el modelo es ROJO `#ff3a1a` y NARANJA `#ff8a1f` (halo `#ff5a1c`). La piedra es gris cálido y oscuro.

## CAMBIOS v2 (mandan sobre lo de abajo)
- Agentes: `escalon-3d` (antes A, cuerpo) y `marco-3d` (antes B, marco).
- Presupuesto: CADA pieza hasta 60 000 triángulos.
- El escalón es UN bloque de roca natural. Sin ladrillos, sin losas, sin juntas rectas. Solo los dibujos tallados.
- El marco es un borde de piedra continuo e irregular. Sin hileras de losas rectas.
- Piedra gris cálido CLARO, como la referencia. La v1 quedó casi negra.
- Falta terminar: dibujos completos en las 5 caras (revisar atrás e izquierda), color y rugosidad del marco, arena y musgo.

## Presupuesto de triángulos (v1, reemplazado por v2)
| Agente | Pieza | Máximo |
|---|---|---|
| A | Cuerpo | 35 000 |
| B | Marco | 25 000 |

El detalle fino (grietas, tallas, cuerda) va en el normal map y en el mapa de emisión. No va en polígonos.

## Ejes y medidas (metros, Blender, Z arriba)
- Bloque completo: X 2.00 (ancho) × Y 1.80 (fondo) × Z 0.85 (alto).
- Origen: centro de la cara de arriba. Cara de arriba en z = 0. Base en z = -0.85.
- Frente = cara -Y. Atrás = cara +Y. Derecha = cara +X. Izquierda = cara -X.
- Los adornos pequeños (coral, conchas) pueden sobresalir hasta 0.14 por encima de z = 0.

## Zonas
- **Panel superior** (lo hace A): |x| ≤ 0.72 y |y| ≤ 0.62. Hundido 0.03 por debajo de z = 0.
- **Anillo superior** (lo hace B): entre el panel superior y el borde exterior (|x| ≤ 1.00, |y| ≤ 0.90). Losas de piedra irregulares, 10 a 14 piezas, hasta 0.10 por encima de z = 0. La cuerda tallada va en el borde interior del anillo.
- **Paneles laterales** (los hace A): en cada cara, dentro de un margen de 0.20 a izquierda y derecha, y 0.18 arriba y abajo.
- **Marco lateral** (lo hace B): los márgenes de cada cara. Losas que sobresalen hasta 0.06 de la cara. Sobre ellas van las esquinas rotas y el desgaste.
- Las dos piezas deben encajar sin huecos ni cruces visibles.

## Qué lleva cada cara (A)
- Superior: rosa de los vientos con aro de espinas, constelaciones en las 4 esquinas del panel.
- Frontal (-Y): X grande, texto `45 2' 36'`, `rum 25' 60`, constelaciones, grietas.
- Derecha (+X): timón de barco y ancla.
- Trasera (+Y): ola grande tallada con runas alrededor.
- Izquierda (-X): pulpo, arcos con las palabras `rumbos` y `grados`, números.
- Solo las tallas brillan (emisión). La piedra no brilla.

## Qué lleva B
- Anillo superior con cuerda, losas con bisel irregular y grietas.
- Marcos laterales con losas y esquinas rotas.
- Adornos: coral (2), conchas (6 a 8), algas secas, percebes morados en el fondo-derecha, arena y musgo en pocos puntos.

## Nombres, para no chocar en la misma escena de Blender
- A: colección `EP2_Cuerpo`. Objetos con prefijo `EP2_C_`. Materiales `EP2_C_*`. Imágenes `EP2_C_*`.
- B: colección `EP2_Marco`. Objetos con prefijo `EP2_M_`. Materiales `EP2_M_*`. Imágenes `EP2_M_*`.
- NO toques objetos que no empiecen con tu prefijo. No toques `EP_*` (modelo viejo), `Cube`, `Light`, `Camera`.
- No borres, no ocultes y no muevas nada de otro agente.
- Si cambias el motor de render para el bake (Cycles), devuélvelo a como estaba al terminar.
- Nunca uses `save_as_mainfile` sin `copy=True`. Cambiaría el archivo abierto del usuario.
- Tus scripts van en la carpeta scratchpad. Hay scripts viejos que puedes reusar: `ep_lib.py`, `ep_carve.py`, `ep_high.py`, `ep_low.py`, `ep_mat.py`, `ep_bake.py`, `ep_deco.py`.

## Guardado (para no perder el proceso)
Después de CADA paso grande, no al final:
1. Copia de seguridad: `bpy.ops.wm.save_as_mainfile(filepath=r"C:\Users\Bryan\Documents\Github\Portfolio\trabajo\escalon_<A o B>.blend", copy=True)`.
2. Actualiza tu archivo de progreso: `notas/progreso_A.md` o `notas/progreso_B.md`. Lleva: pasos hechos, paso actual, siguiente paso, nombres de objetos, triángulos actuales, y problemas.
3. Cuando una versión sea estable, exporta GLB parcial.
4. Si sientes que te queda poco contexto: guarda y actualiza el progreso ANTES de seguir. Otro agente debe poder continuar desde tus notas.

## Salida final
- A: `modelos/escalon_cuerpo.glb`
- B: `modelos/escalon_marco.glb`
- Cada GLB: "Selected Only", imágenes JPEG, emisión con `KHR_materials_emissive_strength`.
- Cada agente escribe sus datos finales en su archivo de progreso: triángulos, objetos, materiales y cómo repetirlo.
- Prueba al final: cuenta los triángulos del GLB. Si el total A + B pasa de 60 000, baja el detalle de tu pieza.
- No hagas commit.
