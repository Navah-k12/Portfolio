# Arco v2 - paso 1: geometria baja, alta y cortes. Correr en Blender (Scripting > Run).
import bpy, bmesh, math, random
from mathutils import Vector, Matrix, noise
P = 'EP3_A_'
random.seed(11)
sc = bpy.context.scene

def getcol(n, par):
    c = bpy.data.collections.get(n) or bpy.data.collections.new(n)
    if c.name not in [x.name for x in par.children]:
        par.children.link(c)
    return c
col = getcol('EP3_Arco', sc.collection)
colH = getcol('EP3_Arco_Alta', col)
colC = getcol('EP3_Arco_Cortes', col)
for c in (colC, colH, col):
    for o in list(c.objects):
        bpy.data.objects.remove(o)
for coll in (bpy.data.meshes, bpy.data.curves):
    for d in list(coll):
        if d.users == 0 and d.name.startswith(P):
            coll.remove(d)

def lin(h):
    h = h.lstrip('#'); return tuple((int(h[i:i+2], 16)/255)**2.2 for i in (0, 2, 4))
def flat_mat(n, c, r=0.85, e=None):
    m = bpy.data.materials.get(P+n) or bpy.data.materials.new(P+n); m.use_nodes = True
    b = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = r
    if e:
        b.inputs['Emission Color'].default_value = (*e, 1); b.inputs['Emission Strength'].default_value = 1.0
    return m
M_raiz = flat_mat('Raiz', lin('4a3b2c'), 0.9)
M_enr = flat_mat('Enredadera', lin('4f5e2a'), 0.9)
M_suelta = flat_mat('PiedraSuelta', lin('8c8476'), 0.9)
M_rojo = flat_mat('Brillo_Rojo', lin('ff3a1a'), 0.5, lin('ff3a1a'))
M_nar = flat_mat('Brillo_Naranja', lin('ff8a1f'), 0.5, lin('ff8a1f'))

def box(cuts, bev=0.1):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bev, offset_type='OFFSET', segments=2, affect='EDGES', profile=0.5)
    bmesh.ops.subdivide_edges(bm, edges=list(bm.edges), cuts=cuts, use_grid_fill=True)
    return bm
def append(dst, src, M=None):
    vm = {}
    for v in src.verts:
        vm[v] = dst.verts.new(M @ v.co if M else v.co.copy())
    for f in src.faces:
        try: dst.faces.new([vm[v] for v in f.verts])
        except ValueError: pass
def roughen(bm, seed, amp, chipamp, keep_front=False):
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces)); bm.normal_update()
    dl = bm.verts.layers.deform.verify()
    for v in bm.verts:
        front = keep_front and v.normal.y < -0.97
        v[dl][0] = 0.0 if front else 1.0
        if front: continue
        d = noise.noise(v.co*1.8 + Vector((seed, seed*.7, 0)))*amp
        chip = -max(0.0, noise.noise(v.co*3.5 + Vector((0, seed, 5))) - 0.2)*chipamp
        v.co += v.normal*(d + chip)
def to_obj(name, bm, mat, c=col):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); c.objects.link(o)
    me.materials.append(mat)
    for p in me.polygons: p.use_smooth = True
    return o

# ---------------- ARCO ----------------
CX, ZS, RI, RO, D = 1.95, 1.0, 3.25, 3.95, 0.9   # abertura 2.6 x 3.6, anillo 0.7, fondo 0.9
RM = (RI+RO)/2
TK = math.acos((0.40+CX)/RI)
def zin(x): return ZS + math.sqrt(max(0, RI*RI-(abs(x)+CX)**2))
def zout(x): return ZS + math.sqrt(max(0, RO*RO-(abs(x)+CX)**2))
CUTS = 3
g = 0.016
arch = bmesh.new(); seed = 0
edges = [0, math.radians(11), math.radians(22), math.radians(33), TK]
for side in (1, -1):
    b = box(CUTS, 0.09)
    for v in b.verts:
        x, y, z = v.co
        v.co = Vector((side*(1.27 + (x+.5)*0.76), y*0.95, -0.05 + (z+.5)*(1.05-g)))
    seed += 1; roughen(b, seed, 0.02, 0.09, True); append(arch, b); b.free()
    for i in range(4):
        t0 = edges[i] + g/(2*RI); t1 = edges[i+1] - g/(2*RI)
        b = box(CUTS, 0.09)
        for v in b.verts:
            x, y, z = v.co
            th = t0 + (x+.5)*(t1-t0); r = RI + (z+.5)*(RO-RI)
            v.co = Vector((side*(-CX + r*math.cos(th)), y*D, ZS + r*math.sin(th)))
        seed += 1; roughen(b, seed, 0.02, 0.09, True); append(arch, b); b.free()
