# Modelo: escalón pirata

Archivo: `modelos/escalon_pirata.glb` (3 605 112 bytes, unos 3.4 MB).
Referencia: `Roca_Pirata.jpg`. Brillo cambiado de turquesa a rojo y naranja.

## Objetos en el .glb
| Objeto | Qué es | Triángulos |
|---|---|---|
| `EP_Escalon_Piedra` | Bloque, 10 losas de borde, cuerda, panel hundido, tallas | 82 072 |
| `EP_Adornos` (hijo del anterior) | 6 conchas y 2 corales pequeños | 5 608 |
| **Total** | | **87 680** (límite: 100 000) |

## Materiales
| Material | Uso | Mapas |
|---|---|---|
| `EP_Piedra` | Piedra gris cálido y oscuro, arena y musgo en pocos puntos | color 2048, normal 2048, rugosidad 1024, emisión 1024 |
| `EP_Concha_Rosa` | Conchas | color plano `#d9a089`, rugosidad 0.55 |
| `EP_Concha_Lila` | Conchas | color plano `#9c8bb0`, rugosidad 0.5 |
| `EP_Coral` | Coral | color plano `#a8503c`, rugosidad 0.85 |

- Emisión solo en las tallas (brújula arriba, ancla al frente, timón a la derecha).
- Colores de emisión: rojo `#ff3a1a`, naranja `#ff8a1f`, halo `#ff5a1c`.
- `emissiveStrength` = 3 (extensión `KHR_materials_emissive_strength`). three.js r160 la lee.
- Textura base: Poly Haven "Rock Surface" (`rock_surface`), CC0.

## Medidas (metros)
- Blender (Z arriba): X 2.00 × Y 1.80 × Z 0.87.
- En el .glb (Y arriba): ancho X 2.00, alto Y 0.87, fondo Z 1.80.
- Origen: centro de la cara de arriba. La base está en y = -0.85.
- El coral sobresale 0.14 por encima de la cara de arriba.
- En `rocas.js` el escalón pequeño mide 3 × 0.5 × 1.3. Escala el modelo en x, y, z para que encaje.

## En Blender (no van en el .glb)
- Colección `EP_Alta`: 13 objetos `EP_Alta_*`, malla alta (1 231 262 triángulos), material `EP_Alta_Piedra`. Sirve para volver a hacer el bake.
- Las 4 imágenes `EP_Piedra_*` están empaquetadas en el archivo de Blender.

## Cómo repetirlo tú
1. Malla alta: cubo con bisel → Remesh voxel 8 mm → ruido → golpes en las aristas → grietas. Las tallas se hunden 1 cm.
2. Malla baja: copia de la alta → Decimate (Collapse) → UV de caja → Pack Islands.
3. Bake en Cycles, "Selected to Active" (alta → baja): Normal, Diffuse (solo Color), Roughness, Emit.
4. Exporta glTF: formato GLB, "Selected Only", imágenes JPEG.
5. Comprueba: menos de 100 000 triángulos, el brillo solo en las tallas, sin aristas rectas.
