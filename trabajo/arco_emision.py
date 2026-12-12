# Arco - paso 3: pinta la emision con numpy desde los cortes EP3_A_Corte_*.
# 1) proyecta los cortes al plano XZ (frente) -> rejilla con id de color.
# 2) para cada pixel UV de la malla baja, halla su punto 3D; si esta en el frente y dentro de la rejilla, brilla.
import bpy, numpy as np
S = 2048
RED = np.array([1.0, 0x3a/255, 0x1a/255]); ORA = np.array([1.0, 0x8a/255, 0x1f/255])
X0, X1, Z0, Z1, G = -2.2, 2.2, -0.3, 4.7, 3000
grid = np.zeros((G, G), np.uint8)
def tris(o):
    me = o.data; me.calc_loop_triangles()
    co = np.array([o.matrix_world @ v.co for v in me.vertices])
    t = np.array([lt.vertices[:] for lt in me.loop_triangles])
    return me, co, t
def raster(p, w, h):  # p: 3x2 pixel coords -> mask idx, barycentric
    mn = np.floor(p.min(0)).astype(int); mx = np.ceil(p.max(0)).astype(int)
    mn = np.maximum(mn, 0); mx = np.minimum(mx, [w-1, h-1])
    if (mx < mn).any(): return None
    xs, ys = np.meshgrid(np.arange(mn[0], mx[0]+1)+.5, np.arange(mn[1], mx[1]+1)+.5)
    a, b, c = p; d = (b[1]-c[1])*(a[0]-c[0]) + (c[0]-b[0])*(a[1]-c[1])
    if abs(d) < 1e-12: return None
    l0 = ((b[1]-c[1])*(xs-c[0]) + (c[0]-b[0])*(ys-c[1]))/d
    l1 = ((c[1]-a[1])*(xs-c[0]) + (a[0]-c[0])*(ys-c[1]))/d
    l2 = 1-l0-l1; m = (l0 >= -1e-4) & (l1 >= -1e-4) & (l2 >= -1e-4)
    return (ys[m]-.5).astype(int), (xs[m]-.5).astype(int), np.stack([l0[m], l1[m], l2[m]], 1)
for o in bpy.data.collections['EP3_Arco_Cortes'].objects:
    mn = o.data.materials[0].name
    if 'Borde' in mn: continue
    cid = 2 if 'Naranja' in mn else 1
    me, co, t = tris(o)
    pg = np.stack([(co[:, 0]-X0)/(X1-X0)*G, (co[:, 2]-Z0)/(Z1-Z0)*G], 1)
    for tr in t:
        r = raster(pg[tr], G, G)
        if r: grid[r[0], r[1]] = cid
res = {}
for low in ('Arco', 'Base'):
    o = bpy.data.objects['EP3_A_'+low]; me, co, t = tris(o)
    uvl = me.uv_layers.active.data
    E = np.zeros((S, S), np.uint8)
    for lt in me.loop_triangles:
        uv = np.array([uvl[l].uv[:] for l in lt.loops])*S
        r = raster(uv, S, S)
        if not r: continue
        P = r[2] @ co[list(lt.vertices)]
        front = P[:, 1] < -0.40
        gx = ((P[:, 0]-X0)/(X1-X0)*G).astype(int).clip(0, G-1)
        gz = ((P[:, 2]-Z0)/(Z1-Z0)*G).astype(int).clip(0, G-1)
        val = np.where(front, grid[gz, gx], 0)
        E[r[0], r[1]] = np.maximum(E[r[0], r[1]], val)
    out = np.zeros((S, S, 3))
    for cid, col in ((1, RED), (2, ORA)):
        m = (E == cid).astype(float)
        h = m.copy()
        for ax in (0, 1):  # halo ~6 px (caja, 2 pasadas)
            for _ in range(2):
                c = np.cumsum(np.pad(h, [(6, 6) if a == ax else (0, 0) for a in (0, 1)]), axis=ax)
                h = (np.take(c, range(12, c.shape[ax]), axis=ax) - np.take(c, range(0, c.shape[ax]-12), axis=ax))/12
        v = np.maximum(m, 0.45*np.clip(h*2, 0, 1))
        out = np.maximum(out, v[..., None]*col)
    img = bpy.data.images['EP3_A_%s_Emision' % low]
    px = np.concatenate([out, np.ones((S, S, 1))], -1).astype(np.float32)
    img.pixels.foreach_set(px.ravel()); img.update(); img.pack()
    b = next(n for n in o.active_material.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Emission Strength'].default_value = 3.5
    res[low] = int((out.max(2) > 0.2).sum())
print('emision', res)