b = box(CUTS, 0.09)
for v in b.verts:
    x, y, z = v.co; vv = z+.5
    xx = 2*x*((0.40+g*0.8) + vv*(0.98-0.40))
    v.co = Vector((xx, y*1.0, zin(xx) + (zout(xx)+0.14-zin(xx))*vv))
seed += 1; roughen(b, seed, 0.02, 0.07, True); append(arch, b); b.free()
arco = to_obj(P+'Arco', arch, M_suelta)
arco.vertex_groups.new(name='Ruido')

# ---------------- BASE ----------------
base = bmesh.new()
t = bmesh.new(); bmesh.ops.create_uvsphere(t, u_segments=56, v_segments=24, radius=1)
for v in t.verts:
    x, y, z = v.co; r = math.hypot(x, y)
    if z >= -1e-5:
        v.co = Vector((x*2.5, y*2.0, noise.noise(Vector((x*6, y*6, 0)))*0.006))
    else:
        tt = 1-r; n1 = noise.noise(Vector((x*3, y*3, z*3)))
        dep = 0.25*min(1, tt*12) + 0.7*tt**0.85
        dep = dep*(1+0.15*n1) + abs(noise.noise(Vector((x*7, y*7, 1))))*0.12*tt
        v.co = Vector((x*2.55*(1+0.05*n1), y*2.05*(1+0.05*n1), -dep))
append(base, t); t.free()
k = 0
for ring, (ax, ay, n, zt, sz) in enumerate([(2.55, 2.03, 30, 0.06, 0.36), (2.45, 1.95, 26, -0.28, 0.30)]):
    for i in range(n):
        a = 2*math.pi*(i+0.5*ring)/n + random.uniform(-.03, .03)
        px, py = math.cos(a)*ax, math.sin(a)*ay
        s = Vector((random.uniform(.5, .64), random.uniform(.3, .38), random.uniform(sz*.85, sz*1.1)))
        rot = math.atan2(math.cos(a)*ay, -math.sin(a)*ax)
        M = Matrix.Translation((px, py, zt + random.uniform(-.02, .03) - s.z/2)) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Diagonal((*s, 1))
        b = box(1, 0.14)
        for v in b.verts: v.co = M @ v.co
        k += 1; roughen(b, 50+k, 0.035, 0.06); append(base, b); b.free()
baseo = to_obj(P+'Base', base, M_suelta)
baseo.vertex_groups.new(name='Ruido')

# ---------------- RAICES, MUSGO, ENREDADERAS, PIEDRAS SUELTAS ----------------
def curve_into(dst, pts, radius, bres):
    cu = bpy.data.curves.new(P+'tmp', 'CURVE'); cu.dimensions = '3D'
    cu.bevel_depth = radius; cu.bevel_resolution = bres; cu.resolution_u = 3; cu.use_fill_caps = True
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts)-1)
    for j, p in enumerate(pts):
        bp = sp.bezier_points[j]; bp.co = p; bp.handle_left_type = bp.handle_right_type = 'AUTO'
        bp.radius = 1 - 0.8*j/(len(pts)-1)
    o = bpy.data.objects.new(P+'tmp', cu); col.objects.link(o)
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    tb = bmesh.new(); tb.from_mesh(me); append(dst, tb); tb.free()
    bpy.data.objects.remove(o); bpy.data.curves.remove(cu); bpy.data.meshes.remove(me)
def hang(a, r0, z0, L, n=5, jit=0.08):
    x, y = math.cos(a)*2.5*r0, math.sin(a)*2.0*r0
    return [(x*(1-0.04*j)+random.uniform(-jit, jit), y*(1-0.04*j)+random.uniform(-jit, jit), z0 - L*j/(n-1)) for j in range(n)]
