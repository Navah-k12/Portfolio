# Progreso ARCO v2 (agente arco-3d)

## Hecho
- Script `trabajo/arco.py`: hace la malla baja, la malla alta y los cortes. Puedes correrlo otra vez: borra y rehace todo lo de EP3_A_.
  - El arco (`EP3_A_Arco`) tiene 2 pies y 4 dovelas por lado. Las dovelas miden 0.7 de ancho y 0.9 de fondo. Arriba hay una clave grande. La forma es ojival: dos círculos con centro en x = ±1.95.
  - La base (`EP3_A_Base`) es una roca de 5.46 x 4.47 x 1.07. La cara de arriba es plana y el borde tiene 2 hileras de piedras.
  - Hay raíces, musgo que cuelga, enredaderas atrás y 11 piedras sueltas debajo.
  - Los cortes (`EP3_Arco_Cortes`) tienen los textos y los símbolos. Las letras son objetos de texto convertidos a malla. Siguen la curva y se hunden 1 cm en el frente (-Y).
- Script `trabajo/arco_bake.py`: hace las UV y el bake de la malla alta a la baja. Hace 4 mapas de 2048: Color, Normal, Rugosidad y Emision. Usa Cycles y al final vuelve al motor que había.
- Guardé `trabajo/arco.blend` (copy=True) y exporté `modelos/arco.glb`.

## Datos del GLB (leídos del JSON)
- 57 272 triángulos, 4 753 808 bytes. Usa KHR_materials_emissive_strength.

## v2.1
- Hice otra vez el bake de color con cage 0.1 y distancia de rayo 0.3. Un 18 % de los píxeles seguía negro. Por eso pinté el color con numpy a partir del canal Z del normal map, más ruido: gris cálido entre 0.55 y 0.80.
- El mapa de Emision está vacío: 0 píxeles brillan. Los textos y los símbolos NO brillan en el GLB.
  Causa probable: el boolean usa material_mode TRANSFER, pero el bake EMIT no ve la emisión. Arreglo: después del boolean, pon en las caras de las tallas Emission Strength 1 en la alta, o pinta la emisión con numpy desde una máscara.
- GLB: 57 272 triángulos y 4 412 792 bytes.

## v2.2 (emisión arreglada)
- Script `trabajo/arco_emision.py`. Lee los cortes EP3_A_Corte_* y los dibuja como una máscara en el plano del frente (XZ). Después busca el punto 3D de cada píxel UV de la malla baja. Si ese punto está en el frente (y < -0.40) y cae en la máscara, el píxel brilla: rojo o naranja, con un halo de 6 px. El resto queda negro.
- Hay 60 016 píxeles con brillo > 0.2 en la imagen de Blender y 62 394 en el JPEG dentro del GLB. La base tiene 0, porque no tiene tallas.
- Emission Strength es 4. El GLB tiene KHR_materials_emissive_strength y emissiveTexture.
- El GLB tiene 57 272 triángulos y pesa 4 445 520 bytes.
- La medida de 14:03 era vieja. El arreglo se exportó a las 14:04 y a las 14:05.
- Para comprobarlo tú: saca la imagen emissiveTexture del GLB (está en el bufferView) y cuenta los píxeles con max(r,g,b) > 0.2.

## v3
- En `arco.py` cambié las estrellas por 3 dibujos. Cada uno va en un cuadro hundido con borde:
  - clave: brújula, libro abierto y pluma.
  - pie izquierdo: barco de vela.
  - pie derecho: mapa con brújula.
- Cada brazo tiene un borde de cuerda: dos tubos que siguen la curva.
- Hay conchas y coral junto a los pies (`EP3_A_Adornos`).
- `arco_emision.py` no hace brillar los bordes (el material Borde).
- Números:
  - GLB: 57 784 triángulos y 4 527 300 bytes.
  - Emisión > 0.2: 55 505 píxeles en Blender y 58 224 en el JPEG exportado.
- Render rápido (look, rendered): el arco todavía tiene manchas oscuras y la cima tiene bordes blancos que brillan. No vi ningún dibujo rojo ni naranja en el frente.
- Siguiente paso:
  - Revisa las UV: smart_project puede solapar islas. Si es así, usa lightmap_pack.
  - Revisa la normal Z como fuente del color.
  - Mira de frente con un render final, no con el render rápido.

## v4
- `trabajo/arco_v4.py`: las caras frontales van al plano XZ, abajo en la UV. El resto va con smart_project, arriba. Hace el bake Emit y Normal y pinta el color con numpy (0.65 ± 0.08).
- Error encontrado: muchas normales del frente miraban hacia atrás. Lo arreglé con recalc_face_normals en la malla baja y en la alta. Después volví a correr v4 y arco_emision.py.
- GLB: 57 784 triángulos, 4 042 524 bytes. Emisión > 0.2 en el JPEG: 51 268 píxeles. Lo puedes ver en `trabajo/emision_arco.png`.
- En el PNG se lee "TRAZAMO NUESTRO PROPIOS MARES". Faltan las S finales y la M está cortada: las letras caen en las juntas entre dovelas. También se lee "Y NO HAY TORMENTA QUE NOS DETENGA", con la A de HAY y de TORMENTA medio cortadas.
- Siguiente: estrecha las juntas (g) solo en la cara frontal, o sube el texto 1 cm por delante de la junta. Mira de frente con un render final.

## Problemas
- El color del bake sale con manchas oscuras. Puede venir de la jaula (cage_extrusion 0.06) o de las UV de smart_project. Prueba con cage 0.1 y más margen.
- No pude ocultar los objetos de otros agentes para usar `look` (permiso denegado). Las vistas salen tapadas.
- Debo comprobar en las imágenes horneadas que las tallas brillan.

## Cómo hacerlo tú
1. En Blender abre Scripting, abre `trabajo/arco.py` y dale a Run.
2. Después abre `trabajo/arco_bake.py` y dale a Run. Tarda unos minutos.
3. Selecciona EP3_A_Arco, Base, Raices, Enredaderas y PiedrasSueltas. Exporta como glTF: GLB, "Selected Only", imágenes JPEG.
4. Para contar triángulos, lee el JSON del GLB, suma el count de los índices y divide entre 3.
