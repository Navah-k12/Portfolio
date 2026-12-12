# Arco v4: UV frontal + bake Emit/Normal + color numpy. Correr despues de arco.py y arco_bake.py.
import bpy, bmesh, numpy as np
P = 'EP3_A_'; S = 2048
sc = bpy.context.scene; eng = sc.render.engine
sel = list(bpy.context.selected_objects); act = bpy.context.view_layer.objects.active
X0, X1, Z0, Z1 = -2.2, 2.2, -0.3, 4.7
lo = bpy.data.objects[P+'Arco']; hi = bpy.data.objects[P+'Arco_Alta']
# 1) UV: caras frontales -> plano XZ en [0,1]x[0,0.62]; el resto -> smart project en [0,1]x[0.64,1]
for o in bpy.context.selected_objects: o.select_set(False)
lo.select_set(True); bpy.context.view_layer.objects.active = lo
bpy.ops.object.mode_set(mode='EDIT')
bm = bmesh.from_edit_mesh(lo.data); uv = bm.loops.layers.uv.verify()
front = [f for f in bm.faces if f.normal.y < -0.6]
for f in bm.faces: f.select = f not in front
bmesh.update_edit_mesh(lo.data)
bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=0.006)
bm = bmesh.from_edit_mesh(lo.data); uv = bm.loops.layers.uv.verify()
sx = 1/(X1-X0); sz = 0.62/(Z1-Z0); s = min(sx, sz)
for f in bm.faces:
    for l in f.loops:
        if f in front or f.normal.y < -0.6:
            x, z = l.vert.co.x, l.vert.co.z
            l[uv].uv = ((x-X0)*s + (1-(X1-X0)*s)/2, (z-Z0)*s)
        else:
            u, v = l[uv].uv; l[uv].uv = (u, 0.645 + v*0.355)
bmesh.update_edit_mesh(lo.data)
bpy.ops.object.mode_set(mode='OBJECT')
# 2) bake Emit y Normal (alta -> baja)
try: sc.render.engine = 'CYCLES'
except TypeError as e: print(e)
sc.cycles.samples = 8
t = lo.active_material.node_tree
node = lambda k: next(n for n in t.nodes if n.type == 'TEX_IMAGE' and n.image.name.endswith(k))
for m in (bpy.data.materials[P+'Brillo_Rojo'], bpy.data.materials[P+'Brillo_Naranja']):
    next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Emission Strength'].default_value = 1.0
hi.select_set(True); lo.select_set(True); bpy.context.view_layer.objects.active = lo
for k, typ in (('_Emision', 'EMIT'), ('_Normal', 'NORMAL')):
    t.nodes.active = node(k)
    bpy.ops.object.bake(type=typ, use_selected_to_active=True, cage_extrusion=0.1, max_ray_distance=0.3, margin=8)
    node(k).image.pack()
E = bpy.data.images[P+'Arco_Emision']
e = np.array(E.pixels[:]).reshape(-1, 4)[:, :3]
nb = int((e.max(1) > 0.2).sum())
print('emit bake px', nb)
# 3) color gris calido claro, ruido suave
rng = np.random.default_rng(7)
for low in ('Arco', 'Base'):
    g = rng.random((16, 16)); g = np.kron(g, np.ones((128, 128)))
    for _ in range(3): g = (g + np.roll(g, 64, 0) + np.roll(g, 64, 1) + np.roll(g, -64, 0) + np.roll(g, -64, 1))/5
    g = (g - g.mean())/(np.abs(g - g.mean()).max()+1e-6)
    f = 0.65 + 0.08*g
    rgb = np.clip(np.stack([f*1.03, f, f*0.92], -1), 0, 1)**2.2
    C = bpy.data.images[f'{P}{low}_Color']
    C.pixels.foreach_set(np.concatenate([rgb, np.ones((S, S, 1))], -1).ravel().astype(np.float32)); C.update(); C.pack()
sc.render.engine = eng
for o in bpy.context.selected_objects: o.select_set(False)
for o in sel: o.select_set(True)
bpy.context.view_layer.objects.active = act
print('v4 ok', sc.render.engine)