raiz = bmesh.new()
for i in range(16):
    a = random.uniform(0, 2*math.pi)
    curve_into(raiz, hang(a, random.uniform(.9, 1.0), -0.2, random.uniform(.5, 1.3)), random.uniform(.022, .04), 1)
for i in range(4):  # raices debajo
    a = random.uniform(0, 2*math.pi)
    curve_into(raiz, hang(a, 0.3, -0.85, random.uniform(.4, .8)), 0.03, 1)
raizo = to_obj(P+'Raices', raiz, M_raiz)
enr = bmesh.new()
for i in range(28):  # musgo colgando
    a = random.uniform(0, 2*math.pi)
    curve_into(enr, hang(a, random.uniform(.85, 1.0), -0.25, random.uniform(.2, .6), 4, 0.04), 0.008, 0)
for side in (1, -1):  # enredaderas atras
    pts = []
    for j in range(7):
        pts.append((side*(1.62 + random.uniform(-.12, .12)), 0.49, -0.1 + j*0.17))
    for j in range(1, 7):
        th = j*math.radians(5.5); r = RM + random.uniform(-.2, .2)
        pts.append((side*(-CX + r*math.cos(th)), 0.49, ZS + r*math.sin(th)))
    curve_into(enr, pts, 0.028, 1)
    for j in range(3):
        p0 = Vector(pts[3+j*3])
        br = [tuple(p0 + Vector((side*random.uniform(.05, .25)*q, 0, random.uniform(-.1, .3)*q))) for q in range(4)]
        curve_into(enr, br, 0.015, 1)
enro = to_obj(P+'Enredaderas', enr, M_enr)
sue = bmesh.new()
for i in range(11):
    s = random.uniform(.1, .26)
    M = Matrix.Translation((random.uniform(-1.6, 1.6), random.uniform(-1.2, 1.2), random.uniform(-1.6, -1.15))) @ Matrix.Rotation(random.random()*3, 4, 'Z') @ Matrix.Diagonal((s, s*random.uniform(.7, 1), s*random.uniform(.6, 1), 1))
    b = box(1, 0.15)
    for v in b.verts: v.co = M @ v.co
    roughen(b, 90+i, 0.015, 0.02); append(sue, b); b.free()
sueo = to_obj(P+'PiedrasSueltas', sue, M_suelta)

# ---------------- CORTES (textos y simbolos, hundidos 1 cm) ----------------
def front_map(me, yc):
    for v in me.vertices:
        x, y, z = v.co; v.co = Vector((x, yc+z, y))
def text_cutter(name, body, pts, mat, yc):
    gcu = bpy.data.curves.new(P+'tmpGuia', 'CURVE'); gcu.dimensions = '3D'
    sp = gcu.splines.new('POLY'); sp.points.add(len(pts)-1)
    for j, (x, z) in enumerate(pts): sp.points[j].co = (x, z, 0, 1)
    gobj = bpy.data.objects.new(P+'tmpGuia', gcu); col.objects.link(gobj)
    L = sum((Vector(pts[j+1])-Vector(pts[j])).length for j in range(len(pts)-1))
    tc = bpy.data.curves.new(P+'tmpTxt', 'FONT'); tc.body = body; tc.size = 0.15
    tc.extrude = 0.08; tc.resolution_u = 3; tc.align_y = 'CENTER'
    to = bpy.data.objects.new(P+'tmpTxt', tc); col.objects.link(to)
    bpy.context.view_layer.update()
    w = to.dimensions.x
    tc.size = 0.15*L*0.94/w
    tc.offset_x = L*0.03
    tc.follow_curve = gobj
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(to.evaluated_get(dg)); me.name = name
    front_map(me, yc)
    me.materials.clear(); me.materials.append(mat)
    o = bpy.data.objects.new(name, me); colC.objects.link(o)
    bpy.data.objects.remove(to); bpy.data.curves.remove(tc); bpy.data.objects.remove(gobj); bpy.data.curves.remove(gcu)
    return o
NP = 24
tmax = TK - 0.05
izq = [(CX - RM*math.cos(tmax*j/NP), ZS + RM*math.sin(tmax*j/NP)) for j in range(NP+1)]
der = [(-CX + RM*math.cos(tmax*(NP-j)/NP), ZS + RM*math.sin(tmax*(NP-j)/NP)) for j in range(NP+1)]
text_cutter(P+'Corte_TextoIzq', 'TRAZAMOS NUESTROS PROPIOS MARES', izq, M_rojo, -0.52)
text_cutter(P+'Corte_TextoDer', 'Y NO HAY TORMENTA QUE NOS DETENGA', der, M_nar, -0.52)

def prism(name, polys, y0, y1, mat):
    bm = bmesh.new()
    for poly in polys:
        vs = [bm.verts.new((x, y0, z)) for x, z in poly]
        f = bm.faces.new(vs)
        r = bmesh.ops.extrude_face_region(bm, geom=[f])
        for v in r['geom']:
            if isinstance(v, bmesh.types.BMVert): v.co.y = y1
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(mat)
    o = bpy.data.objects.new(name, me); colC.objects.link(o); return o
def star(cx, cz, r1, r2, n, rot=0):
    return [(cx + math.cos(rot+j*math.pi/n)*(r1 if j % 2 == 0 else r2), cz + math.sin(rot+j*math.pi/n)*(r1 if j % 2 == 0 else r2)) for j in range(2*n)]
def ring(name, cx, cz, ra, rb, y0, y1, mat, n=40):
    bm = bmesh.new(); vs = []
    for (yy) in (y0, y1):
        for rr in (ra, rb):
            vs.append([bm.verts.new((cx+math.cos(2*math.pi*j/n)*rr, yy, cz+math.sin(2*math.pi*j/n)*rr)) for j in range(n)])
    o0, i0, o1, i1 = vs
    for j in range(n):
        k = (j+1) % n
        bm.faces.new((o0[j], o0[k], i0[k], i0[j])); bm.faces.new((o1[j], i1[j], i1[k], o1[k]))
        bm.faces.new((o0[j], o1[j], o1[k], o0[k])); bm.faces.new((i0[j], i0[k], i1[k], i1[j]))
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(mat)
    o = bpy.data.objects.new(name, me); colC.objects.link(o); return o
kz = 4.02
M_borde = flat_mat('Borde', lin('8c8476'))
Y0, YF = -0.7, -0.465  # cortes: 1 cm (Y de la cara ~ -0.475)
def rect(cx, cz, w, h, a=0):
    ca, sa = math.cos(a), math.sin(a)
    return [(cx + x*ca - z*sa, cz + x*sa + z*ca) for x, z in ((-w/2, -h/2), (w/2, -h/2), (w/2, h/2), (-w/2, h/2))]
def shapes(name, polys, mat, yf=YF):
    for k, poly in enumerate(polys):
        prism(f'{name}_{k}', [poly], Y0, yf, mat)
def frame(name, cx, cz, w, h, t=0.04, yf=YF):  # cuadro hundido con borde (no brilla)
    shapes(name, [rect(cx, cz+h/2, w, t), rect(cx, cz-h/2, w, t), rect(cx-w/2, cz, t, h), rect(cx+w/2, cz, t, h)], M_borde, yf)
# clave: brujula + libro abierto + pluma
frame(P+'Corte_ClaveCuadro', 0, kz, 0.78, 0.66, yf=-0.49)
shapes(P+'Corte_ClaveBrujula', [star(0, kz+0.1, 0.2, 0.05, 8, math.pi/2)], M_nar, -0.49)
shapes(P+'Corte_ClaveLibro', [[(-0.24, kz-0.2), (-0.01, kz-0.24), (-0.01, kz-0.08), (-0.24, kz-0.04)],
                              [(0.01, kz-0.24), (0.24, kz-0.2), (0.24, kz-0.04), (0.01, kz-0.08)]], M_rojo, -0.49)
shapes(P+'Corte_ClavePluma', [[(0.06, kz-0.12), (0.30, kz+0.22), (0.26, kz+0.24), (0.04, kz-0.10)]], M_nar, -0.49)
# pie izquierdo: barco de vela
bx, bz = -1.65, 0.45
frame(P+'Corte_PieIzqCuadro', bx, bz, 0.62, 0.62)
shapes(P+'Corte_Barco', [[(bx-0.22, bz-0.12), (bx+0.22, bz-0.12), (bx+0.15, bz-0.2), (bx-0.15, bz-0.2)],
                         rect(bx, bz+0.06, 0.025, 0.36),
                         [(bx-0.02, bz-0.08), (bx-0.02, bz+0.22), (bx-0.18, bz-0.08)],
                         [(bx+0.02, bz-0.06), (bx+0.02, bz+0.2), (bx+0.16, bz-0.06)]], M_rojo)
# pie derecho: mapa (pergamino) con brujula
mx, mz = 1.65, 0.45
frame(P+'Corte_PieDerCuadro', mx, mz, 0.62, 0.62)
shapes(P+'Corte_Mapa', [rect(mx-0.2, mz, 0.05, 0.4), rect(mx+0.2, mz, 0.05, 0.4)], M_nar)
shapes(P+'Corte_MapaHoja', [[(mx-0.17, mz-0.16), (mx+0.17, mz-0.16), (mx+0.17, mz+0.16), (mx-0.17, mz+0.16)]], M_nar, -0.472)
shapes(P+'Corte_MapaBrujula', [star(mx, mz, 0.13, 0.035, 4, math.pi/2)], M_rojo, -0.462)
# canal de texto con borde de cuerda (dos tubos a lo largo de cada brazo)
def rope(name, r):
    for side in (1, -1):
        pts = [(side*(-CX + r*math.cos(tmax*j/NP)), YF-0.005, ZS + r*math.sin(tmax*j/NP)) for j in range(NP+1)]
        cu = bpy.data.curves.new(P+'tmp', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.018; cu.bevel_resolution = 1
        sp = cu.splines.new('POLY'); sp.points.add(len(pts)-1)
        for j, p in enumerate(pts): sp.points[j].co = (*p, 1)
        o = bpy.data.objects.new(P+'tmp', cu); col.objects.link(o)
        me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        me.name = f'{name}_{side}'; me.materials.clear(); me.materials.append(M_borde)
        bpy.data.objects.remove(o); bpy.data.curves.remove(cu)
        colC.objects.link(bpy.data.objects.new(me.name, me))
rope(P+'Corte_CuerdaIn', RM-0.15); rope(P+'Corte_CuerdaOut', RM+0.15)
# conchas y coral junto a los pies
ad = bmesh.new()
for side in (1, -1):
    for k in range(3):
        t = bmesh.new(); bmesh.ops.create_uvsphere(t, u_segments=8, v_segments=5, radius=0.06)
        M = Matrix.Translation((side*random.uniform(1.0, 2.1), random.uniform(-0.75, -0.55), 0.015)) @ Matrix.Diagonal((1, 0.8, 0.35, 1))
        for v in t.verts: v.co = M @ v.co
        append(ad, t); t.free()
    for k in range(4):
        t = bmesh.new(); bmesh.ops.create_cone(t, cap_ends=True, segments=5, radius1=0.02, radius2=0.006, depth=0.22)
        M = Matrix.Translation((side*2.15, -0.4, 0.1)) @ Matrix.Rotation(random.uniform(-.5, .5), 4, 'X') @ Matrix.Rotation(random.uniform(-.5, .5), 4, 'Y')
        for v in t.verts: v.co = M @ v.co
        append(ad, t); t.free()
to_obj(P+'Adornos', ad, flat_mat('Coral', lin('c46a55'), 0.8))
for o in colC.objects:
    o.display_type = 'WIRE'; o.hide_render = True

# ---------------- MALLA ALTA ----------------
tex = bpy.data.textures.get(P+'Ruido') or bpy.data.textures.new(P+'Ruido', 'CLOUDS'); tex.noise_scale = 0.12
def make_high(low, lvl, strength, cut):
    h = bpy.data.objects.new(low.name+'_Alta', low.data.copy()); h.data.name = h.name; colH.objects.link(h)
    m = h.modifiers.new('Sub', 'SUBSURF'); m.levels = m.render_levels = lvl
    d = h.modifiers.new('Ruido', 'DISPLACE'); d.texture = tex; d.strength = strength; d.vertex_group = 'Ruido'; d.texture_coords = 'LOCAL'
    if cut:
        bo = h.modifiers.new('Tallas', 'BOOLEAN'); bo.operation = 'DIFFERENCE'; bo.operand_type = 'COLLECTION'
        bo.collection = colC; bo.solver = 'EXACT'; bo.material_mode = 'TRANSFER'
    return h
make_high(arco, 1, 0.025, True)
make_high(baseo, 2, 0.035, False)
print('paso1 ok')
